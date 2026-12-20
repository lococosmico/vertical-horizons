import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.__VH_ENV__='production';
globalThis.__SUPABASE_URL__='https://production-project.supabase.co';
globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_test_key';
let activities=[];
let inserted=null;
globalThis.fetch=async(input,init={})=>{
  const url=new URL(String(input));
  const table=url.pathname.split('/').at(-1);
  if(table==='activities'&&init.method==='POST'){
    inserted=JSON.parse(init.body);
    return Response.json({id:'session-1'}, {status:201,headers:{'Content-Type':'application/json'}});
  }
  if(table==='activities')return Response.json(activities,{status:200,headers:{'Content-Type':'application/json','Content-Range':'0-'+Math.max(0,activities.length-1)+'/'+activities.length}});
  return Response.json([], {status:200,headers:{'Content-Type':'application/json','Content-Range':'0-0/0'}});
};
const coach=await import('../src/my-progress/training-coach.js');

test('builds a private, structured bouldering session and does not invent missing measures',()=>{
  const payload=coach.buildTrainingSessionPayload('user-1',{
    date:'2026-12-19',activity_type:'bouldering',easy_problems_count:'4',flash_grade:'7A',
    project_grade:'7B+',project_attempts:'8',project_result:'not_completed',
    project_last_move:'Último movimiento no conseguido',duration_minutes:'',rpe:'',fatigue_before:'',finger_pain:'',other_pain:''
  });
  assert.equal(payload.user_id,'user-1');
  assert.equal(payload.activity_type,'bouldering');
  assert.equal(payload.duration_minutes,null);
  assert.equal(payload.perceived_effort,null);
  assert.equal(payload.details.training_coach.easy_problems_count,4);
  assert.equal(payload.details.training_coach.flash_grade,'7A');
  assert.equal(payload.details.training_coach.project_grade,'7B+');
  assert.equal(payload.details.training_coach.project_attempts,8);
  assert.equal(payload.details.training_coach.project_result,'not_completed');
  assert.equal(payload.details.training_coach.metrics.rpe,null);
  assert.match(payload.description,/7A/);
  assert.match(payload.description,/7B\+/);
  assert.throws(()=>coach.buildTrainingSessionPayload('user-1',{date:'2026-02-30'}),/Choisissez une date valide/);
});

test('renders a dedicated history card for structured sessions',async()=>{
  activities=[{id:'s1',title:'Séance de bloc',activity_type:'bouldering',activity_date:'2026-12-19T11:00:00+01:00',details:{training_coach:{version:1,easy_problems_count:4,flash_grade:'7A',project_grade:'7B+',project_attempts:8,project_last_move:'Dernier mouvement non réussi'}},description:'4 faciles · 7A flash · 7B+ travaillé'}];
  const html=await coach.renderTrainingCoach('user-1');
  assert.match(html,/Training Coach/);
  assert.match(html,/7A flash/);
  assert.match(html,/7B\+ · 8 essais/);
  assert.match(html,/Durée · minutes/);
  activities=[];
});

test('persists a session through the signed-in Supabase client with account ownership',async()=>{
  const id=await coach.saveTrainingCoachSession('user-1',{date:'2026-12-19',activity_type:'bouldering',easy_problems_count:'4',flash_grade:'7A',project_grade:'7B+',project_attempts:'8',project_result:'not_completed'});
  assert.equal(id,'session-1');
  assert.equal(inserted.user_id,'user-1');
  assert.equal(inserted.details.training_coach.project_attempts,8);
});
