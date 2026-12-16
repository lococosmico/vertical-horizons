-- Climbing community guide and personal route logbook.
-- Additive only: OpenBeta cache tables and existing climbing diary remain unchanged.

create table public.climb_community_areas (
  id uuid primary key default extensions.gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  area_name text not null check (char_length(trim(area_name)) between 1 and 160),
  region text check (char_length(region)<=120),
  country text check (char_length(country)<=80),
  description text check (char_length(description)<=2000),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  visibility text not null default 'private' check (visibility in ('private','community')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);
create index climb_community_areas_owner_idx on public.climb_community_areas(created_by,updated_at desc);
create index climb_community_areas_visibility_idx on public.climb_community_areas(visibility,area_name);

create table public.climb_community_sectors (
  id uuid primary key default extensions.gen_random_uuid(),
  area_id uuid not null references public.climb_community_areas(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sector_name text not null check (char_length(trim(sector_name)) between 1 and 160),
  description text check (char_length(description)<=1600),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  visibility text not null default 'private' check (visibility in ('private','community')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);
create index climb_community_sectors_area_idx on public.climb_community_sectors(area_id,sector_name);
create index climb_community_sectors_owner_idx on public.climb_community_sectors(created_by,updated_at desc);

create table public.climb_community_routes (
  id uuid primary key default extensions.gen_random_uuid(),
  sector_id uuid not null references public.climb_community_sectors(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  route_name text not null check (char_length(trim(route_name)) between 1 and 160),
  grade text check (char_length(grade)<=24),
  discipline text check (discipline in ('sport','trad','boulder','multipitch','other')),
  length_m integer check (length_m between 1 and 5000),
  bolts_count smallint check (bolts_count between 0 and 100),
  anchor_type text check (char_length(anchor_type)<=120),
  route_condition text not null default 'unknown' check (route_condition in ('good','needs_attention','damaged','closed','unknown')),
  comment text check (char_length(comment)<=2000),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  visibility text not null default 'private' check (visibility in ('private','community')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);
create index climb_community_routes_sector_idx on public.climb_community_routes(sector_id,route_name);
create index climb_community_routes_owner_idx on public.climb_community_routes(created_by,updated_at desc);
create index climb_community_routes_visibility_idx on public.climb_community_routes(visibility,route_name);

create table public.climb_community_route_logs (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  openbeta_route_uuid text references public.climb_guide_routes(source_uuid) on delete cascade,
  community_route_id uuid references public.climb_community_routes(id) on delete cascade,
  climbed_on date not null default current_date,
  outcome text not null default 'attempted' check (outcome in ('sent','attempted','project','repeated')),
  style text check (style in ('onsight','flash','redpoint','lead','top_rope','other')),
  attempts smallint not null default 1 check (attempts between 1 and 999),
  notes text check (char_length(notes)<=1200),
  visibility text not null default 'private' check (visibility in ('private','community')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((openbeta_route_uuid is not null) <> (community_route_id is not null))
);
create index climb_community_route_logs_user_date_idx on public.climb_community_route_logs(user_id,climbed_on desc);
create index climb_community_route_logs_community_date_idx on public.climb_community_route_logs(visibility,climbed_on desc);

-- All user-entered guide data is beta-member-only. "community" means visible to signed-in beta members,
-- never anonymous/public website access. A child can only be shared when its parent chain is shared.
alter table public.climb_community_areas enable row level security;
alter table public.climb_community_sectors enable row level security;
alter table public.climb_community_routes enable row level security;
alter table public.climb_community_route_logs enable row level security;

revoke all on public.climb_community_areas,public.climb_community_sectors,
  public.climb_community_routes,public.climb_community_route_logs
from public,anon,authenticated;
grant select,insert,update,delete on public.climb_community_areas,public.climb_community_sectors,
  public.climb_community_routes,public.climb_community_route_logs to authenticated;

create policy "members read own or shared community areas"
on public.climb_community_areas for select to authenticated
using (public.is_climbing_beta_member() and (created_by=(select auth.uid()) or visibility='community'));
create policy "members create own areas"
on public.climb_community_areas for insert to authenticated
with check (created_by=(select auth.uid()) and public.is_climbing_beta_member());
create policy "owners update own areas"
on public.climb_community_areas for update to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member())
with check (created_by=(select auth.uid()) and public.is_climbing_beta_member());
create policy "owners delete own areas"
on public.climb_community_areas for delete to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member());

create policy "members read own or shared sectors in visible areas"
on public.climb_community_sectors for select to authenticated
using (
  public.is_climbing_beta_member() and (
    created_by=(select auth.uid()) or
    (climb_community_sectors.visibility='community' and exists (
      select 1 from public.climb_community_areas a
      where a.id=area_id and a.visibility='community'
    ))
  )
);
create policy "members add sectors to their or shared areas"
on public.climb_community_sectors for insert to authenticated
with check (
  created_by=(select auth.uid()) and public.is_climbing_beta_member() and exists (
    select 1 from public.climb_community_areas a
    where a.id=area_id and (a.created_by=(select auth.uid()) or a.visibility='community')
  ) and (
    climb_community_sectors.visibility='private' or exists (
      select 1 from public.climb_community_areas a
      where a.id=area_id and a.visibility='community'
    )
  )
);
create policy "authors update own sectors"
on public.climb_community_sectors for update to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member())
with check (
  created_by=(select auth.uid()) and public.is_climbing_beta_member() and exists (
    select 1 from public.climb_community_areas a
    where a.id=area_id and (a.created_by=(select auth.uid()) or a.visibility='community')
      and (climb_community_sectors.visibility='private' or a.visibility='community')
  )
);
create policy "authors delete own sectors"
on public.climb_community_sectors for delete to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member());

create policy "members read own or shared routes in visible sector chains"
on public.climb_community_routes for select to authenticated
using (
  public.is_climbing_beta_member() and (
    created_by=(select auth.uid()) or (
      climb_community_routes.visibility='community' and exists (
        select 1 from public.climb_community_sectors s
        join public.climb_community_areas a on a.id=s.area_id
        where s.id=sector_id and s.visibility='community' and a.visibility='community'
      )
    )
  )
);
create policy "members add routes to visible sectors"
on public.climb_community_routes for insert to authenticated
with check (
  created_by=(select auth.uid()) and public.is_climbing_beta_member() and exists (
    select 1 from public.climb_community_sectors s
    join public.climb_community_areas a on a.id=s.area_id
    where s.id=sector_id
      and (s.created_by=(select auth.uid()) or s.visibility='community')
      and (a.created_by=(select auth.uid()) or a.visibility='community')
      and (
        climb_community_routes.visibility='private' or (s.visibility='community' and a.visibility='community')
      )
  )
);
create policy "authors update own routes"
on public.climb_community_routes for update to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member())
with check (
  created_by=(select auth.uid()) and public.is_climbing_beta_member() and exists (
    select 1 from public.climb_community_sectors s
    join public.climb_community_areas a on a.id=s.area_id
    where s.id=sector_id
      and (s.created_by=(select auth.uid()) or s.visibility='community')
      and (a.created_by=(select auth.uid()) or a.visibility='community')
      and (climb_community_routes.visibility='private' or (s.visibility='community' and a.visibility='community'))
  )
);
create policy "authors delete own routes"
on public.climb_community_routes for delete to authenticated
using (created_by=(select auth.uid()) and public.is_climbing_beta_member());

create policy "members read own or community route logs"
on public.climb_community_route_logs for select to authenticated
using (
  public.is_climbing_beta_member() and (
    user_id=(select auth.uid()) or (
      climb_community_route_logs.visibility='community' and (
        (openbeta_route_uuid is not null and exists (
          select 1 from public.climb_guide_routes r where r.source_uuid=openbeta_route_uuid
        )) or
        (community_route_id is not null and exists (
          select 1 from public.climb_community_routes r
          join public.climb_community_sectors s on s.id=r.sector_id
          join public.climb_community_areas a on a.id=s.area_id
          where r.id=community_route_id and r.visibility='community'
            and s.visibility='community' and a.visibility='community'
        ))
      )
    )
  )
);
create policy "members add own route log entries"
on public.climb_community_route_logs for insert to authenticated
with check (
  user_id=(select auth.uid()) and public.is_climbing_beta_member() and (
    (openbeta_route_uuid is not null and exists (
      select 1 from public.climb_guide_routes r where r.source_uuid=openbeta_route_uuid
    )) or
    (community_route_id is not null and exists (
      select 1 from public.climb_community_routes r
      where r.id=community_route_id and (r.created_by=(select auth.uid()) or r.visibility='community')
    ))
  ) and (
    climb_community_route_logs.visibility='private' or (
      (openbeta_route_uuid is not null and exists (
        select 1 from public.climb_guide_routes r where r.source_uuid=openbeta_route_uuid
      )) or
      (community_route_id is not null and exists (
        select 1 from public.climb_community_routes r
        join public.climb_community_sectors s on s.id=r.sector_id
        join public.climb_community_areas a on a.id=s.area_id
        where r.id=community_route_id and r.visibility='community'
          and s.visibility='community' and a.visibility='community'
      ))
    )
  )
);
create policy "owners update their route log entries"
on public.climb_community_route_logs for update to authenticated
using (user_id=(select auth.uid()) and public.is_climbing_beta_member())
with check (
  user_id=(select auth.uid()) and public.is_climbing_beta_member() and (
    (openbeta_route_uuid is not null and exists (
      select 1 from public.climb_guide_routes r where r.source_uuid=openbeta_route_uuid
    )) or
    (community_route_id is not null and exists (
      select 1 from public.climb_community_routes r
      where r.id=community_route_id and (r.created_by=(select auth.uid()) or r.visibility='community')
    ))
  ) and (
    climb_community_route_logs.visibility='private' or
    (openbeta_route_uuid is not null and exists (
      select 1 from public.climb_guide_routes r where r.source_uuid=openbeta_route_uuid
    )) or
    (community_route_id is not null and exists (
      select 1 from public.climb_community_routes r
      join public.climb_community_sectors s on s.id=r.sector_id
      join public.climb_community_areas a on a.id=s.area_id
      where r.id=community_route_id and r.visibility='community'
        and s.visibility='community' and a.visibility='community'
    ))
  )
);
create policy "owners delete their route log entries"
on public.climb_community_route_logs for delete to authenticated
using (user_id=(select auth.uid()) and public.is_climbing_beta_member());

comment on table public.climb_community_areas is 'Member-contributed climbing areas. Community visibility is restricted to authenticated climbing beta members.';
comment on table public.climb_community_sectors is 'Member-contributed sectors nested under community areas. Optional coordinates.';
comment on table public.climb_community_routes is 'Member route records with optional grade, length, bolt count, anchor type, condition and notes.';
comment on table public.climb_community_route_logs is 'Personal ascent history for OpenBeta or member routes. Private by default; optional beta-community sharing.';


-- If a parent is made private, all descendants and their ascent records are made private
-- in the same transaction. A visibility change must never leave a child accidentally exposed
-- through the UI or create a misleading shared logbook entry.
create or replace function public.private_climbing_guide_descendants()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if old.visibility='community' and new.visibility='private' then
    if tg_table_name='climb_community_areas' then
      update public.climb_community_sectors set visibility='private',updated_at=now() where area_id=new.id and visibility='community';
      update public.climb_community_routes r set visibility='private',updated_at=now()
        from public.climb_community_sectors s
        where r.sector_id=s.id and s.area_id=new.id and r.visibility='community';
      update public.climb_community_route_logs l set visibility='private',updated_at=now()
        where l.visibility='community' and l.community_route_id in (
          select r.id from public.climb_community_routes r
          join public.climb_community_sectors s on s.id=r.sector_id where s.area_id=new.id
        );
    elsif tg_table_name='climb_community_sectors' then
      update public.climb_community_routes set visibility='private',updated_at=now()
        where sector_id=new.id and visibility='community';
      update public.climb_community_route_logs set visibility='private',updated_at=now()
        where visibility='community' and community_route_id in (
          select id from public.climb_community_routes where sector_id=new.id
        );
    elsif tg_table_name='climb_community_routes' then
      update public.climb_community_route_logs set visibility='private',updated_at=now()
        where community_route_id=new.id and visibility='community';
    end if;
  end if;
  return new;
end;
$fn$;
revoke all on function public.private_climbing_guide_descendants() from public,anon,authenticated;

create trigger climb_community_area_private_descendants
after update of visibility on public.climb_community_areas
for each row execute function public.private_climbing_guide_descendants();
create trigger climb_community_sector_private_descendants
after update of visibility on public.climb_community_sectors
for each row execute function public.private_climbing_guide_descendants();
create trigger climb_community_route_private_logs
after update of visibility on public.climb_community_routes
for each row execute function public.private_climbing_guide_descendants();
