-- Member-submitted map corrections are proposals, never direct edits.
create table if not exists public.climb_map_edit_proposals (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('site','sector','route')),
  target_id uuid not null,
  target_updated_at timestamptz not null,
  proposed_changes jsonb not null
    check (jsonb_typeof(proposed_changes) = 'object' and proposed_changes <> '{}'::jsonb),
  proposal_note text check (proposal_note is null or length(proposal_note) <= 1200),
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);

create index if not exists climb_map_edit_proposals_status_created_idx
  on public.climb_map_edit_proposals(status, created_at desc);
create index if not exists climb_map_edit_proposals_target_idx
  on public.climb_map_edit_proposals(target_type, target_id, created_at desc);

alter table public.climb_map_edit_proposals enable row level security;
revoke all on public.climb_map_edit_proposals from anon, public;
grant select, insert on public.climb_map_edit_proposals to authenticated;

drop policy if exists "beta members read own or admin map proposals" on public.climb_map_edit_proposals;
create policy "beta members read own or admin map proposals"
  on public.climb_map_edit_proposals for select to authenticated
  using (
    public.is_climbing_beta_member()
    and (created_by = (select auth.uid()) or public.is_climbing_beta_admin())
  );

drop policy if exists "beta members submit own map proposals" on public.climb_map_edit_proposals;
create policy "beta members submit own map proposals"
  on public.climb_map_edit_proposals for insert to authenticated
  with check (
    public.is_climbing_beta_member()
    and created_by = (select auth.uid())
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );

-- Only an administrator can decide whether a proposal changes canonical data.
create or replace function public.review_climb_map_edit_proposal(
  p_proposal_id uuid,
  p_action text,
  p_review_note text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_proposal public.climb_map_edit_proposals%rowtype;
  v_site public.climb_map_sites%rowtype;
  v_sector public.climb_map_sectors%rowtype;
  v_route public.climb_map_routes%rowtype;
begin
  if (select auth.uid()) is null or not coalesce(public.is_climbing_beta_admin(), false) then
    raise exception 'Administrator access required';
  end if;
  if p_action is null or p_action not in ('approve','reject') then
    raise exception 'Invalid proposal action';
  end if;

  select * into v_proposal
  from public.climb_map_edit_proposals
  where id = p_proposal_id and status = 'pending'
  for update;
  if not found then
    raise exception 'Pending proposal not found';
  end if;

  if p_action = 'reject' then
    update public.climb_map_edit_proposals
    set status = 'rejected', reviewed_by = (select auth.uid()),
        reviewed_at = now(), review_note = nullif(p_review_note,'')
    where id = v_proposal.id;
    return true;
  end if;

  if v_proposal.target_type = 'site' then
    if exists (
      select 1 from jsonb_object_keys(v_proposal.proposed_changes) as keys(key)
      where key not in (
        'site_name','region','canton','country','municipality','latitude','longitude',
        'parking_latitude','parking_longitude','parking_description','access_description',
        'access_restrictions','recommendations','approach_minutes','altitude_m','rock_type','topo_url'
      )
    ) then raise exception 'Proposal contains an unsupported site field'; end if;

    select * into v_site from public.climb_map_sites
    where id = v_proposal.target_id for update;
    if not found then raise exception 'Target site no longer exists'; end if;
    if v_site.updated_at is distinct from v_proposal.target_updated_at then
      raise exception 'This site changed after the proposal was submitted. Review the current record before approving.';
    end if;
    v_site := pg_catalog.jsonb_populate_record(v_site, v_proposal.proposed_changes);
    update public.climb_map_sites set
      site_name=v_site.site_name, region=v_site.region, canton=v_site.canton,
      country=v_site.country, municipality=v_site.municipality, latitude=v_site.latitude,
      longitude=v_site.longitude, parking_latitude=v_site.parking_latitude,
      parking_longitude=v_site.parking_longitude, parking_description=v_site.parking_description,
      access_description=v_site.access_description, access_restrictions=v_site.access_restrictions,
      recommendations=v_site.recommendations, approach_minutes=v_site.approach_minutes,
      altitude_m=v_site.altitude_m, rock_type=v_site.rock_type, topo_url=v_site.topo_url,
      updated_at=now()
    where id=v_site.id and updated_at=v_proposal.target_updated_at;
  elsif v_proposal.target_type = 'sector' then
    if exists (
      select 1 from jsonb_object_keys(v_proposal.proposed_changes) as keys(key)
      where key not in (
        'sector_name','description','latitude','longitude','orientation','sun_hours_summer',
        'sun_hours_winter','approach_minutes','altitude_m','rock_type','access_notes',
        'access_restrictions','recommendations'
      )
    ) then raise exception 'Proposal contains an unsupported sector field'; end if;

    select * into v_sector from public.climb_map_sectors
    where id = v_proposal.target_id for update;
    if not found then raise exception 'Target sector no longer exists'; end if;
    if v_sector.updated_at is distinct from v_proposal.target_updated_at then
      raise exception 'This sector changed after the proposal was submitted. Review the current record before approving.';
    end if;
    v_sector := pg_catalog.jsonb_populate_record(v_sector, v_proposal.proposed_changes);
    update public.climb_map_sectors set
      sector_name=v_sector.sector_name, description=v_sector.description,
      latitude=v_sector.latitude, longitude=v_sector.longitude, orientation=v_sector.orientation,
      sun_hours_summer=v_sector.sun_hours_summer, sun_hours_winter=v_sector.sun_hours_winter,
      approach_minutes=v_sector.approach_minutes, altitude_m=v_sector.altitude_m,
      rock_type=v_sector.rock_type, access_notes=v_sector.access_notes,
      access_restrictions=v_sector.access_restrictions, recommendations=v_sector.recommendations,
      updated_at=now()
    where id=v_sector.id and updated_at=v_proposal.target_updated_at;
  elsif v_proposal.target_type = 'route' then
    if exists (
      select 1 from jsonb_object_keys(v_proposal.proposed_changes) as keys(key)
      where key not in (
        'route_name','grade','discipline','length_m','pitches','bolts_count','anchor_type',
        'equipped_by','opened_year','rebolted_year','rebolted_by','rebolting_notes',
        'route_notes','source_url'
      )
    ) then raise exception 'Proposal contains an unsupported route field'; end if;

    select * into v_route from public.climb_map_routes
    where id = v_proposal.target_id for update;
    if not found then raise exception 'Target route no longer exists'; end if;
    if v_route.updated_at is distinct from v_proposal.target_updated_at then
      raise exception 'This route changed after the proposal was submitted. Review the current record before approving.';
    end if;
    v_route := pg_catalog.jsonb_populate_record(v_route, v_proposal.proposed_changes);
    update public.climb_map_routes set
      route_name=v_route.route_name, grade=v_route.grade, discipline=v_route.discipline,
      length_m=v_route.length_m, pitches=v_route.pitches, bolts_count=v_route.bolts_count,
      anchor_type=v_route.anchor_type, equipped_by=v_route.equipped_by,
      opened_year=v_route.opened_year, rebolted_year=v_route.rebolted_year,
      rebolted_by=v_route.rebolted_by, rebolting_notes=v_route.rebolting_notes,
      route_notes=v_route.route_notes, source_url=v_route.source_url, updated_at=now()
    where id=v_route.id and updated_at=v_proposal.target_updated_at;
  else
    raise exception 'Unsupported map record type';
  end if;

  update public.climb_map_edit_proposals
  set status='accepted', reviewed_by=(select auth.uid()),
      reviewed_at=now(), review_note=nullif(p_review_note,'')
  where id=v_proposal.id;
  return true;
end;
$$;

revoke all on function public.review_climb_map_edit_proposal(uuid,text,text) from public, anon;
grant execute on function public.review_climb_map_edit_proposal(uuid,text,text) to authenticated;
