-- Optional georeference for individual sectors, separate from the main crag
-- and from the parking coordinates stored on the parent site.
alter table public.climb_map_sectors
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='climb_map_sectors_lat_check') then
    alter table public.climb_map_sectors add constraint climb_map_sectors_lat_check
      check (latitude is null or latitude between -90 and 90);
  end if;
  if not exists (select 1 from pg_constraint where conname='climb_map_sectors_lon_check') then
    alter table public.climb_map_sectors add constraint climb_map_sectors_lon_check
      check (longitude is null or longitude between -180 and 180);
  end if;
end $$;

create index if not exists climb_map_sectors_coordinates_idx
  on public.climb_map_sectors(latitude,longitude)
  where latitude is not null and longitude is not null;
