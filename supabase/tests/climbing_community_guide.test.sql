begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

select has_table('public','climb_community_areas','member contributed areas exist');
select has_table('public','climb_community_sectors','member contributed sectors exist');
select has_table('public','climb_community_routes','member contributed routes exist');
select has_table('public','climb_community_route_logs','personal route logbook exists');
select ok((select bool_and(relrowsecurity) from pg_class where oid in (
  'public.climb_community_areas'::regclass,'public.climb_community_sectors'::regclass,
  'public.climb_community_routes'::regclass,'public.climb_community_route_logs'::regclass
)),'all community guide tables enforce RLS');
select ok(not has_table_privilege('anon','public.climb_community_areas','SELECT'),'anonymous users cannot browse member areas');
select ok(not has_table_privilege('anon','public.climb_community_route_logs','SELECT'),'anonymous users cannot read personal route logs');

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('22000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','guide-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Guide A"}',now(),now()),
 ('22000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','guide-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Guide B"}',now(),now());
insert into public.climb_beta_members(user_id,role) values
 ('22000000-0000-4000-8000-000000000001','member'),
 ('22000000-0000-4000-8000-000000000002','member');

set local role authenticated;
select set_config('request.jwt.claim.sub','22000000-0000-4000-8000-000000000001',true);
select lives_ok($$
 insert into public.climb_community_areas(id,created_by,area_name,visibility)
 values
 ('42000000-0000-4000-8000-000000000001',auth.uid(),'Shared test area','community'),
 ('42000000-0000-4000-8000-000000000002',auth.uid(),'Private test area','private')
$$,'a member can create shared and private guide areas');
select lives_ok($$
 insert into public.climb_community_sectors(id,area_id,created_by,sector_name,visibility)
 values ('43000000-0000-4000-8000-000000000001','42000000-0000-4000-8000-000000000001',auth.uid(),'Shared sector','community')
$$,'a member can add a shared sector to a shared area');
select lives_ok($$
 insert into public.climb_community_routes(id,sector_id,created_by,route_name,bolts_count,anchor_type,route_condition,visibility)
 values ('44000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001',auth.uid(),'Community route',8,'Chaîne','good','community')
$$,'a member can add a route with optional equipment and condition details');
select lives_ok($$
 insert into public.climb_community_route_logs(user_id,community_route_id,climbed_on,outcome,visibility)
 values (auth.uid(),'44000000-0000-4000-8000-000000000001',current_date,'sent','community')
$$,'a member can share an ascent record for a shared route');

select set_config('request.jwt.claim.sub','22000000-0000-4000-8000-000000000002',true);
select is((select count(*) from public.climb_community_areas where id='42000000-0000-4000-8000-000000000001'),1::bigint,'another beta member can read a shared area');
select is((select count(*) from public.climb_community_areas where id='42000000-0000-4000-8000-000000000002'),0::bigint,'private areas stay hidden from other beta members');
select is((select count(*) from public.climb_community_routes where id='44000000-0000-4000-8000-000000000001'),1::bigint,'other beta members can read routes in a shared parent chain');
select is((select count(*) from public.climb_community_route_logs where community_route_id='44000000-0000-4000-8000-000000000001'),1::bigint,'other beta members can follow community-shared route progress');


select set_config('request.jwt.claim.sub','22000000-0000-4000-8000-000000000001',true);
select lives_ok($$
 update public.climb_community_areas set visibility='private'
 where id='42000000-0000-4000-8000-000000000001'
$$,'the owner can make a previously shared area private');
select is((select visibility from public.climb_community_sectors where id='43000000-0000-4000-8000-000000000001'),'private','making an area private also makes its sectors private');
select is((select visibility from public.climb_community_routes where id='44000000-0000-4000-8000-000000000001'),'private','making an area private also makes its routes private');
select is((select visibility from public.climb_community_route_logs where community_route_id='44000000-0000-4000-8000-000000000001'),'private','making an area private also makes its ascent logs private');

select * from finish();
rollback;
