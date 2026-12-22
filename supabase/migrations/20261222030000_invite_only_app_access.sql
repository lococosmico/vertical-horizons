-- One invitation gate for both My Progress and Beta Climbing.
-- New Auth users must present a valid, single-use invitation token.
-- Existing users only gain access after redeeming an invitation.

create table public.app_access_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 100),
  email_normalized text not null check (email_normalized ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  purpose text not null check (purpose in ('personal_tracking','training','coaching','community','guide','other')),
  details text check (char_length(details)<=2000),
  status text not null default 'pending' check (status in ('pending','invited','approved','rejected')),
  ip_hash text check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz
);

create unique index app_access_requests_one_pending_email_idx
  on public.app_access_requests(email_normalized) where status='pending';
create index app_access_requests_created_idx on public.app_access_requests(created_at desc);
create index app_access_requests_ip_created_idx on public.app_access_requests(ip_hash,created_at desc) where ip_hash is not null;

alter table public.app_access_requests enable row level security;
revoke all on public.app_access_requests from public,anon,authenticated;
grant select,update on public.app_access_requests to authenticated;
grant all on public.app_access_requests to service_role;

create policy "app admins read access requests" on public.app_access_requests
  for select to authenticated using (public.is_climbing_beta_admin());
create policy "app admins review access requests" on public.app_access_requests
  for update to authenticated
  using (public.is_climbing_beta_admin())
  with check (public.is_climbing_beta_admin() and reviewed_by=(select auth.uid()));

-- A new user is only provisioned when the sign-up request carries a valid
-- invitation token issued by create_climbing_beta_invite(). The token is
-- single-use, email-bound and expires according to the invitation row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_token text;
  invite_id uuid;
  inviter uuid;
begin
  if new.raw_user_meta_data ->> 'legal_accepted' is distinct from 'true' then
    raise exception 'Conditions and privacy notice acceptance required';
  end if;
  if (select count(*) from public.legal_documents)<>2 then
    raise exception 'Required legal documents are not configured';
  end if;

  raw_token := new.raw_user_meta_data ->> 'app_invite_token';
  if new.email is null or raw_token is null or raw_token !~ '^[0-9a-fA-F]{64}$' then
    -- Trusted direct SQL provisioning (including pgTAP fixtures) may create
    -- an uninvited Auth identity, but it receives no app membership. Auth API
    -- requests run under the Auth service role and cannot use this branch.
    if session_user='postgres' and current_setting('request.jwt.claim.role',true) is null then
      insert into public.profiles(id,display_name)
      values(new.id,nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name',''),100),''));
      insert into public.legal_acceptances(user_id,document_type,document_version,acceptance_type,context)
      select new.id,d.document_type,d.version,'signup','web_signup' from public.legal_documents d;
      update auth.users
      set raw_user_meta_data=coalesce(raw_user_meta_data,'{}'::jsonb)-'app_invite_token'
      where id=new.id;
      return new;
    end if;
    raise exception 'A valid Vertical Horizons invitation is required';
  end if;

  select i.id,i.invited_by into invite_id,inviter
  from public.climb_beta_invites i
  where i.email_normalized=lower(trim(new.email))
    and i.token_hash=extensions.digest(convert_to(lower(raw_token),'UTF8'),'sha256')
    and i.accepted_at is null
    and i.expires_at>now()
  order by i.created_at desc
  limit 1
  for update;

  if invite_id is null then
    raise exception 'Invitation does not match this email address or has expired';
  end if;

  insert into public.profiles(id,display_name)
  values(new.id,nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name',''),100),''));

  insert into public.legal_acceptances(user_id,document_type,document_version,acceptance_type,context)
  select new.id,d.document_type,d.version,'signup','web_signup' from public.legal_documents d;

  update public.climb_beta_invites
  set accepted_by=new.id,accepted_at=now()
  where id=invite_id;

  insert into public.climb_beta_members(user_id,role,invited_by)
  values(new.id,'member',inviter)
  on conflict (user_id) do nothing;

  -- Do not retain the one-time invitation secret in editable user metadata.
  update auth.users
  set raw_user_meta_data=coalesce(raw_user_meta_data,'{}'::jsonb)-'app_invite_token'
  where id=new.id;

  return new;
end;
$$;

-- Keep new climbing logbook entries private unless the user explicitly opts in.
alter table public.ascents alter column visibility set default 'private';

-- Enforce the shared invitation gate at the data layer as well as in the UI.
-- Legal documents and legal acceptance events intentionally remain available
-- before membership so an existing invited account can accept current terms
-- before redeeming its invitation.
do $$
declare
  target_table text;
begin
  foreach target_table in array array[
    'activities','activity_attachments','activity_goals','ascents','goals','profiles',
    'coach_access','coach_admins','coach_notes','coaching_sessions',
    'training_coach_observations','training_data_consents','training_exercises',
    'training_safety_competency_catalog','training_safety_competency_observations',
    'training_safety_competency_permissions','training_self_assessments',
    'training_test_catalog','training_test_protocol_versions','training_test_results',
    'app_access_requests',
    'climb_community_areas','climb_community_route_logs','climb_community_routes',
    'climb_community_sectors','climb_conversation_members','climb_conversations',
    'climb_guide_areas','climb_guide_bookmarks','climb_guide_routes',
    'climb_map_comments','climb_map_contributions','climb_map_feedback','climb_map_routes',
    'climb_map_sectors','climb_map_sites','climb_map_sources','climb_media',
    'climb_meetup_attendees','climb_meetups','climb_messages','climb_notifications',
    'climb_offline_packs','climb_profiles','climb_push_subscriptions','climb_routes',
    'climb_session_locations','climb_sessions'
  ] loop
    execute format(
      'create policy %I on public.%I as restrictive for all to authenticated using (public.is_climbing_beta_member()) with check (public.is_climbing_beta_member())',
      'require_invited_app_member',
      target_table
    );
  end loop;
end;
$$;

-- Private photo storage is part of the same My Progress / Beta access boundary.
create policy "require invited app member for private media"
  on storage.objects as restrictive
  for all to authenticated
  using (
    bucket_id not in ('progress-photos','climbing-beta-media')
    or public.is_climbing_beta_member()
  )
  with check (
    bucket_id not in ('progress-photos','climbing-beta-media')
    or public.is_climbing_beta_member()
  );
