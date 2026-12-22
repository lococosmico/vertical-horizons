begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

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

select ok(pg_get_function_result('public.my_progress_summary()'::regprocedure) like '%active_projects bigint%','the summary RPC keeps its legacy return shape for cached clients');

reset role;
select * from finish();
rollback;