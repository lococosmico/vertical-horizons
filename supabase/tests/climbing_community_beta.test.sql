begin;
create extension if not exists pgtap with schema extensions;
select plan(13);
insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('20000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','climb-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Climber A"}',now(),now()),
 ('20000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','climb-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Climber B"}',now(),now()),
 ('20000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','climb-admin@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Admin"}',now(),now());
insert into public.climb_beta_members(user_id,role) values
 ('20000000-0000-4000-8000-000000000001','member'),('20000000-0000-4000-8000-000000000002','member'),('20000000-0000-4000-8000-000000000003','admin');
insert into public.climb_profiles(user_id,display_name,profile_visible,experience_years,belays_lead) values
 ('20000000-0000-4000-8000-000000000001','A',true,8,true),('20000000-0000-4000-8000-000000000002','B',false,2,false);
insert into public.climb_sessions(id,user_id,title,area,session_date,visibility) values
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Shared day','Vaud','2026-12-01','beta'),
 ('30000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000001','Private day','Valais','2026-12-02','private');
insert into public.climb_session_locations(session_id,user_id,location_type,label,latitude,longitude,share_with_beta) values
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','sector','Shared sector',46.5,7.1,true),
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','parking','Private parking',46.51,7.11,false);
insert into public.climb_routes(session_id,user_id,route_name,grade,outcome) values
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Example route','7a','sent');
insert into public.climb_meetups(id,user_id,title,zone,starts_at,ends_at,discipline)
values ('40000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','Open meetup','Vaud',now()+interval '1 day',now()+interval '1 day 4 hours','sport');
set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000002',true);
select is(public.is_climbing_beta_member(),true,'member flag works');
select is((select count(*) from public.climb_sessions),1::bigint,'member sees only shared sessions');
select is((select count(*) from public.climb_session_locations),1::bigint,'member sees only explicitly shared GPS point');
select is((select count(*) from public.climb_routes),1::bigint,'member sees route on shared outing');
select is((select count(*) from public.climb_profiles),2::bigint,'member sees own profile and other opted-in profiles');
select throws_ok($$insert into public.climb_sessions(user_id,title,area) values ('20000000-0000-4000-8000-000000000001','spoof','Vaud')$$,'42501',null,'cannot create another user session');
select throws_ok($$insert into public.climb_session_locations(session_id,user_id,location_type,label,latitude,longitude) values ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','parking','spoof',46,7)$$,'42501',null,'cannot add GPS point to another user outing');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.climb_sessions),2::bigint,'owner sees own private and shared outings');
select is((select count(*) from public.climb_session_locations),2::bigint,'owner sees all own points');
select lives_ok($$update public.climb_session_locations set share_with_beta=true where label='Private parking'$$,'owner can individually share a location');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','20000000-0000-4000-8000-000000000003',true);
select is(public.is_climbing_beta_admin(),true,'admin membership is respected');
select throws_ok($$select public.create_climbing_beta_invite('bad-email')$$,'P0001',null,'invalid invitation email is rejected');
select throws_ok($$select public.redeem_climbing_beta_invite('bad-token')$$,'P0001',null,'malformed token is rejected');
reset role;
select * from finish();
rollback;
