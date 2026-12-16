-- Vertical Horizons: private chat, notifications, push subscriptions and CC0 climbing guide.
-- Additive only. Existing My Progress and climbing-beta records are untouched.

create table public.climb_chat_threads (
  id uuid primary key default extensions.gen_random_uuid(),
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  check (user_a < user_b),
  unique(user_a,user_b)
);
alter table public.climb_chat_threads enable row level security;
revoke all on public.climb_chat_threads from public,anon,authenticated;
grant select on public.climb_chat_threads to authenticated;
create policy "chat participants read their threads" on public.climb_chat_threads
 for select to authenticated using ((select auth.uid()) in (user_a,user_b) and public.is_climbing_beta_member());

create table public.climb_chat_messages (
  id uuid primary key default extensions.gen_random_uuid(),
  thread_id uuid not null references public.climb_chat_threads(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index climb_chat_messages_thread_created_idx on public.climb_chat_messages(thread_id,created_at desc);
alter table public.climb_chat_messages enable row level security;
revoke all on public.climb_chat_messages from public,anon,authenticated;
grant select,insert on public.climb_chat_messages to authenticated;
create policy "participants read chat messages" on public.climb_chat_messages for select to authenticated
 using (exists(select 1 from public.climb_chat_threads t where t.id=thread_id and (select auth.uid()) in (t.user_a,t.user_b))
 and public.is_climbing_beta_member());
create policy "participants send as themselves" on public.climb_chat_messages for insert to authenticated
 with check (sender_id=(select auth.uid()) and public.is_climbing_beta_member()
 and exists(select 1 from public.climb_chat_threads t where t.id=thread_id and (select auth.uid()) in (t.user_a,t.user_b)));

create table public.climb_notifications (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  notification_type text not null check (notification_type in ('chat_message','meetup_join','meetup_left','meetup_update')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body)<=300),
  target_path text not null default 'index.html',
  entity_id uuid,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  push_sent_at timestamptz
);
create index climb_notifications_user_unread_idx on public.climb_notifications(user_id,created_at desc) where read_at is null;
alter table public.climb_notifications enable row level security;
revoke all on public.climb_notifications from public,anon,authenticated;
grant select,update(read_at) on public.climb_notifications to authenticated;
create policy "members read own notifications" on public.climb_notifications for select to authenticated
 using (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "members mark own notifications read" on public.climb_notifications for update to authenticated
 using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
 with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create or replace function public.open_climbing_chat(p_other_user_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare a uuid; b uuid; result_id uuid;
begin
 if (select auth.uid()) is null or not public.is_climbing_beta_member() then
   raise exception 'Climbing beta membership required';
 end if;
 if p_other_user_id is null or p_other_user_id=(select auth.uid()) then
   raise exception 'Choose another beta member';
 end if;
 if not exists(select 1 from public.climb_beta_members m where m.user_id=p_other_user_id)
    or not public.has_current_legal_acceptance(p_other_user_id) then
   raise exception 'This person is not an active beta member';
 end if;
 if not exists(select 1 from public.climb_profiles p where p.user_id=p_other_user_id and p.profile_visible) then
   raise exception 'This member has not made their profile visible for new chats';
 end if;
 a:=least((select auth.uid()),p_other_user_id);
 b:=greatest((select auth.uid()),p_other_user_id);
 insert into public.climb_chat_threads(user_a,user_b)
 values(a,b)
 on conflict(user_a,user_b) do update set updated_at=now()
 returning id into result_id;
 return result_id;
end;
$$;
revoke all on function public.open_climbing_chat(uuid) from public,anon;
grant execute on function public.open_climbing_chat(uuid) to authenticated;

create or replace function public.on_climb_chat_message()
returns trigger language plpgsql security definer set search_path = '' as $$
declare recipient uuid; sender_name text;
begin
 update public.climb_chat_threads set last_message_at=new.created_at,updated_at=now() where id=new.thread_id;
 select case when user_a=new.sender_id then user_b else user_a end into recipient
 from public.climb_chat_threads where id=new.thread_id;
 select coalesce(display_name,'Un miembro') into sender_name from public.climb_profiles where user_id=new.sender_id;
 if recipient is not null then
  insert into public.climb_notifications(user_id,actor_id,notification_type,title,body,target_path,entity_id)
  values(recipient,new.sender_id,'chat_message',coalesce(sender_name,'Un miembro'),'Te ha enviado un mensaje.',
    'index.html?chat='||new.thread_id::text,new.id);
 end if;
 return new;
end;
$$;
revoke all on function public.on_climb_chat_message() from public,anon,authenticated;
create trigger climb_chat_message_notify after insert on public.climb_chat_messages
 for each row execute function public.on_climb_chat_message();

create or replace function public.on_climb_meetup_join()
returns trigger language plpgsql security definer set search_path = '' as $$
declare host_id uuid; joiner_name text;
begin
 select user_id into host_id from public.climb_meetups where id=new.meetup_id;
 select coalesce(display_name,'Un miembro') into joiner_name from public.climb_profiles where user_id=new.user_id;
 if host_id is not null and host_id<>new.user_id then
  insert into public.climb_notifications(user_id,actor_id,notification_type,title,body,target_path,entity_id)
  values(host_id,new.user_id,'meetup_join',coalesce(joiner_name,'Un miembro'),'Se ha apuntado a tu quedada.',
   'index.html?view=meetups',new.meetup_id);
 end if;
 return new;
end;
$$;
revoke all on function public.on_climb_meetup_join() from public,anon,authenticated;
create trigger climb_meetup_join_notify after insert on public.climb_meetup_attendees
 for each row execute function public.on_climb_meetup_join();

create table public.climb_push_subscriptions (
 id uuid primary key default extensions.gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 endpoint text not null unique,
 subscription jsonb not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (char_length(endpoint)<=3000)
);
create index climb_push_subscriptions_user_idx on public.climb_push_subscriptions(user_id);
alter table public.climb_push_subscriptions enable row level security;
revoke all on public.climb_push_subscriptions from public,anon,authenticated;
grant select,insert,update,delete on public.climb_push_subscriptions to authenticated;
create policy "members manage their own push subscriptions" on public.climb_push_subscriptions for all to authenticated
 using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
 with check (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create table public.climb_push_settings (
 id smallint primary key default 1 check (id=1),
 vapid_public_key text,
 updated_at timestamptz not null default now()
);
insert into public.climb_push_settings(id,vapid_public_key) values(1,null) on conflict(id) do nothing;
alter table public.climb_push_settings enable row level security;
revoke all on public.climb_push_settings from public,anon,authenticated;
grant select on public.climb_push_settings to authenticated;
grant update(vapid_public_key) on public.climb_push_settings to authenticated;
create policy "beta members read push public key" on public.climb_push_settings for select to authenticated
 using (public.is_climbing_beta_member());
create policy "beta admins configure push public key" on public.climb_push_settings for update to authenticated
 using (public.is_climbing_beta_admin()) with check (public.is_climbing_beta_admin());

create table public.climb_guide_areas (
 id uuid primary key default extensions.gen_random_uuid(),
 source text not null default 'OpenBeta' check (source='OpenBeta'),
 external_id text not null,
 name text not null,
 path_tokens text[] not null default '{}',
 latitude double precision,
 longitude double precision,
 source_url text,
 source_license text not null default 'CC0',
 imported_at timestamptz not null default now(),
 unique(source,external_id),
 check (latitude is null or latitude between -90 and 90),
 check (longitude is null or longitude between -180 and 180)
);
create index climb_guide_areas_name_idx on public.climb_guide_areas using gin(to_tsvector('simple',name));
alter table public.climb_guide_areas enable row level security;
revoke all on public.climb_guide_areas from public,anon,authenticated;
grant select,insert,update,delete on public.climb_guide_areas to authenticated;
create policy "beta members browse public climbing guide areas" on public.climb_guide_areas for select to authenticated
 using (public.is_climbing_beta_member());
create policy "beta admins import guide areas" on public.climb_guide_areas for all to authenticated
 using (public.is_climbing_beta_admin()) with check (public.is_climbing_beta_admin());

create table public.climb_guide_routes (
 id uuid primary key default extensions.gen_random_uuid(),
 area_id uuid not null references public.climb_guide_areas(id) on delete cascade,
 source text not null default 'OpenBeta' check (source='OpenBeta'),
 external_id text not null,
 name text not null,
 grade_french text,
 grade_yds text,
 discipline text not null default 'other' check (discipline in ('sport','trad','boulder','alpine','top_rope','other')),
 length_m numeric(7,1),
 bolts_count smallint,
 first_ascent text,
 safety text,
 description text,
 latitude double precision,
 longitude double precision,
 source_url text,
 source_license text not null default 'CC0',
 imported_at timestamptz not null default now(),
 unique(source,external_id),
 check (latitude is null or latitude between -90 and 90),
 check (longitude is null or longitude between -180 and 180)
);
create index climb_guide_routes_area_idx on public.climb_guide_routes(area_id,name);
create index climb_guide_routes_grade_idx on public.climb_guide_routes(grade_french);
alter table public.climb_guide_routes enable row level security;
revoke all on public.climb_guide_routes from public,anon,authenticated;
grant select,insert,update,delete on public.climb_guide_routes to authenticated;
create policy "beta members browse public climbing guide routes" on public.climb_guide_routes for select to authenticated
 using (public.is_climbing_beta_member());
create policy "beta admins import guide routes" on public.climb_guide_routes for all to authenticated
 using (public.is_climbing_beta_admin()) with check (public.is_climbing_beta_admin());

do $$
begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') then
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='climb_chat_messages') then
   alter publication supabase_realtime add table public.climb_chat_messages;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='climb_notifications') then
   alter publication supabase_realtime add table public.climb_notifications;
  end if;
 end if;
end $$;

comment on table public.climb_guide_routes is 'OpenBeta climbing route data only. Text data is CC0; photos/topos are not copied.';
comment on table public.climb_chat_messages is 'Private one-to-one messages between active climbing beta members.';


-- OpenFreeMap offline packs: server-side limits match the provider's published terms.
create table public.climb_offline_map_packs (
 id uuid primary key default extensions.gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 area_label text not null check (char_length(area_label) between 1 and 120),
 center_latitude double precision not null check (center_latitude between -85.05112878 and 85.05112878),
 center_longitude double precision not null check (center_longitude between -180 and 180),
 center_zoom integer not null check (center_zoom between 7 and 14),
 min_zoom integer not null check (min_zoom between 7 and 14),
 max_zoom integer not null check (max_zoom between 7 and 14 and max_zoom>=min_zoom),
 requested_tiles integer not null check (requested_tiles between 1 and 3000),
 reserved_tiles integer not null default 0 check (reserved_tiles between 0 and 3000),
 downloaded_tiles integer not null default 0 check (downloaded_tiles between 0 and 3000),
 downloaded_bytes bigint not null default 0 check (downloaded_bytes between 0 and 52428800),
 status text not null default 'downloading' check (status in ('downloading','complete','partial')),
 created_at timestamptz not null default now(),
 completed_at timestamptz
);
create index climb_offline_map_packs_user_idx on public.climb_offline_map_packs(user_id,created_at desc);
alter table public.climb_offline_map_packs enable row level security;
revoke all on public.climb_offline_map_packs from public,anon,authenticated;
grant select,delete on public.climb_offline_map_packs to authenticated;
create policy "members read their offline map packs" on public.climb_offline_map_packs for select to authenticated
 using (user_id=(select auth.uid()) and public.is_climbing_beta_member());
create policy "members delete their offline map packs" on public.climb_offline_map_packs for delete to authenticated
 using (user_id=(select auth.uid()) and public.is_climbing_beta_member());

create or replace function public.create_climbing_offline_map_pack(p_area_label text,p_center_latitude double precision,p_center_longitude double precision,p_center_zoom integer,p_min_zoom integer,p_max_zoom integer,p_tile_count integer)
returns uuid language plpgsql security definer set search_path = '' as $$
declare pack_id uuid;
begin
 if (select auth.uid()) is null or not public.is_climbing_beta_member() then raise exception 'Climbing beta membership required'; end if;
 if p_tile_count is null or p_tile_count<1 or p_tile_count>3000 then raise exception 'Each offline map pack is limited to 3000 tiles'; end if;
 if p_center_latitude is null or p_center_latitude not between -85.05112878 and 85.05112878 or p_center_longitude is null or p_center_longitude not between -180 and 180 or p_center_zoom is null or p_center_zoom not between 7 and 14 or p_min_zoom is null or p_min_zoom not between 7 and 14 or p_max_zoom is null or p_max_zoom not between p_min_zoom and 14 or p_center_zoom not between p_min_zoom and p_max_zoom then raise exception 'Invalid offline map center or zoom range'; end if;
 insert into public.climb_offline_map_packs(user_id,area_label,center_latitude,center_longitude,center_zoom,min_zoom,max_zoom,requested_tiles)
 values((select auth.uid()),left(coalesce(nullif(trim(p_area_label),''),'Zona actual'),120),p_center_latitude,p_center_longitude,p_center_zoom,p_min_zoom,p_max_zoom,p_tile_count)
 returning id into pack_id;
 return pack_id;
end;
$$;
revoke all on function public.create_climbing_offline_map_pack(text,double precision,double precision,integer,integer,integer,integer) from public,anon;
grant execute on function public.create_climbing_offline_map_pack(text,double precision,double precision,integer,integer,integer,integer) to authenticated;

create or replace function public.finish_climbing_offline_map_pack(p_pack_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare final_status text;
begin
 update public.climb_offline_map_packs
 set status=case when downloaded_tiles=requested_tiles then 'complete' else 'partial' end,completed_at=now()
 where id=p_pack_id and user_id=(select auth.uid()) and reserved_tiles=0 and status='downloading'
 returning status into final_status;
 if final_status is null then raise exception 'Offline map pack cannot be finalised'; end if;
 return final_status;
end;
$$;
revoke all on function public.finish_climbing_offline_map_pack(uuid) from public,anon;
grant execute on function public.finish_climbing_offline_map_pack(uuid) to authenticated;

create or replace function public.reserve_climbing_offline_map_tile(p_pack_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare reserved_id uuid; owner_id uuid;
begin
 select user_id into owner_id from public.climb_offline_map_packs where id=p_pack_id for update;
 if owner_id is null then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
 update public.climb_offline_map_packs p
 set reserved_tiles=reserved_tiles+1
 where p.id=p_pack_id and p.status='downloading'
   and p.downloaded_tiles+p.reserved_tiles<p.requested_tiles
   and p.downloaded_bytes<52428800
   and (select coalesce(sum(active.reserved_tiles),0) from public.climb_offline_map_packs active
        where active.user_id=owner_id and active.status='downloading')<4
 returning p.id into reserved_id;
 return reserved_id is not null;
end;
$$;
revoke all on function public.reserve_climbing_offline_map_tile(uuid) from public,anon,authenticated;
grant execute on function public.reserve_climbing_offline_map_tile(uuid) to service_role;

create or replace function public.record_climbing_offline_map_tile(p_pack_id uuid,p_byte_count integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare recorded_id uuid;
begin
 if p_byte_count is null or p_byte_count<0 then return false; end if;
 update public.climb_offline_map_packs
 set reserved_tiles=greatest(0,reserved_tiles-1),
     downloaded_tiles=downloaded_tiles+1,
     downloaded_bytes=downloaded_bytes+p_byte_count
 where id=p_pack_id and status='downloading' and reserved_tiles>0
   and downloaded_tiles<requested_tiles
   and downloaded_bytes+p_byte_count<=52428800
 returning id into recorded_id;
 return recorded_id is not null;
end;
$$;
revoke all on function public.record_climbing_offline_map_tile(uuid,integer) from public,anon,authenticated;
grant execute on function public.record_climbing_offline_map_tile(uuid,integer) to service_role;

create or replace function public.release_climbing_offline_map_tile(p_pack_id uuid)
returns void language sql security definer set search_path = '' as $$
 update public.climb_offline_map_packs
 set reserved_tiles=greatest(0,reserved_tiles-1)
 where id=p_pack_id and status='downloading' and reserved_tiles>0;
$$;
revoke all on function public.release_climbing_offline_map_tile(uuid) from public,anon,authenticated;
grant execute on function public.release_climbing_offline_map_tile(uuid) to service_role;

comment on table public.climb_offline_map_packs is 'Per-device OpenFreeMap offline packages; server-enforced maximum 3000 tiles and 50 MiB per user-initiated download.';
