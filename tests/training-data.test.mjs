import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const requests=[];
const seed={
  training_test_protocol_versions:[
    {test_id:'finger',category:'doigts',name:'Finger test',capacity:'Force',unit:'kg',status:'Exploratoire',evidence_level:'Limité',source_url:null,equipment:'Réglette',protocol_steps:['Étape 1'],protocol_version:'1.0',precautions:'Arrêter si douleur',is_current:true,captured_at:'2026-11-01T10:00:00Z'},
    {test_id:'finger',category:'doigts',name:'Finger test old',capacity:'Force',unit:'kg',status:'Ancien',evidence_level:'Limité',source_url:null,equipment:'Réglette',protocol_steps:['Étape précédente'],protocol_version:'0.9',precautions:'Arrêter si douleur',is_current:false,captured_at:'2026-10-01T10:00:00Z'}
  ],
  training_test_results:[{id:'r1',user_id:'user-1',test_id:'finger',protocol_version:'1.0',result_value:42,result_unit:'kg',assessed_on:'2026-11-01',side:'left',attempt_number:2,bodyweight_kg:60,conditions:'edge 20 mm',equipment:'rung',assistance:'Corde',notes:'ok',entered_by:'coach-9',created_at:'2026-11-01T10:00:00Z'}],
  training_self_assessments:[{id:'s1',user_id:'user-1',assessed_on:'2026-11-02',questionnaire_version:'vh-reflection-1.0',scores:{'Mental-0':4},strength_note:'steady',growth_note:null,personal_note:null,entered_by:'user-1',created_at:'2026-11-02T10:00:00Z'}],
  training_coach_observations:[],
  training_safety_competency_observations:[{id:'so1',user_id:'user-1',coach_id:'coach-1',context_id:'indoor',competency_id:'indoor-belay-second',observed_on:'2026-11-03',evidence_status:'observed',observed_level:2,setting:'Salle',observation:'Contrôle croisé réalisé sans rappel.',next_focus:'Fluidifier la communication',created_at:'2026-11-03T10:00:00Z'}],
  training_safety_competency_permissions:[{user_id:'user-1',context_id:'indoor',competency_id:'indoor-belay-second',allow_coach_observation:true,expires_at:'2026-12-31T23:59:59.000Z',updated_at:'2026-11-03T10:00:00Z'}],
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
  if(table==='training_safety_competency_permissions'&&init.method==='POST')return Response.json(payload,{status:201,headers:{'Content-Type':'application/json'}});
  if(table==='training_safety_competency_observations'&&init.method==='POST')return Response.json({id:'so2',created_at:'2026-11-04T10:00:00Z',...payload},{status:201,headers:{'Content-Type':'application/json'}});
  return Response.json(seed[table]||[],{status:200,headers:{'Content-Type':'application/json','Content-Range':'0-0/1'}});
};

const data=await import('../src/my-progress/training-data.js');

test('loads versioned catalog and account datasets from Supabase without using demo storage',async()=>{
  const account=await data.loadTrainingAccount('user-1');
  assert.equal(account.catalog.length,2,'all protocol snapshots must remain available for historical results');
  assert.equal(account.catalog[0].version,'1.0');
  assert.equal(account.catalog[0].isCurrent,true);
  assert.equal(account.catalog[0].capturedAt,'2026-11-01T10:00:00Z');
  assert.equal(account.catalog[1].version,'0.9');
  assert.equal(account.catalog[1].isCurrent,false);
  assert.deepEqual(account.catalog[0].protocol,['Étape 1']);
  const catalogRequest=requests.find(request=>request.url.pathname.endsWith('/training_test_protocol_versions'));
  assert.ok(catalogRequest);
  assert.equal(catalogRequest.url.searchParams.has('is_current'),false);
  assert.equal(account.results[0].value,42);
  assert.equal(account.results[0].side,'Gauche');
  assert.equal(account.results[0].enteredBySelf,false);
  assert.equal(account.results[0].assistance,'Corde');
  assert.deepEqual({date:account.results[0].date,unit:account.results[0].unit,attempt:account.results[0].attempt,bodyweight:account.results[0].bodyweight,conditions:account.results[0].conditions,equipment:account.results[0].equipment,notes:account.results[0].notes,author:account.results[0].enteredBy},{date:'2026-11-01',unit:'kg',attempt:2,bodyweight:60,conditions:'edge 20 mm',equipment:'rung',notes:'ok',author:'coach-9'});
  assert.equal(account.reflections[0].questionnaireVersion,'vh-reflection-1.0');
  assert.deepEqual(account.sharing,{results:false,reflections:false,observations:false});
  assert.deepEqual(account.safetyPermissions[0],{userId:'user-1',contextId:'indoor',competencyId:'indoor-belay-second',allowCoachObservation:true,expiresAt:'2026-12-31T23:59:59.000Z',updatedAt:'2026-11-03T10:00:00Z'});
  assert.deepEqual({context:account.safetyObservations[0].contextId,competency:account.safetyObservations[0].competencyId,status:account.safetyObservations[0].evidenceStatus,level:account.safetyObservations[0].observedLevel,author:account.safetyObservations[0].coachId},{context:'indoor',competency:'indoor-belay-second',status:'observed',level:2,author:'coach-1'});
  assert.equal(requests.length,7);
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
  seed.training_data_consents[0].allow_coach_observations=true;
  requests.length=0;
  const withSafety=await data.loadCoachTraining([{student_id:'user-1'}]);
  assert.deepEqual(new Set(requests.map(r=>r.url.pathname.split('/').at(-1))),new Set(['training_data_consents','training_coach_observations','training_safety_competency_permissions','training_safety_competency_observations']));
  assert.equal(withSafety[0].safetyPermissions[0].competencyId,'indoor-belay-second');
  assert.equal(withSafety[0].safetyObservations[0].observedLevel,2);
  seed.training_data_consents[0].allow_coach_observations=false;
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
  const migrationMessage=data.trainingErrorMessage({code:'TRAINING_MIGRATION_PENDING'});
  assert.match(migrationMessage,/schéma des évaluations/i);
  assert.doesNotMatch(migrationMessage,/Supabase TEST/);
  assert.equal(data.trainingErrorMessage({code:'TRAINING_ACCESS_DENIED'}).includes('autorisations'),true);
  assert.equal(data.trainingErrorMessage({code:'OTHER'}).includes('test-project'),false);
});

test('assistance field is included in training result payload POST',async()=>{
  requests.length=0;
  await data.insertTrainingResult('user-1','user-1',{testId:'squat-une-jambe',protocolLabel:'1.0',value:5,unit:'répétitions',date:'2026-12-20',side:'Gauche',attempt:1,bodyweight:70,conditions:'Cible fixe · bras devant · 5 répétitions',equipment:'Banc stable',assistance:'Corde'});
  const inserted=JSON.parse(requests.at(-1).body);
  assert.equal(inserted.assistance,'Corde');
  assert.equal(requests.length,1);
  assert.match(requests[0].url.pathname,/training_test_results/);
  assert.equal(requests[0].method,'POST');
});

test('assistance field is included in training result payload PATCH',async()=>{
  requests.length=0;
  await data.updateTrainingResult('r1','user-1',{testId:'squat-une-jambe',protocolLabel:'1.0',value:5,unit:'répétitions',date:'2026-12-20',side:'Gauche',attempt:1,bodyweight:70,conditions:'Cible fixe · bras devant · 5 répétitions',equipment:'Banc stable',assistance:'Élastique'});
  const updated=JSON.parse(requests.at(-1).body);
  assert.equal(updated.assistance,'Élastique');
  assert.equal(requests.at(-1).method,'PATCH');
});

test('migration adds assistance column safely',async()=>{
  const sql=await readFile(new URL('../supabase/migrations/202612220000_add_assistance_column.sql',import.meta.url),'utf8');
  assert.match(sql,/alter table public\.training_test_results\s+add column if not exists assistance text/i);
  assert.match(sql,/char_length\(assistance\) <= 200/i);
  assert.match(sql,/comment on column/i);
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
  assert.match(rls,/coach can read only currently permitted Safety competency observations/);
  assert.match(rls,/coach cannot insert Safety observation without competency permission/);
  assert.match(rls,/Safety observations are append-only/);
  assert.match(rls,/student retains own Safety observation history after revoking coach/);
  assert.match(rls,/student retains own appointment history after revoking coach/);
});


test('safety permission updates are scoped to one competency and can expire',async()=>{
  requests.length=0;
  const saved=await data.saveSafetyCompetencyPermission('user-1','indoor','indoor-belay-second',true,'2026-12-31T23:59:59Z');
  const request=requests.at(-1),payload=JSON.parse(request.body);
  assert.equal(request.method,'POST');
  assert.match(request.url.pathname,/training_safety_competency_permissions/);
  assert.equal(payload.user_id,'user-1');
  assert.equal(payload.context_id,'indoor');
  assert.equal(payload.competency_id,'indoor-belay-second');
  assert.equal(payload.allow_coach_observation,true);
  assert.equal(payload.expires_at,'2026-12-31T23:59:59.000Z');
  assert.equal(saved.allowCoachObservation,true);
  await assert.rejects(()=>data.saveSafetyCompetencyPermission('user-1','indoor','indoor-belay-second','true'),TypeError);
});

test('safety observations keep instructor evidence separate and enforce evidence status',async()=>{
  requests.length=0;
  const saved=await data.insertSafetyCompetencyObservation('user-1','coach-1',{
    contextId:'indoor',competencyId:'indoor-belay-second',date:'2026-11-04',
    evidenceStatus:'observed',observedLevel:3,setting:'Salle principale',
    observation:'Contrôle mutuel complet et communication claire.',nextFocus:'Gagner en fluidité'
  });
  const payload=JSON.parse(requests.at(-1).body);
  assert.equal(requests.at(-1).method,'POST');
  assert.equal(payload.user_id,'user-1');
  assert.equal(payload.coach_id,'coach-1');
  assert.equal(payload.context_id,'indoor');
  assert.equal(payload.competency_id,'indoor-belay-second');
  assert.equal(payload.evidence_status,'observed');
  assert.equal(payload.observed_level,3);
  assert.equal(saved.observedLevel,3);
  await data.insertSafetyCompetencyObservation('user-1','coach-1',{
    contextId:'indoor',competencyId:'indoor-checks',date:'2026-11-04',
    evidenceStatus:'insufficient_evidence',observedLevel:null,
    observation:'La tâche n’a pas été observée suffisamment longtemps.'
  });
  assert.equal(JSON.parse(requests.at(-1).body).observed_level,null);
  await assert.rejects(()=>data.insertSafetyCompetencyObservation('user-1','coach-1',{
    contextId:'indoor',competencyId:'indoor-checks',date:'2026-11-04',
    evidenceStatus:'observed',observedLevel:null,observation:'No se observó.'
  }),TypeError);
  await assert.rejects(()=>data.insertSafetyCompetencyObservation('user-1','coach-1',{
    contextId:'indoor',competencyId:'indoor-checks',date:'2026-11-04',
    evidenceStatus:'insufficient_evidence',observedLevel:2,observation:'Contradictorio.'
  }),TypeError);
  await assert.rejects(()=>data.insertSafetyCompetencyObservation('user-1','coach-1',{
    contextId:'indoor',competencyId:'indoor-checks',date:'2026-02-31',
    evidenceStatus:'observed',observedLevel:2,observation:'Fecha de calendario inexistente.'
  }),TypeError);
});

test('Safety migration defines per-competency, expiring permissions and append-only observations',async()=>{
  const sql=await readFile(new URL('../supabase/migrations/202612060001_safety_competency_observations.sql',import.meta.url),'utf8');
  for(const table of ['training_safety_competency_catalog','training_safety_competency_permissions','training_safety_competency_observations'])assert.match(sql,new RegExp(`alter table public\\.${table} enable row level security`));
  assert.ok(sql.includes('primary key (user_id, context_id, competency_id)'));
  assert.ok(sql.includes('p.expires_at > now()'));
  assert.ok(sql.includes('c.allow_coach_observations'));
  assert.ok(sql.includes("evidence_status in ('observed','insufficient_evidence')"));
  assert.ok(sql.includes('grant select, insert on public.training_safety_competency_observations'));
  assert.doesNotMatch(sql,/grant [^;]*(update|delete)[^;]*training_safety_competency_observations/i);
  assert.match(sql,/Append-only instructor observations/i);
  const training=await readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8');
  const ids=[...training.matchAll(/\['(indoor-[a-z-]+|outdoor-[a-z-]+|multi-[a-z-]+|trad-[a-z-]+|boulder-[a-z-]+)'/g)].map(match=>match[1]);
  for(const id of ids)assert.ok(sql.includes(`'${id}'`),`SQL catalog must include ${id}`);
  assert.equal(new Set(ids).size,26);
});

test('account data adapter accepts PRODUCTION and TEST builds, but blocks unknown environments',()=>{
  const productionScript=`globalThis.__VH_ENV__='production';globalThis.__SUPABASE_URL__='https://khrzxyvkxhqagwxqxnqp.supabase.co';globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_unit_test_key';let calls=0;const hosts=[];globalThis.fetch=async(input)=>{calls++;hosts.push(new URL(String(input)).hostname);return Response.json([])};const mod=await import('./src/my-progress/training-data.js');const account=await mod.loadTrainingAccount('user-1');if(calls!==7||account.results.length!==0||hosts.some(host=>host!=='khrzxyvkxhqagwxqxnqp.supabase.co'))process.exit(2);console.log('Production account adapter passed')`;
  const productionOutput=execFileSync(process.execPath,['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','--input-type=module','-e',productionScript],{cwd:process.cwd(),encoding:'utf8'});
  assert.match(productionOutput,/Production account adapter passed/);
  const unknownScript=`globalThis.__VH_ENV__='unknown';globalThis.__SUPABASE_URL__='https://unknown.example.supabase.co';globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_unit_test_key';let calls=0;globalThis.fetch=async()=>{calls++;return Response.json([])};const mod=await import('./src/my-progress/training-data.js');try{await mod.loadTrainingAccount('user-1');process.exit(2)}catch(error){if(error.code!=='TRAINING_ENVIRONMENT_UNSUPPORTED'||calls!==0)process.exit(3);console.log('Unknown environment blocked')}`;
  const unknownOutput=execFileSync(process.execPath,['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','--input-type=module','-e',unknownScript],{cwd:process.cwd(),encoding:'utf8'});
  assert.match(unknownOutput,/Unknown environment blocked/);
});

test('physical results retain actual equipment in climber and coach flows',async()=>{
  const training=await readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8');
  const main=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  assert.ok(training.includes('<select name="equipment">'));
  assert.ok(training.includes('<select name="conditions" required>'));
  assert.ok(training.includes("equipment:fd.get('equipment').trim()"));
  assert.ok(training.includes("t.bodyweightRequired?'required':''"));
  assert.ok(training.includes("r.equipment||''"));
  assert.ok(main.includes('id="coach-training-equipment" name="equipment"'));
  assert.ok(main.includes("equipment:fd.get('equipment')"));
  assert.ok(main.includes("data-bodyweight-required=\"'+(test.bodyweightRequired?'true':'false')+'\""));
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


test('coach Safety panel lists only active permitted competencies and uses append-only structured observation writes',async()=>{
  const main=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  assert.match(main,/id="coach-safety-observation-form"/);
  assert.match(main,/shared\.safetyPermissions/);
  assert.match(main,/item\.allowCoachObservation&&\(!item\.expiresAt\|\|Date\.parse\(item\.expiresAt\)>Date\.now\(\)\)/);
  assert.match(main,/id="coach-safety-evidence-status"/);
  assert.match(main,/insertSafetyCompetencyObservation/);
  assert.match(main,/coach-safety-level-field/);
});
