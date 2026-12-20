-- Link My Progress ascents to the shared climbing map without exposing historical notes.
-- Existing ascents are explicitly kept private; new entries default to community visibility.

alter table public.ascents
  add column if not exists map_route_id uuid references public.climb_map_routes(id) on delete set null,
  add column if not exists visibility text,
  add column if not exists public_comment text;

update public.ascents
set visibility = 'private'
where visibility is null;

alter table public.ascents
  alter column visibility set default 'community',
  alter column visibility set not null;

alter table public.ascents
  add constraint ascents_visibility_check
  check (visibility in ('private','community'));

create index if not exists ascents_map_route_id_idx
  on public.ascents(map_route_id)
  where map_route_id is not null;

create index if not exists ascents_community_route_date_idx
  on public.ascents(map_route_id, climbed_on desc)
  where visibility = 'community' and map_route_id is not null;

comment on column public.ascents.map_route_id is
  'Optional link to the canonical community route in climb_map_routes.';
comment on column public.ascents.visibility is
  'private keeps this ascent in the owner logbook; community makes safe ascent fields visible to climbing beta members.';
comment on column public.ascents.public_comment is
  'Optional comment explicitly shared with the climbing community. Never reuse the private comments field.';

drop policy if exists "beta members read community ascents" on public.ascents;
create policy "beta members read community ascents"
  on public.ascents for select to authenticated
  using (
    visibility = 'community'
    and public.is_climbing_beta_member()
    and public.has_current_legal_acceptance(user_id)
  );

-- New map comments are public by default, while each member may still choose private.
-- Existing comments retain their stored visibility.
alter table public.climb_map_comments
  alter column visibility set default 'community';

comment on column public.climb_map_comments.visibility is
  'New comments are community-visible by default; select private to keep a personal note.';
