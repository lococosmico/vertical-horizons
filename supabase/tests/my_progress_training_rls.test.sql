-- Integration checks for `supabase test db`; runs only against the local test DB.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('10000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"A"}',now(),now()),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"B"}',now(),now()),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-coach@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Coach"}',now(),now());

insert into public.coach_admins(user_id) values ('10000000-0000-4000-8000-000000000003');
insert into public.coach_access(student_id,coach_id,status,share_data)
values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','active',true);
insert into public.training_data_consents(user_id,share_test_results,share_self_assessments,allow_coach_observations)
values ('10000000-0000-4000-8000-000000000001',true,false,true);
insert into public.training_test_results(user_id,test_id,protocol_version,result_value,result_unit,assessed_on,conditions,entered_by)
values ('10000000-0000-4000-8000-000000000001','doigts-isometriques','VH exploratoire 1.0',42,'kg','2026-11-01','fixture', '10000000-0000-4000-8000-000000000003');
insert into public.training_self_assessments(user_id,assessed_on,questionnaire_version,scores,entered_by)
values ('10000000-0000-4000-8000-000000000001','2026-11-01','fixture-1','{"Mental-0":4}','10000000-0000-4000-8000-000000000001');
insert into public.training_coach_observations(user_id,coach_id,observed_on,domain,observation)
values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','2026-11-01','technique','fixture');
insert into public.coach_notes(student_id,coach_id,note)
values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','private fixture');
insert into public.coaching_sessions(student_id,coach_id,title,starts_at,ends_at)
values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','fixture','2026-12-01 09:00:00+00','2026-12-01 10:00:00+00');

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.training_test_results),1::bigint,'student reads own training result');
select is((select count(*) from public.training_test_results where user_id='10000000-0000-4000-8000-000000000002'),0::bigint,'student cannot read another account result');
select throws_ok($$insert into public.training_test_results(user_id,test_id,protocol_version,result_value,result_unit,assessed_on,conditions,entered_by) values ('10000000-0000-4000-8000-000000000002','doigts-isometriques','1.0',10,'kg','2026-11-01','forbidden','10000000-0000-4000-8000-000000000001')$$,'42501','cross-account result insert is rejected');
update public.training_data_consents set share_self_assessments=true where user_id='10000000-0000-4000-8000-000000000001';
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_test_results),1::bigint,'coach reads results only with result consent');
select is((select count(*) from public.training_self_assessments),1::bigint,'independent reflection consent enables reflections');
select is((select count(*) from public.training_coach_observations),1::bigint,'observation consent enables coach observations');
select is((select count(*) from public.coach_notes),1::bigint,'coach reads own private notes during active relationship');
select is((select count(*) from public.coaching_sessions),1::bigint,'coach reads appointments during active relationship');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
update public.training_data_consents set allow_coach_observations=false where user_id='10000000-0000-4000-8000-000000000001';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_coach_observations),0::bigint,'observation revocation blocks subsequent reads');
select is((select count(*) from public.training_test_results),1::bigint,'observation revocation leaves result access independent');
select throws_ok($$insert into public.training_coach_observations(user_id,coach_id,observed_on,domain,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','2026-11-02','technique','forbidden')$$,'42501','observation revocation blocks subsequent writes');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.training_test_results),1::bigint,'unrelated sharing revocations do not hide private owner data');
select public.revoke_coach_access();
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.coach_notes),0::bigint,'coach note reads stop immediately after relationship revocation');
select is((select count(*) from public.training_test_results),0::bigint,'all coach result reads stop after relationship revocation');
select is((select count(*) from public.coaching_sessions),0::bigint,'coach appointment reads stop after relationship revocation');
select throws_ok($$insert into public.coach_notes(student_id,coach_id,note) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','forbidden')$$,'42501','coach note writes stop after relationship revocation');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.coaching_sessions),1::bigint,'student retains own appointment history after revoking coach');
reset role;
select * from finish();
rollback;
