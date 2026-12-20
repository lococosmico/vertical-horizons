-- Unify general objectives and concrete climbing projects in one account-owned model.
-- Existing projects are migrated to goals; ascent links are preserved through goal_id.
begin;

alter table public.goals
  add column if not exists location text check (char_length(location) <= 240),
  add column if not exists sector text check (char_length(sector) <= 160),
  add column if not exists grade text check (char_length(grade) <= 40),
  add column if not exists discipline text check (discipline in ('sport','boulder','trad','multipitch','indoor','other')),
  add column if not exists started_on date,
  add column if not exists parent_goal_id uuid references public.goals(id) on delete set null;

-- Legacy projects allow up to 8,000 characters in notes. Preserve all of it.
alter table public.goals drop constraint if exists goals_description_check;
alter table public.goals add constraint goals_description_check
  check (description is null or char_length(description) <= 8000);

create index if not exists goals_user_status_idx on public.goals(user_id,status);
create index if not exists goals_parent_goal_idx on public.goals(parent_goal_id) where parent_goal_id is not null;

alter table public.ascents
  add column if not exists goal_id uuid references public.goals(id) on delete set null;
create index if not exists ascents_user_goal_date_idx on public.ascents(user_id,goal_id,climbed_on desc)
  where goal_id is not null;

create temporary table unified_project_goal_map (
  project_id uuid primary key,
  goal_id uuid not null
) on commit drop;

do $$
declare
  p record;
  new_goal_id uuid;
  new_category text;
  new_status text;
begin
  for p in select * from public.projects order by created_at,id loop
    new_category := case
      when p.discipline = 'multipitch' then 'multipitch'
      when p.discipline in ('sport','boulder','trad') then 'climbing'
      else 'other'
    end;
    new_status := case p.status
      when 'active' then 'in_progress'
      when 'completed' then 'achieved'
      when 'paused' then 'paused'
      when 'abandoned' then 'abandoned'
      else 'not_started'
    end;

    insert into public.goals(
      user_id,title,description,category,target_date,status,
      progress_note,personal_notes,location,sector,grade,discipline,
      started_on,parent_goal_id,created_at,updated_at
    ) values (
      p.user_id,p.name,p.notes,new_category,null,new_status,
      null,null,p.location,p.sector,p.grade,p.discipline,
      p.started_on,p.goal_id,p.created_at,p.updated_at
    ) returning id into new_goal_id;

    insert into unified_project_goal_map(project_id,goal_id)
    values (p.id,new_goal_id);
  end loop;
end $$;

update public.ascents a
set goal_id=m.goal_id
from unified_project_goal_map m
where a.project_id=m.project_id
  and a.goal_id is null;

drop trigger if exists projects_validate_goal on public.projects;
drop trigger if exists projects_updated_at on public.projects;

drop function if exists public.validate_project_goal();

drop trigger if exists ascents_validate_links on public.ascents;
create or replace function public.validate_ascent_links()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.activity_id is not null and not exists (
    select 1 from public.activities a
    where a.id=new.activity_id and a.user_id=new.user_id
  ) then
    raise exception 'Activity must belong to the same user';
  end if;

  if new.goal_id is not null and not exists (
    select 1 from public.goals g
    where g.id=new.goal_id and g.user_id=new.user_id
  ) then
    raise exception 'Objective must belong to the same user';
  end if;
  return new;
end;
$$;
create trigger ascents_validate_links
before insert or update on public.ascents
for each row execute function public.validate_ascent_links();

create or replace function public.validate_goal_parent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.parent_goal_id is null then
    return new;
  end if;

  if new.parent_goal_id = new.id then
    raise exception 'An objective cannot be its own parent';
  end if;

  if not exists (
    select 1 from public.goals parent
    where parent.id=new.parent_goal_id and parent.user_id=new.user_id
  ) then
    raise exception 'Parent objective must belong to the same user';
  end if;

  if exists (
    with recursive ancestors(id,parent_goal_id) as (
      select g.id,g.parent_goal_id
      from public.goals g
      where g.id=new.parent_goal_id and g.user_id=new.user_id
      union
      select g.id,g.parent_goal_id
      from public.goals g
      join ancestors a on g.id=a.parent_goal_id
      where g.user_id=new.user_id
    )
    select 1 from ancestors where id=new.id
  ) then
    raise exception 'Objective hierarchy cannot contain a cycle';
  end if;

  return new;
end;
$$;
drop trigger if exists goals_validate_parent on public.goals;
create trigger goals_validate_parent
before insert or update of parent_goal_id,user_id on public.goals
for each row execute function public.validate_goal_parent();

revoke all on function public.validate_goal_parent() from public,anon,authenticated;
revoke all on function public.validate_ascent_links() from public,anon,authenticated;

-- Retain the legacy return shape for any cached client while counting all
-- concrete, grade/location-bearing climbing objectives from the unified table.
create or replace function public.my_progress_summary()
returns table(
  activity_count bigint,
  activities_this_month bigint,
  completed_minutes bigint,
  climbing_sessions bigint,
  ascent_records bigint,
  active_goals bigint,
  active_projects bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with month_bounds as (
    select
      (date_trunc('month',now() at time zone 'Europe/Zurich') at time zone 'Europe/Zurich') as month_start,
      ((date_trunc('month',now() at time zone 'Europe/Zurich') + interval '1 month') at time zone 'Europe/Zurich') as next_month
  )
  select
    (select count(*) from public.activities a where a.user_id=(select auth.uid())),
    (select count(*) from public.activities a cross join month_bounds b
      where a.user_id=(select auth.uid()) and a.activity_date>=b.month_start
      and a.activity_date<b.next_month and a.status='completed'),
    (select coalesce(sum(a.duration_minutes),0) from public.activities a
      where a.user_id=(select auth.uid()) and a.status='completed'),
    (select count(*) from public.activities a where a.user_id=(select auth.uid())
      and a.activity_type in ('sport_climbing','bouldering','indoor_climbing','outdoor_climbing','multipitch','climbing_training')),
    (select count(*) from public.ascents a where a.user_id=(select auth.uid())),
    (select count(*) from public.goals g where g.user_id=(select auth.uid())
      and g.status in ('not_started','in_progress')),
    (select count(*) from public.goals g where g.user_id=(select auth.uid())
      and g.status in ('not_started','in_progress')
      and g.category='climbing' and g.grade is not null);
$$;
revoke all on function public.my_progress_summary() from public,anon;
grant execute on function public.my_progress_summary() to authenticated;

alter table public.ascents drop constraint if exists ascents_project_id_fkey;
alter table public.ascents drop column if exists project_id;
drop table public.projects;



commit;
