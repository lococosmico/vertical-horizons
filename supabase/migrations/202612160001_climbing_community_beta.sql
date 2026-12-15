-- Vertical Horizons Climbing Beta: additive private-by-default outdoor logbook and partner meetups.
create table public.climb_beta_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('admin','member')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.climb_beta_members enable row level security;
revoke all on public.climb_beta_members from public, anon, authenticated;
grant select on public.climb_beta_members to authenticated;
create policy "beta member reads own membership" on public.climb_beta_members
  for select to authenticated using (user_id=(select auth.uid()));

create or replace function public.is_climbing_beta_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.climb_beta_members m where m.user_id=(select auth.uid()))
    and public.has_current_legal_acceptance((select auth.uid()));
$$;
revoke all on function public.is_climbing_beta_member() from public, anon;
grant execute on function public.is_climbing_beta_member() to authenticated;

create or replace function public.is_climbing_beta_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.climb_beta_members m where m.user_id=(select auth.uid()) and m.role='admin')
    and public.has_current_legal_acceptance((select auth.uid()));
$$;
revoke all on function public.is_climbing_beta_admin() from public, anon;
grant execute on function public.is_climbing_beta_admin() to authenticated;

-- Existing, explicitly provisioned My Progress coach administrators seed the beta owner role.
insert into public.climb_beta_members(user_id,role)
select user_id,'admin' from public.coach_admins
on conflict (user_id) do update set role='admin';

create table public.climb_beta_invites (
  id uuid primary key default extensions.gen_random_uuid(),
  email_normalized text not null,
  token_hash bytea not null unique,
  invited_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  accepted_by uuid references auth.users(id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  check (email_normalized ~ '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$')
);
create index climb_beta_invites_email_pending_idx on public.climb_beta_invites(email_normalized,expires_at) where accepted_at is null;
alter table public.climb_beta_invites enable row level security;
revoke all on public.climb_beta_invites from public, anon, authenticated;

create or replace function public.create_climbing_beta_invite(p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare target_email text; raw_token text;
begin
  if (select auth.uid()) is null or not public.is_climbing_beta_admin() then raise exception 'Beta administrator access required'; end if;
  if not public.has_current_legal_acceptance((select auth.uid())) then raise exception 'Current terms and privacy acceptance required'; end if;
  target_email := lower(trim(coalesce(p_email,'')));
  if char_length(target_email)>254 or target_email !~ '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$' then raise exception 'Enter a valid email address'; end if;
  if exists(select 1 from public.climb_beta_members m join auth.users u on u.id=m.user_id where lower(u.email)=target_email) then raise exception 'This account is already in the beta'; end if;
  delete from public.climb_beta_invites where email_normalized=target_email and accepted_at is null;
  raw_token := encode(extensions.gen_random_bytes(32),'hex');
  insert into public.climb_beta_invites(email_normalized,token_hash,invited_by,expires_at)
  values(target_email,extensions.digest(convert_to(raw_token,'UTF8'),'sha256'),(select auth.uid()),now()+interval '14 days');
  return raw_token;
end;
$$;
revoke all on function public.create_climbing_beta_invite(text) from public, anon;
grant execute on function public.create_climbing_beta_invite(text) to authenticated;

create or replace function public.redeem_climbing_beta_invite(p_token text)
returns void language plpgsql security definer set search_path = '' as $$
declare target_email text; invite_id uuid; inviter uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sign in before using an invitation'; end if;
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'Invitation link is invalid or expired'; end if;
  select lower(u.email) into target_email from auth.users u where u.id=(select auth.uid()) and u.email_confirmed_at is not null;
  if target_email is null then raise exception 'Confirm your email address before joining the beta'; end if;
  if not public.has_current_legal_acceptance((select auth.uid())) then raise exception 'Accept the current terms and privacy notice in My Progress first'; end if;
  select i.id,i.invited_by into invite_id,inviter
  from public.climb_beta_invites i
  where i.email_normalized=target_email and i.token_hash=extensions.digest(convert_to(p_token,'UTF8'),'sha256')
    and i.accepted_at is null and i.expires_at>now()
  for update;
  if invite_id is null then raise exception 'Invitation does not match this account or has expired'; end if;
  update public.climb_beta_invites set accepted_by=(select auth.uid()),accepted_at=now() where id=invite_id;
  insert into public.climb_beta_members(user_id,role,invited_by)
  values((select auth.uid()),'member',inviter) on conflict (user_id) do nothing;
end;
$$;
revoke all on function public.redeem_climbing_beta_invite(text) from public, anon;
grant execute on function public.redeem_climbing_beta_invite(text) to authenticated;

create table public.climb_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Climber' check (char_length(display_name) between 1 and 80),
  home_area text check (char_length(home_area)<=160),
  bio text check (char_length(bio)<=800),
  experience_years smallint check (experience_years between 0 and 100),
  max_lead_grade text check (char_length(max_lead_grade)<=24),
  max_top_rope_grade text check (char_length(max_top_rope_grade)<=24),
  climbs_indoor boolean not null default true, climbs_outdoor boolean not null default true,
  climbs_lead boolean not null default false, climbs_second boolean not null default true,
  belays_top_rope boolean not null default false, belays_lead boolean not null default false,
  dynamic_belay_training boolean not null default false,
  training_details text check (char_length(training_details)<=1200),
  qualifications text check (char_length(qualifications)<=1200),
  profile_visible boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.climb_profiles enable row level security;
revoke all on public.climb_profiles from public,anon,authenticated;
grant select,insert,update on public.climb_profiles to authenticated;
create policy "beta members read opted in profiles" on public.climb_profiles for select to authenticated
  using (user_id=(select auth.uid()) or (profile_visible and public.is_climbing_beta_member()));
create policy "owners manage own beta profile" on public.climb_profiles for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  area text not null check (char_length(area) between 1 and 180),
  country_code text not null default 'CH' check (country_code ~ '^[A-Z]{2}$'),
  session_date date not null default current_date,
  discipline text not null default 'sport' check (discipline in ('sport','boulder','trad','multipitch','indoor','other')),
  conditions text check (conditions in ('sun','shade','mixed','cloudy','unknown')),
  rock_condition text check (rock_condition in ('dry','damp','wet','unknown')),
  temperature_c smallint check (temperature_c between -40 and 60),
  notes text check (char_length(notes)<=4000),
  visibility text not null default 'private' check (visibility in ('private','beta')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(id,user_id)
);
create index climb_sessions_owner_date_idx on public.climb_sessions(user_id,session_date desc);
create index climb_sessions_beta_date_idx on public.climb_sessions(session_date desc) where visibility='beta';
alter table public.climb_sessions enable row level security;
revoke all on public.climb_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.climb_sessions to authenticated;
create policy "members read shared sessions and owners read own" on public.climb_sessions for select to authenticated
  using (user_id=(select auth.uid()) or (visibility='beta' and public.is_climbing_beta_member()));
create policy "owners manage own climbing sessions" on public.climb_sessions for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

-- Exact GPS coordinates are separated so sharing a session never shares a car park by accident.
create table public.climb_session_locations (
  id uuid primary key default extensions.gen_random_uuid(),
  session_id uuid not null, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  location_type text not null check (location_type in ('parking','access','sector','other')),
  label text not null check (char_length(label) between 1 and 120),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  share_with_beta boolean not null default false, created_at timestamptz not null default now(),
  foreign key(session_id,user_id) references public.climb_sessions(id,user_id) on delete cascade
);
create index climb_session_locations_owner_idx on public.climb_session_locations(user_id,session_id);
alter table public.climb_session_locations enable row level security;
revoke all on public.climb_session_locations from public,anon,authenticated;
grant select,insert,update,delete on public.climb_session_locations to authenticated;
create policy "owners and explicitly shared members read GPS points" on public.climb_session_locations for select to authenticated
  using (user_id=(select auth.uid()) or (share_with_beta and public.is_climbing_beta_member() and exists(
    select 1 from public.climb_sessions s where s.id=climb_session_locations.session_id and s.visibility='beta'
  )));
create policy "owners manage own GPS points" on public.climb_session_locations for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_routes (
  id uuid primary key default extensions.gen_random_uuid(), session_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  route_name text not null check (char_length(route_name) between 1 and 160),
  grade text check (char_length(grade)<=24),
  style text check (style in ('onsight','flash','redpoint','top_rope','lead','project','other')),
  attempts smallint check (attempts between 1 and 999),
  outcome text not null default 'attempted' check (outcome in ('sent','attempted','project','repeated')),
  comments text check (char_length(comments)<=1600), created_at timestamptz not null default now(),
  foreign key(session_id,user_id) references public.climb_sessions(id,user_id) on delete cascade,
  unique(id,user_id,session_id)
);
create index climb_routes_session_idx on public.climb_routes(session_id,created_at);
alter table public.climb_routes enable row level security;
revoke all on public.climb_routes from public,anon,authenticated;
grant select,insert,update,delete on public.climb_routes to authenticated;
create policy "members read routes from shared sessions" on public.climb_routes for select to authenticated
  using (user_id=(select auth.uid()) or (public.is_climbing_beta_member() and exists(
    select 1 from public.climb_sessions s where s.id=climb_routes.session_id and s.visibility='beta'
  )));
create policy "owners manage own route log" on public.climb_routes for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_media (
  id uuid primary key default extensions.gen_random_uuid(), session_id uuid not null, route_id uuid,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  storage_path text not null unique check (char_length(storage_path)<=500),
  media_type text not null default 'photo' check (media_type in ('photo','topo')),
  caption text check (char_length(caption)<=300), share_with_beta boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key(session_id,user_id) references public.climb_sessions(id,user_id) on delete cascade,
  foreign key(route_id,user_id,session_id) references public.climb_routes(id,user_id,session_id) on delete cascade
);
create index climb_media_session_idx on public.climb_media(session_id,created_at);
alter table public.climb_media enable row level security;
revoke all on public.climb_media from public,anon,authenticated;
grant select,insert,update,delete on public.climb_media to authenticated;
create policy "members read media only when explicitly shared with a shared session" on public.climb_media for select to authenticated
  using (user_id=(select auth.uid()) or (share_with_beta and public.is_climbing_beta_member() and exists(
    select 1 from public.climb_sessions s where s.id=climb_media.session_id and s.visibility='beta'
  )));
create policy "owners manage own climbing media metadata" on public.climb_media for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_meetups (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  zone text not null check (char_length(zone) between 1 and 160),
  starts_at timestamptz not null, ends_at timestamptz not null,
  discipline text not null check (discipline in ('sport','boulder','trad','multipitch','indoor','other')),
  grade_min text check (char_length(grade_min)<=24), grade_max text check (char_length(grade_max)<=24),
  aspect text not null default 'either' check (aspect in ('sun','shade','either')),
  focus text not null default 'fun' check (focus in ('fun','volume','project','technique','endurance','strength','learning')),
  belay_expectation text not null default 'agree_together' check (belay_expectation in ('top_rope','lead','lead_and_belay','experience_required','agree_together')),
  max_participants smallint not null default 3 check (max_participants between 2 and 10),
  notes text check (char_length(notes)<=1600),
  status text not null default 'open' check (status in ('open','full','cancelled','completed')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (ends_at>starts_at), check (starts_at>now()-interval '1 day')
);
create index climb_meetups_zone_date_idx on public.climb_meetups(zone,starts_at) where status='open';
alter table public.climb_meetups enable row level security;
revoke all on public.climb_meetups from public,anon,authenticated;
grant select,insert,update,delete on public.climb_meetups to authenticated;
create policy "beta members browse meetups" on public.climb_meetups for select to authenticated using (public.is_climbing_beta_member());
create policy "owners manage meetups" on public.climb_meetups for all to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_meetup_attendees (
  meetup_id uuid not null references public.climb_meetups(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), primary key(meetup_id,user_id)
);
create index climb_meetup_attendees_user_idx on public.climb_meetup_attendees(user_id,created_at desc);
alter table public.climb_meetup_attendees enable row level security;
revoke all on public.climb_meetup_attendees from public,anon,authenticated;
grant select,insert,delete on public.climb_meetup_attendees to authenticated;
create policy "beta members read meetup attendees" on public.climb_meetup_attendees for select to authenticated
  using (public.is_climbing_beta_member() and exists(select 1 from public.climb_meetups m where m.id=climb_meetup_attendees.meetup_id));
create policy "members join meetups as themselves" on public.climb_meetup_attendees for insert to authenticated
  with check (user_id=(select auth.uid()) and public.is_climbing_beta_member() and exists(
    select 1 from public.climb_meetups m where m.id=climb_meetup_attendees.meetup_id and m.status='open' and m.user_id<>(select auth.uid())
  ));
create policy "members leave own meetup attendance" on public.climb_meetup_attendees for delete to authenticated
  using (user_id=(select auth.uid()) and public.is_climbing_beta_member());

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('climbing-beta-media','climbing-beta-media',false,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=8388608,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
create policy "beta climbers upload media to their own session folders" on storage.objects for insert to authenticated
  with check (bucket_id='climbing-beta-media' and (storage.foldername(name))[1]=(select auth.uid())::text
    and public.is_climbing_beta_member() and exists(select 1 from public.climb_sessions s
      where s.id::text=(storage.foldername(name))[2] and s.user_id=(select auth.uid())));
create policy "owner or explicitly shared beta member reads climbing media" on storage.objects for select to authenticated
  using (bucket_id='climbing-beta-media' and exists(select 1 from public.climb_media m
    join public.climb_sessions s on s.id=m.session_id where m.storage_path=storage.objects.name
      and (m.user_id=(select auth.uid()) or (m.share_with_beta and s.visibility='beta' and public.is_climbing_beta_member()))));
create policy "owners delete their own climbing media" on storage.objects for delete to authenticated
  using (bucket_id='climbing-beta-media' and (storage.foldername(name))[1]=(select auth.uid())::text);

create trigger climb_profiles_updated_at before update on public.climb_profiles for each row execute function public.set_updated_at();
create trigger climb_sessions_updated_at before update on public.climb_sessions for each row execute function public.set_updated_at();
create trigger climb_meetups_updated_at before update on public.climb_meetups for each row execute function public.set_updated_at();

comment on table public.climb_session_locations is 'Exact GPS points; each is private unless share_with_beta is explicitly true and the outing is shared.';
comment on column public.climb_profiles.dynamic_belay_training is 'Self-declared experience only; it is not an assessment or belay certification.';
comment on table public.climb_beta_invites is 'One-time, email-bound, hashed invitation tokens for the closed climbing beta.';


-- Lock the meetup row while counting places so concurrent joins cannot exceed capacity.
create or replace function public.join_climbing_meetup(p_meetup_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare target public.climb_meetups%rowtype; attendee_count integer;
begin
  if (select auth.uid()) is null or not public.is_climbing_beta_member() then
    raise exception 'Climbing beta membership required';
  end if;
  select * into target from public.climb_meetups where id=p_meetup_id for update;
  if not found or target.status<>'open' then raise exception 'This meetup is not open'; end if;
  if target.user_id=(select auth.uid()) then raise exception 'You are the organiser'; end if;
  select count(*) into attendee_count from public.climb_meetup_attendees where meetup_id=p_meetup_id;
  if attendee_count+1>=target.max_participants then raise exception 'This meetup is full'; end if;
  insert into public.climb_meetup_attendees(meetup_id,user_id)
  values(p_meetup_id,(select auth.uid())) on conflict do nothing;
end;
$$;
revoke all on function public.join_climbing_meetup(uuid) from public,anon;
grant execute on function public.join_climbing_meetup(uuid) to authenticated;
