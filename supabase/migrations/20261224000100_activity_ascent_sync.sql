-- Save activity details and its linked climbing-logbook entries atomically.
-- Removed route rows are unlinked from the activity, never deleted from the personal logbook.

create or replace function public.save_activity_with_ascents(
  p_activity_id uuid,
  p_activity jsonb,
  p_goal_ids uuid[],
  p_exercises jsonb,
  p_ascents jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
  route jsonb;
  route_id uuid;
  route_ids uuid[] := array[]::uuid[];
  route_name_value text;
  climbed_on_value date;
  discipline_value text;
  status_value text;
  style_value text;
  attempts_value integer;
  grade_value text;
  sector_value text;
  crag_value text;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  if jsonb_typeof(coalesce(p_ascents, '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid ascent list';
  end if;
  if coalesce(p_activity->>'status','') = 'planned'
    and jsonb_array_length(coalesce(p_ascents, '[]'::jsonb)) > 0 then
    raise exception 'A planned activity cannot contain completed logbook entries';
  end if;

  -- Reuse the established activity, objective and exercise transaction.
  saved_id := public.save_activity(p_activity_id, p_activity, p_goal_ids, p_exercises);

  for route in
    select value from jsonb_array_elements(coalesce(p_ascents, '[]'::jsonb))
  loop
    if jsonb_typeof(route) <> 'object' then
      raise exception 'Invalid ascent entry';
    end if;

    route_name_value := btrim(coalesce(route->>'route_name', ''));
    climbed_on_value := nullif(route->>'climbed_on', '')::date;
    discipline_value := coalesce(nullif(route->>'discipline', ''), 'sport');
    status_value := coalesce(nullif(route->>'status', ''), 'completed');
    style_value := nullif(route->>'style', '');
    attempts_value := coalesce(nullif(route->>'attempt_count', '')::integer, 1);
    grade_value := nullif(btrim(coalesce(route->>'grade', '')), '');
    sector_value := nullif(btrim(coalesce(route->>'sector', '')), '');
    crag_value := nullif(btrim(coalesce(route->>'crag', '')), '');

    if char_length(route_name_value) < 1 or char_length(route_name_value) > 200 then
      raise exception 'Route name must contain between 1 and 200 characters';
    end if;
    if climbed_on_value is null then
      raise exception 'A climbing date is required for every route';
    end if;
    if discipline_value not in ('sport','boulder','trad','multipitch','indoor','other') then
      raise exception 'Invalid climbing discipline';
    end if;
    if status_value not in ('project','attempted','completed','repeated') then
      raise exception 'Invalid ascent result';
    end if;
    if style_value is not null and style_value not in ('onsight','flash','redpoint','top_rope','lead','boulder','other') then
      raise exception 'Invalid climbing style';
    end if;
    if attempts_value < 1 or attempts_value > 999 then
      raise exception 'Attempt count must be between 1 and 999';
    end if;
    if grade_value is not null and char_length(grade_value) > 40 then
      raise exception 'Grade is too long';
    end if;
    if sector_value is not null and char_length(sector_value) > 160 then
      raise exception 'Sector is too long';
    end if;
    if crag_value is not null and char_length(crag_value) > 200 then
      raise exception 'Location is too long for the climbing logbook';
    end if;

    route_id := nullif(route->>'id', '')::uuid;
    if route_id is not null then
      if route_id = any(route_ids) then
        raise exception 'The same route cannot be added twice to one activity';
      end if;

      update public.ascents
      set activity_id = saved_id,
          climbed_on = climbed_on_value,
          route_name = route_name_value,
          crag = coalesce(crag_value, crag),
          sector = sector_value,
          discipline = discipline_value,
          grade = grade_value,
          attempt_count = attempts_value,
          status = status_value,
          style = style_value
      where id = route_id
        and user_id = (select auth.uid())
        and activity_id = saved_id;

      if not found then
        raise exception 'A linked logbook entry could not be found for this activity';
      end if;
    else
      insert into public.ascents(
        user_id, activity_id, climbed_on, route_name, crag, sector,
        discipline, grade, attempt_count, status, style, visibility
      )
      values(
        (select auth.uid()), saved_id, climbed_on_value, route_name_value,
        crag_value, sector_value, discipline_value, grade_value,
        attempts_value, status_value, style_value, 'private'
      )
      returning id into route_id;
    end if;

    route_ids := array_append(route_ids, route_id);
  end loop;

  -- Keep removed entries in the logbook, but detach them from this activity.
  update public.ascents
  set activity_id = null
  where user_id = (select auth.uid())
    and activity_id = saved_id
    and not (id = any(route_ids));

  return saved_id;
end;
$$;

revoke all on function public.save_activity_with_ascents(uuid,jsonb,uuid[],jsonb,jsonb) from public, anon;
grant execute on function public.save_activity_with_ascents(uuid,jsonb,uuid[],jsonb,jsonb) to authenticated;
