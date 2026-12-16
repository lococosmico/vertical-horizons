-- Vertical Horizons Climbing Beta v2: chat, notifications, public guide cache and offline bookmarks.
-- Additive only. Existing diary, users, RLS and storage are preserved.

create table public.climb_conversations (
  id uuid primary key default extensions.gen_random_uuid(),
  kind text not null check (kind in ('direct','meetup')),
  title text check (char_length(title)<=140),
  meetup_id uuid unique references public.climb_meetups(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check ((kind='meetup' and meetup_id is not null) or (kind='direct' and meetup_id is null))
);
create index climb_conversations_last_message_idx on public.climb_conversations(last_message_at desc);

create table public.climb_conversation_members (
  conversation_id uuid not null references public.climb_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_read_at timestamptz,
  muted boolean not null default false,
  primary key(conversation_id,user_id)
);
create index climb_conversation_members_user_idx on public.climb_conversation_members(user_id,conversation_id);

create table public.climb_messages (
  id uuid primary key default extensions.gen_random_uuid(),
  conversation_id uuid not null references public.climb_conversations(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);
create index climb_messages_conversation_created_idx on public.climb_messages(conversation_id,created_at desc);

create table public.climb_notifications (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  notification_type text not null check (notification_type in ('message','meetup_join','meetup_update','invite','system')),
  title text not null check (char_length(title) between 1 and 120),
  body text check (char_length(body)<=240),
  entity_id uuid,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index climb_notifications_user_created_idx on public.climb_notifications(user_id,created_at desc);

create table public.climb_push_subscriptions (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint)<=2048),
  p256dh text not null check (char_length(p256dh)<=256),
  auth_secret text not null check (char_length(auth_secret)<=256),
  user_agent text check (char_length(user_agent)<=500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index climb_push_subscriptions_user_idx on public.climb_push_subscriptions(user_id);

-- Public catalogue cache. OpenBeta's climbing data (excluding photos) is CC0.
-- Only trusted server-side imports can write these rows.
create table public.climb_guide_areas (
  source_uuid text primary key,
  area_name text not null,
  path_tokens text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  total_climbs integer not null default 0 check (total_climbs>=0),
  source_url text not null default 'https://openbeta.io',
  raw_data jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);
create index climb_guide_areas_name_idx on public.climb_guide_areas using gin (to_tsvector('simple',area_name));

create table public.climb_guide_routes (
  source_uuid text primary key,
  area_uuid text not null references public.climb_guide_areas(source_uuid) on delete cascade,
  route_name text not null,
  grade_french text,
  grade_font text,
  grade_uiaa text,
  discipline jsonb not null default '{}'::jsonb,
  length_m integer,
  bolts_count integer,
  safety text,
  description text,
  location_info text,
  protection text,
  latitude double precision,
  longitude double precision,
  source_url text not null default 'https://openbeta.io',
  raw_data jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);
create index climb_guide_routes_area_idx on public.climb_guide_routes(area_uuid,route_name);
create index climb_guide_routes_name_idx on public.climb_guide_routes using gin (to_tsvector('simple',route_name));

create table public.climb_guide_bookmarks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  route_uuid text not null references public.climb_guide_routes(source_uuid) on delete cascade,
  notes text check (char_length(notes)<=1000),
  created_at timestamptz not null default now(),
  primary key(user_id,route_uuid)
);

create table public.climb_offline_packs (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  centre_latitude double precision not null check (centre_latitude between -90 and 90),
  centre_longitude double precision not null check (centre_longitude between -180 and 180),
  radius_km numeric(5,2) not null check (radius_km between 0.5 and 5),
  item_count integer not null default 0 check (item_count>=0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,title)
);

-- Membership predicate is deliberately scoped to auth.uid(), not caller-supplied user ids.
create or replace function public.is_climb_conversation_member(p_conversation_id uuid)
returns boolean language sql stable security definer set search_path = '' as $fn$
  select (select auth.uid()) is not null and exists(
    select 1 from public.climb_conversation_members cm
    where cm.conversation_id=p_conversation_id and cm.user_id=(select auth.uid())
  );
$fn$;
revoke all on function public.is_climb_conversation_member(uuid) from public,anon;
grant execute on function public.is_climb_conversation_member(uuid) to authenticated;

create or replace function public.create_climbing_dm(p_other_user uuid)
returns uuid language plpgsql security definer set search_path = '' as $fn$
declare current_user_id uuid; existing_id uuid; new_id uuid;
begin
  current_user_id := (select auth.uid());
  if current_user_id is null or p_other_user is null or p_other_user=current_user_id then
    raise exception 'A valid other beta member is required';
  end if;
  if not public.is_climbing_beta_member() then raise exception 'Beta membership required'; end if;
  if not exists(
    select 1 from public.climb_beta_members bm
    join public.climb_profiles cp on cp.user_id=bm.user_id
    where bm.user_id=p_other_user and cp.profile_visible=true
  ) then
    raise exception 'The selected member is not available for direct messages';
  end if;
  select c.id into existing_id
  from public.climb_conversations c
  where c.kind='direct'
    and exists(select 1 from public.climb_conversation_members a where a.conversation_id=c.id and a.user_id=current_user_id)
    and exists(select 1 from public.climb_conversation_members b where b.conversation_id=c.id and b.user_id=p_other_user)
    and (select count(*) from public.climb_conversation_members x where x.conversation_id=c.id)=2
  limit 1;
  if existing_id is not null then return existing_id; end if;
  insert into public.climb_conversations(kind,created_by) values('direct',current_user_id) returning id into new_id;
  insert into public.climb_conversation_members(conversation_id,user_id)
  values(new_id,current_user_id),(new_id,p_other_user);
  return new_id;
end;
$fn$;
revoke all on function public.create_climbing_dm(uuid) from public,anon;
grant execute on function public.create_climbing_dm(uuid) to authenticated;

-- Every meetup has a shared conversation. The host and attendees are members automatically.
create or replace function public.create_climb_meetup_conversation()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare new_conversation uuid;
begin
  insert into public.climb_conversations(kind,title,meetup_id,created_by)
  values('meetup',new.title,new.id,new.user_id)
  returning id into new_conversation;
  insert into public.climb_conversation_members(conversation_id,user_id)
  values(new_conversation,new.user_id);
  return new;
end;
$fn$;
revoke all on function public.create_climb_meetup_conversation() from public,anon,authenticated;
create trigger climb_meetup_create_conversation
after insert on public.climb_meetups
for each row execute function public.create_climb_meetup_conversation();

create or replace function public.add_climb_meetup_chat_member()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare conv_id uuid; host_id uuid; meetup_title text;
begin
  select c.id,m.user_id,m.title into conv_id,host_id,meetup_title
  from public.climb_conversations c join public.climb_meetups m on m.id=c.meetup_id
  where c.meetup_id=new.meetup_id;
  if conv_id is not null then
    insert into public.climb_conversation_members(conversation_id,user_id)
    values(conv_id,new.user_id) on conflict do nothing;
    if host_id<>new.user_id then
      insert into public.climb_notifications(user_id,actor_id,notification_type,title,body,entity_id)
      values(host_id,new.user_id,'meetup_join','Nueva persona en tu quedada',meetup_title,new.meetup_id);
    end if;
  end if;
  return new;
end;
$fn$;
revoke all on function public.add_climb_meetup_chat_member() from public,anon,authenticated;
create trigger climb_meetup_add_chat_member
after insert on public.climb_meetup_attendees
for each row execute function public.add_climb_meetup_chat_member();

create or replace function public.remove_climb_meetup_chat_member()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare conv_id uuid; host_id uuid;
begin
  select c.id,m.user_id into conv_id,host_id
  from public.climb_conversations c join public.climb_meetups m on m.id=c.meetup_id
  where c.meetup_id=old.meetup_id;
  if conv_id is not null and host_id<>old.user_id then
    delete from public.climb_conversation_members
    where conversation_id=conv_id and user_id=old.user_id;
  end if;
  return old;
end;
$fn$;
revoke all on function public.remove_climb_meetup_chat_member() from public,anon,authenticated;
create trigger climb_meetup_remove_chat_member
after delete on public.climb_meetup_attendees
for each row execute function public.remove_climb_meetup_chat_member();

-- Backfill existing open meetups without generating historical notifications.
insert into public.climb_conversations(kind,title,meetup_id,created_by)
select 'meetup',m.title,m.id,m.user_id
from public.climb_meetups m
on conflict (meetup_id) do nothing;
insert into public.climb_conversation_members(conversation_id,user_id)
select c.id,m.user_id from public.climb_conversations c
join public.climb_meetups m on m.id=c.meetup_id
on conflict do nothing;
insert into public.climb_conversation_members(conversation_id,user_id)
select c.id,a.user_id from public.climb_conversations c
join public.climb_meetup_attendees a on a.meetup_id=c.meetup_id
on conflict do nothing;

create or replace function public.notify_climb_chat_message()
returns trigger language plpgsql security definer set search_path = '' as $fn$
declare conversation_title text;
begin
  update public.climb_conversations set last_message_at=new.created_at where id=new.conversation_id;
  select coalesce(c.title, p.display_name, 'Nuevo mensaje') into conversation_title
  from public.climb_conversations c
  left join public.climb_conversation_members cm on cm.conversation_id=c.id and cm.user_id<>new.sender_id
  left join public.climb_profiles p on p.user_id=cm.user_id
  where c.id=new.conversation_id limit 1;
  insert into public.climb_notifications(user_id,actor_id,notification_type,title,body,entity_id)
  select cm.user_id,new.sender_id,'message',coalesce((select display_name from public.climb_profiles where user_id=new.sender_id),'Nuevo mensaje'),
         left(new.body,240),new.conversation_id
  from public.climb_conversation_members cm
  where cm.conversation_id=new.conversation_id and cm.user_id<>new.sender_id;
  return new;
end;
$fn$;
revoke all on function public.notify_climb_chat_message() from public,anon,authenticated;
create trigger climb_message_notify
after insert on public.climb_messages
for each row execute function public.notify_climb_chat_message();

-- Apply least-privilege grants and row policies.
alter table public.climb_conversations enable row level security;
alter table public.climb_conversation_members enable row level security;
alter table public.climb_messages enable row level security;
alter table public.climb_notifications enable row level security;
alter table public.climb_push_subscriptions enable row level security;
alter table public.climb_guide_areas enable row level security;
alter table public.climb_guide_routes enable row level security;
alter table public.climb_guide_bookmarks enable row level security;
alter table public.climb_offline_packs enable row level security;

revoke all on public.climb_conversations,public.climb_conversation_members,public.climb_messages,
  public.climb_notifications,public.climb_push_subscriptions,public.climb_guide_areas,
  public.climb_guide_routes,public.climb_guide_bookmarks,public.climb_offline_packs
from public,anon,authenticated;

grant select on public.climb_conversations,public.climb_conversation_members,public.climb_messages,
  public.climb_notifications,public.climb_guide_areas,public.climb_guide_routes,
  public.climb_guide_bookmarks,public.climb_offline_packs to authenticated;
grant insert on public.climb_messages to authenticated;
grant update (last_read_at,muted) on public.climb_conversation_members to authenticated;
grant update (read_at) on public.climb_notifications to authenticated;
grant select,insert,update,delete on public.climb_push_subscriptions to authenticated;
grant insert,update,delete on public.climb_guide_bookmarks to authenticated;
grant insert,update,delete on public.climb_offline_packs to authenticated;

create policy "beta members read conversations they belong to" on public.climb_conversations
for select to authenticated using (public.is_climbing_beta_member() and public.is_climb_conversation_member(id));
create policy "members read participants in their conversations" on public.climb_conversation_members
for select to authenticated using (public.is_climbing_beta_member() and public.is_climb_conversation_member(conversation_id));
create policy "members read messages in their conversations" on public.climb_messages
for select to authenticated using (public.is_climbing_beta_member() and public.is_climb_conversation_member(conversation_id));
create policy "members send messages as themselves" on public.climb_messages
for insert to authenticated with check (
  sender_id=(select auth.uid()) and public.is_climbing_beta_member()
  and public.is_climb_conversation_member(conversation_id)
);
create policy "members update own read state" on public.climb_conversation_members
for update to authenticated using (user_id=(select auth.uid()) and public.is_climb_conversation_member(conversation_id))
with check (user_id=(select auth.uid()) and public.is_climb_conversation_member(conversation_id));
create policy "users read own notifications" on public.climb_notifications
for select to authenticated using (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "users update own notification read state" on public.climb_notifications
for update to authenticated using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "users manage own push subscriptions" on public.climb_push_subscriptions
for all to authenticated using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "beta members read imported guide areas" on public.climb_guide_areas
for select to authenticated using (public.is_climbing_beta_member());
create policy "beta members read imported guide routes" on public.climb_guide_routes
for select to authenticated using (public.is_climbing_beta_member());
create policy "members manage own guide bookmarks" on public.climb_guide_bookmarks
for all to authenticated using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "members manage own offline pack metadata" on public.climb_offline_packs
for all to authenticated using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

-- Realtime is only for authenticated members. RLS above protects the underlying rows.
do $fn$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
     and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='climb_messages') then
    execute 'alter publication supabase_realtime add table public.climb_messages';
  end if;
  if exists(select 1 from pg_publication where pubname='supabase_realtime')
     and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='climb_notifications') then
    execute 'alter publication supabase_realtime add table public.climb_notifications';
  end if;
end $fn$;

comment on table public.climb_guide_areas is 'Imported open climbing catalogue data from OpenBeta. Climbing data excluding photos is published under CC0.';
comment on table public.climb_guide_routes is 'Imported route descriptions and grades from OpenBeta. Photos are deliberately not copied.';
comment on table public.climb_offline_packs is 'Metadata for user-managed offline packs. Actual map data is stored locally in the browser IndexedDB.';
