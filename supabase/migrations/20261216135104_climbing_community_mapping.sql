-- Shared, authenticated climbing-site mapping with source attribution,
-- member confirmation/dispute feedback and private/public user comments.
create table if not exists public.climb_map_sites (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  site_name text not null,
  region text,
  canton text,
  country text not null default 'Suisse',
  municipality text,
  latitude double precision,
  longitude double precision,
  parking_latitude double precision,
  parking_longitude double precision,
  parking_description text,
  access_description text,
  access_restrictions text,
  recommendations text,
  approach_minutes integer,
  altitude_m integer,
  rock_type text,
  topo_url text,
  verification_status text not null default 'needs_review'
    check (verification_status in ('source_documented','needs_review','community_confirmed','disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint climb_map_sites_lat_check check (latitude is null or latitude between -90 and 90),
  constraint climb_map_sites_lon_check check (longitude is null or longitude between -180 and 180),
  constraint climb_map_sites_parking_lat_check check (parking_latitude is null or parking_latitude between -90 and 90),
  constraint climb_map_sites_parking_lon_check check (parking_longitude is null or parking_longitude between -180 and 180),
  constraint climb_map_sites_approach_check check (approach_minutes is null or approach_minutes between 0 and 1440),
  constraint climb_map_sites_altitude_check check (altitude_m is null or altitude_m between -500 and 9000),
  constraint climb_map_sites_name_region_unique unique (site_name, region)
);

create table if not exists public.climb_map_sectors (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.climb_map_sites(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sector_name text not null,
  description text,
  orientation text,
  sun_hours_summer text,
  sun_hours_winter text,
  approach_minutes integer,
  altitude_m integer,
  rock_type text,
  access_notes text,
  access_restrictions text,
  recommendations text,
  verification_status text not null default 'needs_review'
    check (verification_status in ('source_documented','needs_review','community_confirmed','disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint climb_map_sectors_approach_check check (approach_minutes is null or approach_minutes between 0 and 1440),
  constraint climb_map_sectors_altitude_check check (altitude_m is null or altitude_m between -500 and 9000),
  constraint climb_map_sectors_site_name_unique unique (site_id, sector_name)
);

create table if not exists public.climb_map_routes (
  id uuid primary key default gen_random_uuid(),
  sector_id uuid not null references public.climb_map_sectors(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  route_name text not null,
  grade text,
  grade_system text not null default 'French',
  discipline text,
  length_m integer,
  pitches smallint,
  bolts_count smallint,
  anchor_type text,
  equipped_by text,
  opened_year smallint,
  rebolted_year smallint,
  rebolted_by text,
  rebolting_notes text,
  route_notes text,
  source_url text,
  verification_status text not null default 'needs_review'
    check (verification_status in ('source_documented','needs_review','community_confirmed','disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint climb_map_routes_length_check check (length_m is null or length_m between 1 and 3000),
  constraint climb_map_routes_pitches_check check (pitches is null or pitches between 1 and 100),
  constraint climb_map_routes_bolts_check check (bolts_count is null or bolts_count between 0 and 500),
  constraint climb_map_routes_years_check check (
    (opened_year is null or opened_year between 1800 and 2100)
    and (rebolted_year is null or rebolted_year between 1800 and 2100)
  ),
  constraint climb_map_routes_sector_name_unique unique (sector_id, route_name)
);

create table if not exists public.climb_map_sources (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('site','sector','route')),
  target_id uuid not null,
  field_key text not null default '__record__',
  source_name text not null,
  source_url text not null,
  source_type text not null default 'climbing_guide'
    check (source_type in ('official_site','official_topo','climbing_guide','climbing_database','community','other')),
  source_date date,
  checked_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  constraint climb_map_sources_target_url_unique unique (target_type,target_id,field_key,source_url)
);

create table if not exists public.climb_map_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('site','sector','route')),
  target_id uuid not null,
  field_key text not null default '__record__',
  vote text not null check (vote in ('confirm','revoke')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint climb_map_feedback_one_vote unique (user_id,target_type,target_id,field_key)
);

create table if not exists public.climb_map_comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('site','sector','route')),
  target_id uuid not null,
  visibility text not null default 'private' check (visibility in ('private','community')),
  content text not null check (length(btrim(content)) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists climb_map_sectors_site_idx on public.climb_map_sectors(site_id);
create index if not exists climb_map_routes_sector_idx on public.climb_map_routes(sector_id);
create index if not exists climb_map_sources_target_idx on public.climb_map_sources(target_type,target_id);
create index if not exists climb_map_feedback_target_idx on public.climb_map_feedback(target_type,target_id,field_key);
create index if not exists climb_map_comments_target_idx on public.climb_map_comments(target_type,target_id,created_at desc);

alter table public.climb_map_sites enable row level security;
alter table public.climb_map_sectors enable row level security;
alter table public.climb_map_routes enable row level security;
alter table public.climb_map_sources enable row level security;
alter table public.climb_map_feedback enable row level security;
alter table public.climb_map_comments enable row level security;

revoke all on public.climb_map_sites,public.climb_map_sectors,public.climb_map_routes,
  public.climb_map_sources,public.climb_map_feedback,public.climb_map_comments from anon,public;
grant select,insert,update,delete on public.climb_map_sites,public.climb_map_sectors,
  public.climb_map_routes,public.climb_map_sources,public.climb_map_feedback,
  public.climb_map_comments to authenticated;

drop policy if exists "beta members read map sites" on public.climb_map_sites;
create policy "beta members read map sites" on public.climb_map_sites for select to authenticated
using (public.is_climbing_beta_member());
drop policy if exists "beta members add map sites" on public.climb_map_sites;
create policy "beta members add map sites" on public.climb_map_sites for insert to authenticated
with check (public.is_climbing_beta_member() and created_by=(select auth.uid()));
drop policy if exists "owners update map sites" on public.climb_map_sites;
create policy "owners update map sites" on public.climb_map_sites for update to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin())
with check (created_by=(select auth.uid()) or public.is_climbing_beta_admin());
drop policy if exists "owners delete map sites" on public.climb_map_sites;
create policy "owners delete map sites" on public.climb_map_sites for delete to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin());

drop policy if exists "beta members read map sectors" on public.climb_map_sectors;
create policy "beta members read map sectors" on public.climb_map_sectors for select to authenticated
using (public.is_climbing_beta_member());
drop policy if exists "beta members add map sectors" on public.climb_map_sectors;
create policy "beta members add map sectors" on public.climb_map_sectors for insert to authenticated
with check (public.is_climbing_beta_member() and created_by=(select auth.uid()));
drop policy if exists "owners update map sectors" on public.climb_map_sectors;
create policy "owners update map sectors" on public.climb_map_sectors for update to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin())
with check (created_by=(select auth.uid()) or public.is_climbing_beta_admin());
drop policy if exists "owners delete map sectors" on public.climb_map_sectors;
create policy "owners delete map sectors" on public.climb_map_sectors for delete to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin());

drop policy if exists "beta members read map routes" on public.climb_map_routes;
create policy "beta members read map routes" on public.climb_map_routes for select to authenticated
using (public.is_climbing_beta_member());
drop policy if exists "beta members add map routes" on public.climb_map_routes;
create policy "beta members add map routes" on public.climb_map_routes for insert to authenticated
with check (public.is_climbing_beta_member() and created_by=(select auth.uid()));
drop policy if exists "owners update map routes" on public.climb_map_routes;
create policy "owners update map routes" on public.climb_map_routes for update to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin())
with check (created_by=(select auth.uid()) or public.is_climbing_beta_admin());
drop policy if exists "owners delete map routes" on public.climb_map_routes;
create policy "owners delete map routes" on public.climb_map_routes for delete to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin());

drop policy if exists "beta members read map sources" on public.climb_map_sources;
create policy "beta members read map sources" on public.climb_map_sources for select to authenticated
using (public.is_climbing_beta_member());
drop policy if exists "members add own map sources" on public.climb_map_sources;
create policy "members add own map sources" on public.climb_map_sources for insert to authenticated
with check (public.is_climbing_beta_member() and created_by=(select auth.uid()));
drop policy if exists "owners manage map sources" on public.climb_map_sources;
create policy "owners manage map sources" on public.climb_map_sources for update to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin())
with check (created_by=(select auth.uid()) or public.is_climbing_beta_admin());
drop policy if exists "owners delete map sources" on public.climb_map_sources;
create policy "owners delete map sources" on public.climb_map_sources for delete to authenticated
using (created_by=(select auth.uid()) or public.is_climbing_beta_admin());

drop policy if exists "beta members read map feedback" on public.climb_map_feedback;
create policy "beta members read map feedback" on public.climb_map_feedback for select to authenticated
using (public.is_climbing_beta_member());
drop policy if exists "members add own map feedback" on public.climb_map_feedback;
create policy "members add own map feedback" on public.climb_map_feedback for insert to authenticated
with check (public.is_climbing_beta_member() and user_id=(select auth.uid()));
drop policy if exists "members update own map feedback" on public.climb_map_feedback;
create policy "members update own map feedback" on public.climb_map_feedback for update to authenticated
using (user_id=(select auth.uid()))
with check (public.is_climbing_beta_member() and user_id=(select auth.uid()));
drop policy if exists "members delete own map feedback" on public.climb_map_feedback;
create policy "members delete own map feedback" on public.climb_map_feedback for delete to authenticated
using (user_id=(select auth.uid()));

drop policy if exists "beta members read public map comments or own private comments" on public.climb_map_comments;
create policy "beta members read public map comments or own private comments" on public.climb_map_comments for select to authenticated
using (public.is_climbing_beta_member() and (visibility='community' or user_id=(select auth.uid())));
drop policy if exists "members add own map comments" on public.climb_map_comments;
create policy "members add own map comments" on public.climb_map_comments for insert to authenticated
with check (public.is_climbing_beta_member() and user_id=(select auth.uid()));
drop policy if exists "members update own map comments" on public.climb_map_comments;
create policy "members update own map comments" on public.climb_map_comments for update to authenticated
using (user_id=(select auth.uid()))
with check (public.is_climbing_beta_member() and user_id=(select auth.uid()));
drop policy if exists "members delete own map comments" on public.climb_map_comments;
create policy "members delete own map comments" on public.climb_map_comments for delete to authenticated
using (user_id=(select auth.uid()));
