-- Integration checks for `supabase test db`; runs only against the local test DB.
begin;
create extension if not exists pgtap with schema extensions;
select plan(48);

select is((select count(*) from public.training_test_catalog where published),7::bigint,'seven physical tests are published in the catalog');
select is((select count(*) from public.training_test_protocol_versions where is_current),7::bigint,'all seven physical tests have a current immutable protocol snapshot');
select is((select count(*) from public.training_test_protocol_versions where test_id='saut-contre-mouvement' and is_current),0::bigint,'the countermovement jump is not part of the active battery');
select is((select count(*) from public.training_test_catalog where id='saut-contre-mouvement' and published),0::bigint,'the countermovement jump is not published in the catalog');

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
values
 ('10000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-a@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"A"}',now(),now()),
 ('10000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-b@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"B"}',now(),now()),
 ('10000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','mp-coach@example.invalid','',now(),'{}','{"legal_accepted":"true","display_name":"Coach"}',now(),now());

-- These two identities are invited app members; B remains uninvited for the cross-account isolation checks.
insert into public.climb_beta_members(user_id,role) values
 ('10000000-0000-4000-8000-000000000001','member'),
 ('10000000-0000-4000-8000-000000000003','member');

-- B has a valid Auth identity and legal acceptance, but no invitation membership.
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',true);
select is(public.is_climbing_beta_member(),false,'an uninvited account has no app membership');
select is((select count(*) from public.training_test_catalog),0::bigint,'an uninvited account cannot read the private training catalogue');
select is((select count(*) from public.legal_documents),2::bigint,'an uninvited account can still read current legal documents');
select is((select count(*) from public.legal_acceptances where user_id=auth.uid()),2::bigint,'an uninvited account can read its own legal acceptance events');
reset role;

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
insert into public.training_safety_competency_permissions(user_id,context_id,competency_id,allow_coach_observation,expires_at)
values
 ('10000000-0000-4000-8000-000000000001','indoor','indoor-belay-second',true,null),
 ('10000000-0000-4000-8000-000000000001','indoor','indoor-checks',false,null),
 ('10000000-0000-4000-8000-000000000001','indoor','indoor-lead',true,now()-interval '1 day'),
 ('10000000-0000-4000-8000-000000000001','indoor','indoor-second',true,null);
insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,setting,observation,next_focus)
values
 ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-belay-second','2026-11-01','observed',2,'Salle principale','Contrôle mutuel réalisé.','Fluidifier la communication'),
 ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-checks','2026-11-01','insufficient_evidence',null,'Salle secondaire','La tâche n’a pas été observée assez longtemps.',null),
 ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-lead','2026-11-01','observed',2,'Salle principale','Observation antérieure à l’expiration du partage.',null);


set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.training_test_results),1::bigint,'student reads own training result');
select is((select count(*) from public.training_test_results where user_id='10000000-0000-4000-8000-000000000002'),0::bigint,'student cannot read another account result');
select throws_ok($$insert into public.training_test_results(user_id,test_id,protocol_version,result_value,result_unit,assessed_on,conditions,entered_by) values ('10000000-0000-4000-8000-000000000002','doigts-isometriques','1.0',10,'kg','2026-11-01','forbidden','10000000-0000-4000-8000-000000000001')$$,'42501',null,'cross-account result insert is rejected');
select is((select count(*) from public.training_safety_competency_permissions),4::bigint,'student reads own Safety competency permissions');
select is((select count(*) from public.training_safety_competency_observations),3::bigint,'student reads own Safety observation history');
select is((select count(*) from public.training_safety_competency_observations where user_id='10000000-0000-4000-8000-000000000002'),0::bigint,'student cannot read another account Safety observations');
update public.training_data_consents set share_self_assessments=true where user_id='10000000-0000-4000-8000-000000000001';
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_test_results),1::bigint,'coach reads results only with result consent');
select is((select count(*) from public.training_self_assessments),1::bigint,'independent reflection consent enables reflections');
select is((select count(*) from public.training_coach_observations),1::bigint,'observation consent enables coach observations');
select is((select count(*) from public.coach_notes),1::bigint,'coach reads own private notes during active relationship');
select is((select count(*) from public.coaching_sessions),1::bigint,'coach reads appointments during active relationship');
select is((select count(*) from public.training_safety_competency_permissions),2::bigint,'coach reads only currently permitted and unexpired Safety permissions');
select is((select count(*) from public.training_safety_competency_permissions where competency_id in ('indoor-checks','indoor-lead')),0::bigint,'coach cannot enumerate disabled or expired Safety permissions');
select is((select count(*) from public.training_safety_competency_observations),1::bigint,'coach can read only currently permitted Safety competency observations');
select is((select count(*) from public.training_safety_competency_observations where competency_id='indoor-lead'),0::bigint,'expired competency permission blocks Safety observation reads');
select lives_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-belay-second','2026-11-02','observed',3,'Contrôle autonome observé.')$$,'coach can insert a permitted Safety competency observation');
select lives_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-second','2026-11-02','observed',2,'Progression observée en moulinette.')$$,'coach can insert another individually permitted Safety observation');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-checks','2026-11-02','observed',2,'No permission.')$$,'42501',null,'coach cannot insert Safety observation without competency permission');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-lead','2026-11-02','observed',2,'Expired permission.')$$,'42501',null,'expired competency permission blocks Safety observation insert');
select throws_ok($$update public.training_safety_competency_observations set observation='edited' where competency_id='indoor-belay-second'$$,'42501',null,'Safety observations are append-only');
select throws_ok($$delete from public.training_safety_competency_observations where competency_id='indoor-belay-second'$$,'42501',null,'coach cannot delete append-only Safety observations');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
update public.training_safety_competency_permissions set allow_coach_observation=false,updated_at=now()
where user_id='10000000-0000-4000-8000-000000000001' and context_id='indoor' and competency_id='indoor-belay-second';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_safety_competency_observations where competency_id='indoor-belay-second'),0::bigint,'specific competency revocation blocks subsequent Safety observation reads');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-belay-second','2026-11-03','observed',2,'Revoked permission.')$$,'42501',null,'specific competency revocation blocks subsequent Safety observation writes');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
update public.training_data_consents set allow_coach_observations=false where user_id='10000000-0000-4000-8000-000000000001';
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_coach_observations),0::bigint,'observation revocation blocks subsequent reads');
select is((select count(*) from public.training_safety_competency_observations where competency_id='indoor-second'),0::bigint,'general observation consent revocation blocks Safety reads even when a competency permission remains active');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-second','2026-11-03','observed',2,'General consent revoked.')$$,'42501',null,'general observation consent revocation blocks Safety writes');
select is((select count(*) from public.training_test_results),1::bigint,'observation revocation leaves result access independent');
select throws_ok($$insert into public.training_coach_observations(user_id,coach_id,observed_on,domain,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','2026-11-02','technique','forbidden')$$,'42501',null,'observation revocation blocks subsequent writes');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.training_test_results),1::bigint,'unrelated sharing revocations do not hide private owner data');
reset role;
delete from public.legal_acceptances where user_id='10000000-0000-4000-8000-000000000001' and document_type='privacy';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.training_safety_competency_observations),0::bigint,'owner cannot read Safety history without current legal acceptance');
reset role;
insert into public.legal_acceptances(user_id,document_type,document_version,acceptance_type,context)
select '10000000-0000-4000-8000-000000000001',document_type,version,'renewal','web_renewal'
from public.legal_documents where document_type='privacy';
update public.training_data_consents set allow_coach_observations=true where user_id='10000000-0000-4000-8000-000000000001';
reset role;
delete from public.legal_acceptances where user_id='10000000-0000-4000-8000-000000000003' and document_type='privacy';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.training_safety_competency_observations),0::bigint,'coach cannot read Safety observations without current legal acceptance');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-second','2026-11-03','observed',2,'Coach legal acceptance missing.')$$,'42501',null,'coach cannot insert Safety observations without current legal acceptance');
reset role;
insert into public.legal_acceptances(user_id,document_type,document_version,acceptance_type,context)
select '10000000-0000-4000-8000-000000000003',document_type,version,'renewal','web_renewal'
from public.legal_documents where document_type='privacy';
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select public.revoke_coach_access();
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
select is((select count(*) from public.coach_notes),0::bigint,'coach note reads stop immediately after relationship revocation');
select is((select count(*) from public.training_test_results),0::bigint,'all coach result reads stop after relationship revocation');
select is((select count(*) from public.coaching_sessions),0::bigint,'coach appointment reads stop after relationship revocation');
select is((select count(*) from public.training_safety_competency_observations),0::bigint,'revoked coaching relationship blocks Safety observation reads');
select throws_ok($$insert into public.training_safety_competency_observations(user_id,coach_id,context_id,competency_id,observed_on,evidence_status,observed_level,observation) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','indoor','indoor-second','2026-11-04','observed',2,'Relationship revoked.')$$,'42501',null,'revoked coaching relationship blocks Safety observation writes');
select throws_ok($$insert into public.coach_notes(student_id,coach_id,note) values ('10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','forbidden')$$,'42501',null,'coach note writes stop after relationship revocation');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
select is((select count(*) from public.coaching_sessions),1::bigint,'student retains own appointment history after revoking coach');
select is((select count(*) from public.training_safety_competency_observations),5::bigint,'student retains own Safety observation history after revoking coach');
reset role;
select * from finish();
rollback;
