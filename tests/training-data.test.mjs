import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const requests=[];
const seed={
  training_test_protocol_versions:[{test_id:'finger',category:'doigts',name:'Finger test',capacity:'Force',unit:'kg',status:'Exploratoire',evidence_level:'Limité',source_url:null,equipment:'Réglette',protocol_steps:['Étape 1'],protocol_version:'1.0',precautions:'Arrêter si douleur',is_current:true}],
  training_test_results:[{id:'r1',user_id:'user-1',test_id:'finger',protocol_version:'1.0',result_value:42,result_unit:'kg',assessed_on:'2026-11-01',side:'left',attempt_number:2,bodyweight_kg:60,conditions:'edge 20 mm',equipment:'rung',notes:'ok',entered_by:'coach-9',created_at:'2026-11-01T10:00:00Z'}],
  training_self_assessments:[{id:'s1',user_id:'user-1',assessed_on:'2026-11-02',questionnaire_version:'vh-reflection-1.0',scores:{'Mental-0':4},strength_note:'steady',growth_note:null,personal_note:null,entered_by:'user-1',created_at:'2026-11-02T10:00:00Z'}],
  training_coach_observations:[],
  training_data_consents:[{user_id:'user-1',share_test_results:false,share_self_assessments:false,allow_coach_observations:false}],
};

globalThis.__SUPABASE_URL__='https://test-project.supabase.co';
globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_unit_test_key';
globalThis.__VH_ENV__='test';
globalThis.fetch=async(input,init={})=>{
  const url=new URL(String(input));const table=url.pathname.split('/').at(-1);requests.push({url,method:init.method||'GET',headers:new Headers(init.headers||{}),body:init.body||null});
  const payload=init.body?JSON.parse(init.body):null;
  if(table==='training_test_results'&&init.method==='POST')return Response.json({id:'r2',...payload},{status:201,headers:{'Content-Type':'application/json'}});
  if(table==='training_test_results'&&init.method==='PATCH'&&url.searchParams.get('id')==='eq.missing')return Response.json({code:'PGRST116',message:'no rows'},{status:406});
  if(table==='training_test_results'&&init.method==='PATCH')return Response.json([{id:'r1'}],{status:200,headers:{'Content-Type':'application/json'}});
  if(table==='training_test_results'&&init.method==='DELETE')return Response.json([{id:'r1'}],{status:200,headers:{'Content-Type':'application/json'}});
  if(table==='training_self_assessments'&&init.method==='POST')return Response.json({id:'s2',...payload},{status:201,headers:{'Content-Type':'application/json'}});
  if(table==='training_self_assessments'&&init.method==='PATCH')return Response.json([{id:'s1'}],{status:200,headers:{'Content-Type':'application/json'}});
  if(table==='training_self_assessments'&&init.method==='DELETE')return Response.json([{id:'s1'}],{status:200,headers:{'Content-Type':'application/json'}});
  if(table==='training_data_consents'&&init.method==='POST')return new Response(null,{status:204});
  return Response.json(seed[table]||[],{status:200,headers:{'Content-Type':'application/json','Content-Range':'0-0/1'}});
};

const data=await import('../src/my-progress/training-data.js');

test('loads versioned catalog and account datasets from Supabase without using demo storage',async()=>{
  const account=await data.loadTrainingAccount('user-1');
  assert.equal(account.catalog[0].version,'1.0');
  assert.deepEqual(account.catalog[0].protocol,['Étape 1']);
  assert.equal(account.results[0].value,42);
  assert.equal(account.results[0].side,'Gauche');
  assert.equal(account.results[0].enteredBySelf,false);
  assert.deepEqual({date:account.results[0].date,unit:account.results[0].unit,attempt:account.results[0].attempt,bodyweight:account.results[0].bodyweight,conditions:account.results[0].conditions,equipment:account.results[0].equipment,notes:account.results[0].notes,author:account.results[0].enteredBy},{date:'2026-11-01',unit:'kg',attempt:2,bodyweight:60,conditions:'edge 20 mm',equipment:'rung',notes:'ok',author:'coach-9'});
  assert.equal(account.reflections[0].questionnaireVersion,'vh-reflection-1.0');
  assert.deepEqual(account.sharing,{results:false,reflections:false,observations:false});
  assert.equal(requests.length,5);
  assert.ok(requests.every(request=>request.url.pathname.startsWith('/rest/v1/')));
});

test('uses owner identifiers and normalized values for result and reflection writes',async()=>{
  requests.length=0;
  await data.insertTrainingResult('user-1','user-1',{testId:'finger',protocolLabel:'1.0',value:44,unit:'kg',date:'2026-11-03',side:'Droit',attempt:1,bodyweight:62,conditions:'same rung',equipment:'Réglette 20 mm',notes:'fresh'});
  const inserted=JSON.parse(requests.at(-1).body);
  assert.equal(inserted.user_id,'user-1');assert.equal(inserted.entered_by,'user-1');assert.equal(inserted.side,'right');assert.equal(inserted.result_value,44);assert.equal(inserted.equipment,'Réglette 20 mm');
  await data.updateTrainingResult('r1','user-1',{testId:'finger',protocolLabel:'1.0',value:45,unit:'kg',date:'2026-11-04',side:'Gauche',attempt:1,conditions:'same rung',equipment:'Réglette 20 mm'});
  assert.equal(requests.at(-1).method,'PATCH');assert.match(requests.at(-1).url.search,/user_id=eq.user-1/);
  const updated=JSON.parse(requests.at(-1).body);assert.equal(updated.result_value,45);assert.equal(updated.equipment,'Réglette 20 mm');assert.equal(Object.hasOwn(updated,'entered_by'),false);
  await data.insertSelfAssessment('user-1',{date:'2026-11-05',questionnaireVersion:'vh-reflection-1.0',scores:{'Mental-0':5},strength:'focus',growth:'rest',note:''});
  assert.equal(JSON.parse(requests.at(-1).body).questionnaire_version,'vh-reflection-1.0');
  await data.updateSelfAssessment('s1','user-1',{date:'2026-11-05',questionnaireVersion:'vh-reflection-1.0',scores:{'Mental-0':3}});
  assert.equal(requests.at(-1).method,'PATCH');
});

test('consent update changes only the selected category',async()=>{
  requests.length=0;
  await data.saveTrainingConsent('user-1','observations',true);
  const request=requests.at(-1),body=JSON.parse(request.body);
  assert.equal(request.method,'PATCH');assert.match(request.url.pathname,/training_data_consents/);
  assert.deepEqual(Object.keys(body).sort(),['allow_coach_observations','updated_at']);assert.equal(body.allow_coach_observations,true);
});

test('coach categories are queried only after and according to separate consent flags',async()=>{
  requests.length=0;
  const response=await data.loadCoachTraining([{student_id:'user-1'}]);
  assert.deepEqual({share_test_results:response[0].consent.share_test_results,share_self_assessments:response[0].consent.share_self_assessments,allow_coach_observations:response[0].consent.allow_coach_observations},{share_test_results:false,share_self_assessments:false,allow_coach_observations:false});
  assert.equal(requests.length,1);
  assert.match(requests[0].url.pathname,/training_data_consents/);
  requests.length=0;
  seed.training_data_consents[0].share_test_results=true;
  await data.loadCoachTraining([{student_id:'user-1'}]);
  assert.deepEqual(requests.map(r=>r.url.pathname.split('/').at(-1)),['training_data_consents','training_test_results']);
  seed.training_data_consents[0].share_test_results=false;
  requests.length=0;
  await data.loadCoachTraining([{student_id:'user-1'}]);
  assert.deepEqual(requests.map(r=>r.url.pathname.split('/').at(-1)),['training_data_consents']);
});

test('deletes constrain by record id and owner id',async()=>{
  requests.length=0;
  await data.deleteTrainingResult('r1','user-1');
  await data.deleteSelfAssessment('s1','user-1');
  assert.equal(requests[0].method,'DELETE');assert.match(requests[0].url.search,/id=eq.r1/);assert.match(requests[0].url.search,/user_id=eq.user-1/);
  assert.equal(requests[1].method,'DELETE');assert.match(requests[1].url.search,/user_id=eq.user-1/);
  assert.ok(requests[0].headers.get('prefer')?.includes('return=representation'));
});

test('a zero-row update is reported as denied instead of false success',async()=>{
  await assert.rejects(()=>data.updateTrainingResult('missing','user-1',{testId:'finger',protocolLabel:'1.0',value:45,unit:'kg',date:'2026-11-04',conditions:'same'}),{code:'TRAINING_ACCESS_DENIED'});
});

test('maps missing migration and RLS failures to non-sensitive error states',()=>{
  assert.equal(data.trainingErrorMessage({code:'TRAINING_MIGRATION_PENDING'}).includes('202611240003'),true);
  assert.equal(data.trainingErrorMessage({code:'TRAINING_MIGRATION_PENDING'}).includes('202611250001'),true);
  assert.equal(data.trainingErrorMessage({code:'TRAINING_ACCESS_DENIED'}).includes('autorisations'),true);
  assert.equal(data.trainingErrorMessage({code:'OTHER'}).includes('test-project'),false);
});

test('migration defines independent legal-gated RLS policies and no privileged definer functions',async()=>{
  const sql=await readFile(new URL('../supabase/migrations/202611240003_training_assessments.sql',import.meta.url),'utf8');
  for(const table of ['training_test_catalog','training_data_consents','training_test_results','training_self_assessments','training_coach_observations'])assert.match(sql,new RegExp(`alter table public\\.${table} enable row level security`));
  for(const permission of ['share_test_results','share_self_assessments','allow_coach_observations'])assert.ok(sql.includes(permission));
  assert.ok(sql.includes('public.has_current_legal_acceptance'));
  assert.ok(sql.includes("ca.status = 'active'"));
  assert.doesNotMatch(sql,/security\s+definer/i);
  assert.match(sql,/from public, anon, authenticated/);
});

test('protocol snapshot migration preserves immutable version content without inventing history',async()=>{
  const sql=await readFile(new URL('../supabase/migrations/202611250001_training_protocol_version_history.sql',import.meta.url),'utf8');
  assert.match(sql,/primary key \(test_id, protocol_version\)/i);
  assert.match(sql,/select id,protocol_version[\s\S]*from public\.training_test_catalog/i);
  assert.match(sql,/on conflict \(test_id,protocol_version\) do nothing/i);
  assert.match(sql,/revoke all[\s\S]*grant select/i);
  assert.doesNotMatch(sql,/training_test_results[\s\S]*foreign key/i);
});

test('final security migration scopes notes, Storage uploads, and legal document grants',async()=>{
  const sql=await readFile(new URL('../supabase/migrations/202611250002_final_security_hardening.sql',import.meta.url),'utf8');
  assert.match(sql,/coach_notes[\s\S]*ca\.status='active'/i);
  assert.match(sql,/drop policy "user uploads own progress photos"[\s\S]*a\.id::text=\(storage\.foldername\(name\)\)\[2\]/i);
  assert.match(sql,/revoke all on public\.legal_documents from public, anon, authenticated/i);
  assert.match(sql,/create policy "student reads own coaching sessions"[\s\S]*student_id=\(select auth\.uid\(\)\)/i);
  const rls=await readFile(new URL('../supabase/tests/my_progress_training_rls.test.sql',import.meta.url),'utf8');
  assert.match(rls,/coach note reads stop immediately after relationship revocation/);
  assert.match(rls,/observation revocation blocks subsequent writes/);
  assert.match(rls,/student retains own appointment history after revoking coach/);
});

test('account data adapter refuses non-TEST builds before making a request',()=>{
  const script=`globalThis.__VH_ENV__='production';globalThis.__SUPABASE_URL__='https://production.example.supabase.co';globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_unit_test_key';let calls=0;globalThis.fetch=async()=>{calls++;return Response.json([])};const mod=await import('./src/my-progress/training-data.js');try{await mod.loadTrainingAccount('user-1');process.exit(2)}catch(error){if(error.code!=='TRAINING_TEST_ONLY'||calls!==0)process.exit(3);console.log('Production guard passed')}`;
  const output=execFileSync(process.execPath,['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','--input-type=module','-e',script],{cwd:process.cwd(),encoding:'utf8'});
  assert.match(output,/Production guard passed/);
});

test('physical results retain actual equipment in climber and coach flows',async()=>{
  const training=await readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8');
  const main=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  assert.ok(training.includes('name="equipment" maxlength="1000" required'));
  assert.ok(training.includes("equipment:fd.get('equipment').trim()"));
  assert.ok(training.includes("r.equipment||''"));
  assert.ok(main.includes('name="equipment" maxlength="1000" required'));
  assert.ok(main.includes("equipment:fd.get('equipment').trim()"));
});

test('demo/account persistence paths remain isolated',async()=>{
  const source=await readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8');
  const adapter=await readFile(new URL('../src/my-progress/training-data.js',import.meta.url),'utf8');
  const main=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  const client=await readFile(new URL('../src/my-progress/client.js',import.meta.url),'utf8');
  assert.match(source,/if\(activeMode==='account'\)return activeAccountData\|\|blank\(\)/);
  assert.match(source,/if\(activeMode==='account'\)throw new Error\('Use the Supabase training repository/);
  assert.doesNotMatch(adapter,/localStorage|sessionStorage/);
  assert.match(main,/session\.user\?\.id!==currentSession\?\.user\?\.id\)location\.reload\(\)/);
  assert.doesNotMatch(main,/startsWith\('sb-'\)|sessionStorage\.clear\(\)/);
  assert.match(client,/sb-\$\{new URL\(__SUPABASE_URL__\)\.hostname\.split\('\.'\)\[0\]\}-auth-token/);
});
