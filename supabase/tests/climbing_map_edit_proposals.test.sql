begin;
create extension if not exists pgtap with schema extensions;
select plan(27);

select has_table('public','climb_map_edit_proposals','map edit proposal table exists');
select ok((select relrowsecurity from pg_class where oid='public.climb_map_edit_proposals'::regclass),'proposal table enforces row-level security');
select ok(not has_table_privilege('anon','public.climb_map_edit_proposals','SELECT'),'anonymous users cannot read proposals');
select ok(has_table_privilege('authenticated','public.climb_map_edit_proposals','SELECT'),'authenticated beta members can read their own proposals');
select ok(has_table_privilege('authenticated','public.climb_map_edit_proposals','INSERT'),'authenticated beta members can submit proposals');
select has_function('public','review_climb_map_edit_proposal',ARRAY['uuid','text','text'],'administrator review function exists');
select ok(not has_function_privilege('anon','public.review_climb_map_edit_proposal(uuid,text,text)','EXECUTE'),'anonymous users cannot review proposals');
select ok(has_function_privilege('authenticated','public.review_climb_map_edit_proposal(uuid,text,text)','EXECUTE'),'authenticated users can call the guarded review function');

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('29000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','proposal-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Proposal A"}',now(),now()),
 ('29000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','proposal-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Proposal B"}',now(),now()),
 ('29000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','proposal-admin@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Proposal Admin"}',now(),now());

insert into public.climb_beta_members(user_id,role) values
 ('29000000-0000-4000-8000-000000000001','member'),
 ('29000000-0000-4000-8000-000000000002','member'),
 ('29000000-0000-4000-8000-000000000003','admin');

insert into public.climb_map_sites(id,created_by,site_name,region)
values ('29100000-0000-4000-8000-000000000001','29000000-0000-4000-8000-000000000001','Proposal Test Crag','Test Region');
insert into public.climb_map_sectors(id,created_by,site_id,sector_name)
values ('29200000-0000-4000-8000-000000000001','29000000-0000-4000-8000-000000000001','29100000-0000-4000-8000-000000000001','Test Sector');
insert into public.climb_map_routes(id,created_by,sector_id,route_name,grade)
values ('29300000-0000-4000-8000-000000000001','29000000-0000-4000-8000-000000000001','29200000-0000-4000-8000-000000000001','Test Route','7a');

set local role authenticated;
select set_config('request.jwt.claim.sub','29000000-0000-4000-8000-000000000001',true);
select is(public.is_climbing_beta_member(),true,'first member is admitted to the climbing beta');
select lives_ok($$
  insert into public.climb_map_edit_proposals(id,created_by,target_type,target_id,target_updated_at,proposed_changes,proposal_note)
  select '29400000-0000-4000-8000-000000000001','29000000-0000-4000-8000-000000000001','route',
    '29300000-0000-4000-8000-000000000001',updated_at,'{"grade":"7b"}'::jsonb,'Grade checked on site'
  from public.climb_map_routes where id='29300000-0000-4000-8000-000000000001'
$$,'a beta member can submit a route correction proposal');
select is((select count(*) from public.climb_map_edit_proposals),1::bigint,'submitter can see their proposal');

set local role authenticated;
select set_config('request.jwt.claim.sub','29000000-0000-4000-8000-000000000002',true);
select is(public.is_climbing_beta_member(),true,'second member is admitted to the climbing beta');
select is((select count(*) from public.climb_map_edit_proposals),0::bigint,'another member cannot read a private proposal');
select throws_ok($$select public.review_climb_map_edit_proposal('29400000-0000-4000-8000-000000000001','approve',null)$$,'P0001',null,'a non-admin cannot approve a proposal');
select is((select grade from public.climb_map_routes where id='29300000-0000-4000-8000-000000000001'),'7a','a submitted proposal does not change the canonical route');

set local role authenticated;
select set_config('request.jwt.claim.sub','29000000-0000-4000-8000-000000000003',true);
select is(public.is_climbing_beta_admin(),true,'moderator account is recognised as beta administrator');
select is((select count(*) from public.climb_map_edit_proposals),1::bigint,'administrator can inspect community proposals');
select lives_ok($$select public.review_climb_map_edit_proposal('29400000-0000-4000-8000-000000000001','approve',null)$$,'administrator can approve a proposal');
select is((select grade from public.climb_map_routes where id='29300000-0000-4000-8000-000000000001'),'7b','approval applies the proposed route correction');
select is((select status from public.climb_map_edit_proposals where id='29400000-0000-4000-8000-000000000001'),'accepted','approved proposal is closed as accepted');

set local role authenticated;
select set_config('request.jwt.claim.sub','29000000-0000-4000-8000-000000000001',true);
select lives_ok($$
  insert into public.climb_map_edit_proposals(id,created_by,target_type,target_id,target_updated_at,proposed_changes)
  select '29400000-0000-4000-8000-000000000002','29000000-0000-4000-8000-000000000001','route',
    '29300000-0000-4000-8000-000000000001',updated_at,'{"grade":"7c"}'::jsonb
  from public.climb_map_routes where id='29300000-0000-4000-8000-000000000001'
$$,'member can submit a second correction proposal');

set local role authenticated;
select set_config('request.jwt.claim.sub','29000000-0000-4000-8000-000000000003',true);
select lives_ok($$update public.climb_map_routes set grade='7b+',updated_at=now()+interval '1 minute' where id='29300000-0000-4000-8000-000000000001'$$,'administrator can correct a route directly');
select throws_ok($$select public.review_climb_map_edit_proposal('29400000-0000-4000-8000-000000000002','approve',null)$$,'P0001',null,'a stale proposal cannot overwrite a newer route correction');
select is((select status from public.climb_map_edit_proposals where id='29400000-0000-4000-8000-000000000002'),'pending','stale proposal remains available for a moderator decision');
select lives_ok($$select public.review_climb_map_edit_proposal('29400000-0000-4000-8000-000000000002','reject','The newer route entry was corrected by the administrator.')$$,'administrator can reject a stale proposal');
select is((select status from public.climb_map_edit_proposals where id='29400000-0000-4000-8000-000000000002'),'rejected','rejected proposal is closed');
select is((select grade from public.climb_map_routes where id='29300000-0000-4000-8000-000000000001'),'7b+','rejecting a proposal leaves the current route unchanged');

reset role;
select * from finish();
rollback;
