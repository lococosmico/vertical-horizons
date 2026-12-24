begin;
create extension if not exists pgtap with schema extensions;
select plan(33);

select ok(to_regclass('public.projects') is null,'the separate projects table has been removed');
select has_column('public','goals','location','unified objectives store a location');
select has_column('public','goals','sector','unified objectives store a sector');
select has_column('public','goals','grade','unified objectives store a target grade');
select has_column('public','goals','discipline','unified objectives store a climbing discipline');
select has_column('public','goals','started_on','unified objectives store their start date');
select has_column('public','goals','parent_goal_id','unified objectives can be grouped under a parent objective');
select has_column('public','ascents','goal_id','ascents can link to a unified objective');
select ok(not exists (
  select 1 from information_schema.columns
  where table_schema='public' and table_name='ascents' and column_name='project_id'
),'the legacy ascent project_id column has been removed');
select ok((select relrowsecurity from pg_class where oid='public.goals'::regclass),'unified objectives retain row-level security');
select ok((select relrowsecurity from pg_class where oid='public.ascents'::regclass),'the ascent logbook retains row-level security');
select ok(exists(select 1 from pg_trigger where tgrelid='public.goals'::regclass and tgname='goals_validate_parent' and not tgisinternal),'a trigger validates parent objective ownership and cycles');
select ok(exists(select 1 from pg_trigger where tgrelid='public.ascents'::regclass and tgname='ascents_validate_links' and not tgisinternal),'a trigger validates ascent links');

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('33000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','unified-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Unified A"}',now(),now()),
 ('33000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','unified-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Unified B"}',now(),now());

insert into public.climb_beta_members(user_id,role) values
 ('33000000-0000-4000-8000-000000000001','member'),
 ('33000000-0000-4000-8000-000000000002','member');

insert into public.goals(id,user_id,title,category,grade,discipline,location,sector,started_on,status)
values
 ('33100000-0000-4000-8000-000000000001','33000000-0000-4000-8000-000000000001','Parent climbing objective','climbing','8a','sport','Valais','Sector A','2026-12-18','in_progress'),
 ('33100000-0000-4000-8000-000000000002','33000000-0000-4000-8000-000000000002','Other account objective','climbing','7c','sport','Vaud','Sector B','2026-12-18','in_progress');

set local role authenticated;
select set_config('request.jwt.claim.sub','33000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.goals),1::bigint,'an authenticated user sees only their own objectives');
select set_config('request.jwt.claim.sub','33000000-0000-4000-8000-000000000002',true);
select is((select count(*) from public.goals),1::bigint,'a second authenticated user sees only their own objectives');
select set_config('request.jwt.claim.sub','33000000-0000-4000-8000-000000000001',true);

select lives_ok($$
  insert into public.goals(id,user_id,title,category,parent_goal_id,status)
  values ('33100000-0000-4000-8000-000000000003','33000000-0000-4000-8000-000000000001','Linked objective','climbing','33100000-0000-4000-8000-000000000001','in_progress')
$$,'an objective can be linked to a parent objective belonging to the same user');

select throws_ok($$
  update public.goals
  set parent_goal_id='33100000-0000-4000-8000-000000000003'
  where id='33100000-0000-4000-8000-000000000001'
$$,'P0001','Objective hierarchy cannot contain a cycle','a parent/child objective cycle is rejected');

select throws_ok($$
  insert into public.goals(user_id,title,category,parent_goal_id,status)
  values ('33000000-0000-4000-8000-000000000001','Invalid parent link','climbing','33100000-0000-4000-8000-000000000002','in_progress')
$$,'P0001','Parent objective must belong to the same user','a parent objective belonging to another user is rejected');

select lives_ok($$
  insert into public.ascents(user_id,goal_id,climbed_on,route_name,discipline,status,style,attempt_count)
  values ('33000000-0000-4000-8000-000000000001','33100000-0000-4000-8000-000000000001','2026-12-18','Test route','sport','completed','onsight',1)
$$,'an ascent can link to the owner’s unified objective');

select throws_ok($$
  insert into public.ascents(user_id,goal_id,climbed_on,route_name,discipline,status,style,attempt_count)
  values ('33000000-0000-4000-8000-000000000001','33100000-0000-4000-8000-000000000002','2026-12-18','Cross-account route','sport','completed','flash',1)
$$,'P0001','Objective must belong to the same user','an ascent cannot link to another user’s objective');


select has_function('public','save_activity_with_ascents',ARRAY['uuid','jsonb','uuid[]','jsonb','jsonb'],'activity save can atomically include linked logbook entries');

select lives_ok($route_save$
  select public.save_activity_with_ascents(
    '33200000-0000-4000-8000-000000000001',
    jsonb_build_object('title','Climbing activity','activity_type','sport_climbing','activity_date','2026-12-24T10:00:00+01:00','status','completed'),
    ARRAY[]::uuid[],
    '[]'::jsonb,
    jsonb_build_array(jsonb_build_object('route_name','Route linked from activity','climbed_on','2026-12-24','crag','Crag A','sector','Main','discipline','sport','grade','6a','attempt_count',1,'status','completed','style','onsight'))
  )
$route_save$,'saving a climbing activity creates its logbook route in the same transaction');

select is((select count(*) from public.ascents where activity_id='33200000-0000-4000-8000-000000000001'),1::bigint,'the new route is linked to its activity');
select is((select visibility from public.ascents where activity_id='33200000-0000-4000-8000-000000000001' limit 1),'private','routes created from an activity remain private by default');

select lives_ok($route_save$
  select public.save_activity_with_ascents(
    '33200000-0000-4000-8000-000000000001',
    jsonb_build_object('title','Climbing activity edited','activity_type','sport_climbing','activity_date','2026-12-25T10:00:00+01:00','status','completed'),
    ARRAY[]::uuid[],
    '[]'::jsonb,
    jsonb_build_array(jsonb_build_object('id',(select id from public.ascents where activity_id='33200000-0000-4000-8000-000000000001' limit 1),'route_name','Route updated from activity','climbed_on','2026-12-25','crag','Crag A','sector','Main','discipline','sport','grade','6b','attempt_count',3,'status','completed','style','redpoint'))
  )
$route_save$,'editing an activity updates its existing logbook route instead of duplicating it');

select is((select count(*) from public.ascents where activity_id='33200000-0000-4000-8000-000000000001'),1::bigint,'editing does not duplicate the linked route');
select is((select route_name from public.ascents where activity_id='33200000-0000-4000-8000-000000000001' limit 1),'Route updated from activity','editing updates the route details');
select is((select attempt_count from public.ascents where activity_id='33200000-0000-4000-8000-000000000001' limit 1),3::smallint,'editing updates the attempt count');

select lives_ok($route_save$
  select public.save_activity_with_ascents(
    '33200000-0000-4000-8000-000000000001',
    jsonb_build_object('title','Climbing activity edited','activity_type','sport_climbing','activity_date','2026-12-25T10:00:00+01:00','status','completed'),
    ARRAY[]::uuid[],
    '[]'::jsonb,
    '[]'::jsonb
  )
$route_save$,'removing a route from an activity unlinks it without deleting the logbook entry');

select is((select count(*) from public.ascents where activity_id='33200000-0000-4000-8000-000000000001'),0::bigint,'removed route no longer appears as linked to the activity');
select is((select count(*) from public.ascents where route_name='Route updated from activity' and user_id='33000000-0000-4000-8000-000000000001'),1::bigint,'unlinked route is retained in the personal logbook');
select is((select activity_id is null from public.ascents where route_name='Route updated from activity' and user_id='33000000-0000-4000-8000-000000000001' limit 1),true,'retained logbook entry has no activity link');

select ok(pg_get_function_result('public.my_progress_summary()'::regprocedure) like '%active_projects bigint%','the summary RPC keeps its legacy return shape for cached clients');

reset role;
select * from finish();
rollback;