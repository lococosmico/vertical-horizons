create table if not exists public.climb_map_contributions (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  site_id uuid references public.climb_map_sites(id) on delete set null,
  sector_id uuid references public.climb_map_sectors(id) on delete set null,
  route_id uuid references public.climb_map_routes(id) on delete set null,
  marker_type text not null default 'observation'
    check (marker_type in ('parking','crag','sector','route','observation')),
  entry_basis text not null default 'source_research'
    check (entry_basis in ('source_research','personal_observation','member_report')),
  visibility text not null default 'community'
    check (visibility in ('community','private')),
  title text not null check (length(btrim(title)) between 2 and 160),
  description text not null check (length(btrim(description)) between 2 and 2000),
  latitude double precision not null,
  longitude double precision not null,
  source_name text,
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint climb_map_contributions_lat_check check (latitude between -90 and 90),
  constraint climb_map_contributions_lon_check check (longitude between -180 and 180),
  constraint climb_map_contributions_source_url_check check (
    source_url is null or source_url ~* '^https?://'
  )
);

create index if not exists climb_map_contributions_coordinates_idx
  on public.climb_map_contributions(latitude, longitude);
create index if not exists climb_map_contributions_site_idx
  on public.climb_map_contributions(site_id, created_at desc);
create index if not exists climb_map_contributions_created_by_idx
  on public.climb_map_contributions(created_by);

alter table public.climb_map_contributions enable row level security;
revoke all on public.climb_map_contributions from anon, public;
grant select, insert, update, delete on public.climb_map_contributions to authenticated;

drop policy if exists "beta members read community map contributions" on public.climb_map_contributions;
create policy "beta members read community map contributions"
on public.climb_map_contributions for select to authenticated
using (
  public.is_climbing_beta_member()
  and (visibility = 'community' or created_by = (select auth.uid()))
);

drop policy if exists "beta members add own map contributions" on public.climb_map_contributions;
create policy "beta members add own map contributions"
on public.climb_map_contributions for insert to authenticated
with check (
  public.is_climbing_beta_member()
  and created_by = (select auth.uid())
);

drop policy if exists "owners update own map contributions" on public.climb_map_contributions;
create policy "owners update own map contributions"
on public.climb_map_contributions for update to authenticated
using (
  public.is_climbing_beta_member()
  and (created_by = (select auth.uid()) or public.is_climbing_beta_admin())
)
with check (
  public.is_climbing_beta_member()
  and (created_by = (select auth.uid()) or public.is_climbing_beta_admin())
);

drop policy if exists "owners delete own map contributions" on public.climb_map_contributions;
create policy "owners delete own map contributions"
on public.climb_map_contributions for delete to authenticated
using (
  public.is_climbing_beta_member()
  and (created_by = (select auth.uid()) or public.is_climbing_beta_admin())
);
