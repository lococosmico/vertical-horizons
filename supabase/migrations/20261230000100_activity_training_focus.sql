-- Add a primary training focus to climbing and climbing-training sessions.
-- Existing activity records remain valid and unclassified until users edit them.
alter table public.activities
  add column if not exists training_focus text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.activities'::regclass
      and conname = 'activities_training_focus_check'
  ) then
    alter table public.activities
      add constraint activities_training_focus_check
      check (training_focus is null or training_focus in (
        'max_strength',
        'strength_endurance',
        'endurance',
        'continuity'
      ));
  end if;
end;
$$;

-- Preserve the existing SECURITY INVOKER save path and all owner/RLS checks.
create or replace function public.save_activity(
  p_activity_id uuid,
  p_activity jsonb,
  p_goal_ids uuid[],
  p_exercises jsonb
)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  saved_id uuid;
  exercise jsonb;
  sort_index integer := 0;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_activity) <> 'object' or jsonb_typeof(coalesce(p_exercises,'[]'::jsonb)) <> 'array' then
    raise exception 'Invalid activity payload';
  end if;

  if p_activity_id is null or not exists(select 1 from public.activities where id=p_activity_id and user_id=(select auth.uid())) then
    insert into public.activities(
      id,user_id,title,activity_type,activity_date,location,duration_minutes,
      intensity,perceived_effort,training_focus,description,personal_notes,status
    )
    values(
      coalesce(p_activity_id,extensions.gen_random_uuid()),(select auth.uid()),
      p_activity->>'title',p_activity->>'activity_type',(p_activity->>'activity_date')::timestamptz,
      nullif(p_activity->>'location',''),nullif(p_activity->>'duration_minutes','')::integer,
      nullif(p_activity->>'intensity','')::smallint,nullif(p_activity->>'perceived_effort','')::smallint,
      nullif(p_activity->>'training_focus',''),nullif(p_activity->>'description',''),
      nullif(p_activity->>'personal_notes',''),p_activity->>'status'
    ) returning id into saved_id;
  else
    update public.activities set
      title=p_activity->>'title',
      activity_type=p_activity->>'activity_type',
      activity_date=(p_activity->>'activity_date')::timestamptz,
      location=nullif(p_activity->>'location',''),
      duration_minutes=nullif(p_activity->>'duration_minutes','')::integer,
      intensity=nullif(p_activity->>'intensity','')::smallint,
      perceived_effort=nullif(p_activity->>'perceived_effort','')::smallint,
      training_focus=nullif(p_activity->>'training_focus',''),
      description=nullif(p_activity->>'description',''),
      personal_notes=nullif(p_activity->>'personal_notes',''),
      status=p_activity->>'status'
    where id=p_activity_id and user_id=(select auth.uid()) returning id into saved_id;
    if saved_id is null then raise exception 'Activity not found'; end if;
    delete from public.activity_goals where activity_id=saved_id;
    delete from public.training_exercises where activity_id=saved_id;
  end if;

  if coalesce(array_length(p_goal_ids,1),0)>0 then
    insert into public.activity_goals(activity_id,goal_id,user_id)
    select saved_id,goal_id,(select auth.uid()) from unnest(p_goal_ids) as selected_goals(goal_id);
  end if;

  for exercise in select value from jsonb_array_elements(coalesce(p_exercises,'[]'::jsonb)) loop
    insert into public.training_exercises(
      activity_id,user_id,exercise_name,category,sort_order,sets,repetitions,
      load_kg,duration_seconds,rest_seconds,intensity,notes
    )
    values(
      saved_id,(select auth.uid()),exercise->>'exercise_name',exercise->>'category',sort_index,
      nullif(exercise->>'sets','')::smallint,nullif(exercise->>'repetitions','')::smallint,
      nullif(exercise->>'load_kg','')::numeric,nullif(exercise->>'duration_seconds','')::integer,
      nullif(exercise->>'rest_seconds','')::integer,nullif(exercise->>'intensity','')::smallint,
      nullif(exercise->>'notes','')
    );
    sort_index:=sort_index+1;
  end loop;
  return saved_id;
end;
$$;

revoke all on function public.save_activity(uuid,jsonb,uuid[],jsonb) from public,anon;
grant execute on function public.save_activity(uuid,jsonb,uuid[],jsonb) to authenticated;
