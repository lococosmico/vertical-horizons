-- Reuse the known crag centre as an explicitly approximate sector point when no sector GPS exists.
-- Never invent coordinates for a completely unknown crag.
create or replace function public.import_climbing_logbook(
  p_entries jsonb,
  p_source text default 'text'
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  entry jsonb;
  uid uuid := (select auth.uid());
  route_name_value text;
  climbed_on_value date;
  crag_value text;
  sector_value text;
  region_value text;
  map_region_value text;
  country_value text;
  grade_value text;
  discipline_value text;
  status_value text;
  style_value text;
  attempts_value integer;
  site_id uuid;
  sector_id uuid;
  map_route_id_value uuid;
  existing_id uuid;
  created_sites integer := 0;
  created_sectors integer := 0;
  created_routes integer := 0;
  inserted_ascents integer := 0;
  skipped_duplicates integer := 0;
  row_number integer := 0;
  inserted_id uuid;
  source_label text;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if not public.is_climbing_beta_member() then raise exception 'Invited app access required'; end if;
  if jsonb_typeof(coalesce(p_entries,'null'::jsonb)) <> 'array' then
    raise exception 'Import entries must be a JSON array';
  end if;
  if jsonb_array_length(p_entries) < 1 or jsonb_array_length(p_entries) > 1000 then
    raise exception 'An import must contain between 1 and 1000 rows';
  end if;

  -- Only store a known source label in the community-facing map note.
  source_label := case when p_source in ('PDF','Excel','CSV','TSV','TXT','texte collé') then p_source else 'fichier ou texte' end;

  -- Serialise imports for the same account to minimise duplicate races.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text, 0));

  for entry in select value from jsonb_array_elements(p_entries)
  loop
    row_number := row_number + 1;
    if jsonb_typeof(entry) <> 'object' then
      raise exception 'Invalid import row %', row_number;
    end if;

    route_name_value := nullif(btrim(coalesce(entry->>'route_name','')),'');
    climbed_on_value := nullif(entry->>'climbed_on','')::date;
    crag_value := nullif(left(btrim(coalesce(entry->>'crag','')),200),'');
    sector_value := nullif(left(btrim(coalesce(entry->>'sector','')),160),'');
    region_value := nullif(left(btrim(coalesce(entry->>'region','')),160),'');
    map_region_value := coalesce(region_value,'À vérifier');
    country_value := nullif(left(btrim(coalesce(entry->>'country','')),100),'');
    if country_value is null then
      country_value := case
        when region_value ilike '%· CH' or region_value ilike '%, CH' then 'Suisse'
        when region_value ilike '%· ES' or region_value ilike '%, ES' then 'Espagne'
        when region_value ilike '%· FR' or region_value ilike '%, FR' then 'France'
        when region_value ilike '%· IT' or region_value ilike '%, IT' then 'Italie'
        when region_value ilike '%· PT' or region_value ilike '%, PT' then 'Portugal'
        else 'À vérifier'
      end;
    end if;
    grade_value := nullif(left(btrim(coalesce(entry->>'grade','')),40),'');
    discipline_value := coalesce(nullif(entry->>'discipline',''),'sport');
    status_value := coalesce(nullif(entry->>'status',''),'completed');
    style_value := nullif(entry->>'style','');
    attempts_value := coalesce(nullif(entry->>'attempt_count','')::integer,1);

    if route_name_value is null or char_length(route_name_value)>200 then
      raise exception 'Route name is missing or too long on row %', row_number;
    end if;
    if climbed_on_value is null then
      raise exception 'A valid climbing date is required on row %', row_number;
    end if;
    if discipline_value not in ('sport','boulder','trad','multipitch','indoor','other') then
      raise exception 'Invalid discipline on row %', row_number;
    end if;
    if status_value not in ('project','attempted','completed','repeated') then
      raise exception 'Invalid result on row %', row_number;
    end if;
    if style_value is not null and style_value not in ('onsight','flash','redpoint','top_rope','lead','boulder','other') then
      raise exception 'Invalid ascent style on row %', row_number;
    end if;
    if attempts_value < 1 or attempts_value > 999 then
      raise exception 'Invalid attempt count on row %', row_number;
    end if;

    select a.id into existing_id
    from public.ascents a
    where a.user_id=uid
      and a.climbed_on=climbed_on_value
      and lower(a.route_name)=lower(route_name_value)
      and lower(coalesce(a.crag,''))=lower(coalesce(crag_value,''))
      and lower(coalesce(a.sector,''))=lower(coalesce(sector_value,''))
      and a.discipline=discipline_value
    order by a.created_at
    limit 1;

    if existing_id is not null then
      skipped_duplicates := skipped_duplicates + 1;
      existing_id := null;
      continue;
    end if;

    site_id := null;
    sector_id := null;
    map_route_id_value := null;

    if crag_value is not null then
      select s.id into site_id
      from public.climb_map_sites s
      where lower(s.site_name)=lower(crag_value)
        and lower(coalesce(s.region,''))=lower(map_region_value)
      limit 1;

      if site_id is null and region_value is null then
        if (select count(*) from public.climb_map_sites s where lower(s.site_name)=lower(crag_value))=1 then
          select s.id into site_id from public.climb_map_sites s where lower(s.site_name)=lower(crag_value) limit 1;
        end if;
      end if;

      if site_id is null then
        insert into public.climb_map_sites(site_name,region,country,verification_status)
        values(crag_value,map_region_value,country_value,'needs_review')
        on conflict (site_name,region) do nothing
        returning id into site_id;
        if site_id is not null then
          created_sites := created_sites + 1;
        else
          select s.id into site_id from public.climb_map_sites s
          where lower(s.site_name)=lower(crag_value) and lower(coalesce(s.region,''))=lower(map_region_value)
          limit 1;
        end if;
      end if;
    end if;

    if site_id is not null and sector_value is not null then
      select sec.id into sector_id from public.climb_map_sectors sec
      where sec.site_id=site_id and lower(sec.sector_name)=lower(sector_value)
      limit 1;
      if sector_id is null then
        insert into public.climb_map_sectors(site_id,sector_name,latitude,longitude,description,verification_status)
        select site_id,sector_value,s.latitude,s.longitude,
          case when s.latitude is not null and s.longitude is not null
            then 'Secteur identifié dans un carnet importé. Coordonnées approximatives reprises du point de la falaise ; à vérifier.'
            else 'Secteur identifié dans un carnet importé. GPS à localiser ; accès et informations à vérifier.'
          end,
          'needs_review'
        from public.climb_map_sites s where s.id=site_id
        on conflict (site_id,sector_name) do nothing
        returning id into sector_id;
        if sector_id is not null then
          created_sectors := created_sectors + 1;
        else
          select sec.id into sector_id from public.climb_map_sectors sec
          where sec.site_id=site_id and lower(sec.sector_name)=lower(sector_value)
          limit 1;
        end if;
      end if;
      if sector_id is not null then
        update public.climb_map_sectors sec
        set latitude=s.latitude,
            longitude=s.longitude,
            description=concat_ws(' ',nullif(sec.description,''),'Coordonnées approximatives héritées du point de la falaise ; à vérifier.'),
            verification_status='needs_review',
            updated_at=now()
        from public.climb_map_sites s
        where sec.id=sector_id and s.id=site_id
          and (sec.latitude is null or sec.longitude is null)
          and s.latitude is not null and s.longitude is not null;
      end if;
    end if;

    if sector_id is not null then
      select r.id into map_route_id_value from public.climb_map_routes r
      where r.sector_id=sector_id and lower(r.route_name)=lower(route_name_value)
      limit 1;
      if map_route_id_value is null then
        insert into public.climb_map_routes(sector_id,route_name,grade,grade_system,discipline,route_notes,verification_status)
        values(
          sector_id,route_name_value,grade_value,'French',discipline_value,
          'Entrée proposée depuis un carnet importé (' || source_label || '). Cotation et informations à vérifier.',
          'needs_review'
        )
        on conflict (sector_id,route_name) do nothing
        returning id into map_route_id_value;
        if map_route_id_value is not null then
          created_routes := created_routes + 1;
        else
          select r.id into map_route_id_value from public.climb_map_routes r
          where r.sector_id=sector_id and lower(r.route_name)=lower(route_name_value)
          limit 1;
        end if;
      end if;
    end if;

    insert into public.ascents(
      user_id,climbed_on,route_name,crag,sector,region,discipline,grade,
      attempt_count,status,style,map_route_id,visibility,public_comment,comments
    ) values (
      uid,climbed_on_value,route_name_value,crag_value,sector_value,region_value,
      discipline_value,grade_value,attempts_value,status_value,style_value,
      map_route_id_value,'private',null,null
    ) returning id into inserted_id;
    inserted_ascents := inserted_ascents + 1;
  end loop;

  return jsonb_build_object(
    'inserted',inserted_ascents,
    'duplicates_skipped',skipped_duplicates,
    'sites_created',created_sites,
    'sectors_created',created_sectors,
    'routes_created',created_routes
  );
end;
$$;

