import { supabase, supabaseEnvironment } from './client.js';

export class TrainingDataError extends Error {
  constructor(message, options={}) { super(message); this.name='TrainingDataError'; this.code=options.code||''; this.cause=options.cause; }
}
function requireTestEnvironment(){if(!['test','production'].includes(supabaseEnvironment))throw new TrainingDataError('TRAINING_ENVIRONMENT_UNAVAILABLE',{code:'TRAINING_ENVIRONMENT_UNAVAILABLE'});}

function check(result) {
  if (!result?.error) return result?.data;
  const error=result.error;
  if (['PGRST205','42P01','PGRST204'].includes(error.code) || /relation .* does not exist|could not find the table/i.test(error.message||'')) {
    throw new TrainingDataError('TRAINING_MIGRATION_PENDING',{code:'TRAINING_MIGRATION_PENDING',cause:error});
  }
  if (error.code==='42501'||error.code==='PGRST301'||error.status===401||error.status===403) {
    throw new TrainingDataError('TRAINING_ACCESS_DENIED',{code:'TRAINING_ACCESS_DENIED',cause:error});
  }
  if (error.code==='PGRST116') return null;
  throw new TrainingDataError('TRAINING_REQUEST_FAILED',{code:error.code||'TRAINING_REQUEST_FAILED',cause:error});
}
function requireRow(data){if(!data)throw new TrainingDataError('TRAINING_ACCESS_DENIED',{code:'TRAINING_ACCESS_DENIED'});return data;}
function requireDeleted(data){if(!data?.length)throw new TrainingDataError('TRAINING_ACCESS_DENIED',{code:'TRAINING_ACCESS_DENIED'});}

export function trainingErrorMessage(error) {
  if(error?.code==='TRAINING_MIGRATION_PENDING') return 'Les tables Entraînement ne sont pas encore installées sur Supabase TEST. La migration locale 202611240003 doit être revue puis appliquée par un administrateur. Vos données de démonstration restent séparées.';
  if(error?.code==='TRAINING_TEST_ONLY') return 'La connexion au compte d’entraînement est activée uniquement dans le build TEST. Aucun accès aux données d’entraînement n’a été effectué.';
  if(error?.code==='TRAINING_ACCESS_DENIED') return 'Votre session ou les autorisations de partage ne permettent pas cette opération. Vérifiez votre connexion et les autorisations accordées.';
  return 'Impossible de charger ou d’enregistrer ces données. Vérifiez votre connexion et réessayez.';
}

const fromResult=row=>({id:row.id,userId:row.user_id,testId:row.test_id,protocolLabel:row.protocol_version,value:Number(row.result_value),unit:row.result_unit,date:row.assessed_on,side:({left:'Gauche',right:'Droit',bilateral:'Bilatéral',not_applicable:''})[row.side]??'',attempt:row.attempt_number,bodyweight:row.bodyweight_kg,conditions:row.conditions,equipment:row.equipment,notes:row.notes,enteredBy:row.entered_by,enteredBySelf:row.entered_by===row.user_id,createdAt:row.created_at});
const fromReflection=row=>({id:row.id,date:row.assessed_on,questionnaireVersion:row.questionnaire_version,scores:row.scores,strength:row.strength_note||'',growth:row.growth_note||'',note:row.personal_note||'',enteredBy:row.entered_by,createdAt:row.created_at});
const fromObservation=row=>({id:row.id,date:row.observed_on,domain:row.domain,observation:row.observation,nextFocus:row.next_focus||'',coachId:row.coach_id,createdAt:row.created_at});

export async function loadTrainingAccount(userId) {
  requireTestEnvironment();
  const [catalogResult,resultsResult,reflectionsResult,observationsResult,consentResult] = await Promise.all([
    supabase.from('training_test_protocol_versions').select('test_id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions').eq('is_current',true).order('category').order('name'),
    supabase.from('training_test_results').select('*').eq('user_id',userId).order('assessed_on',{ascending:false}).limit(300),
    supabase.from('training_self_assessments').select('*').eq('user_id',userId).order('assessed_on',{ascending:false}).limit(100),
    supabase.from('training_coach_observations').select('*').eq('user_id',userId).order('observed_on',{ascending:false}).limit(100),
    supabase.from('training_data_consents').select('*').eq('user_id',userId).maybeSingle(),
  ]);
  return {
    catalog:(check(catalogResult)||[]).map(row=>({id:row.test_id,category:row.category,name:row.name,capacity:row.capacity,unit:row.unit,status:row.status,level:row.evidence_level,source:row.source_url,equipment:row.equipment,protocol:row.protocol_steps,version:row.protocol_version,caution:row.precautions,published:true})),
    results:(check(resultsResult)||[]).map(fromResult),
    reflections:(check(reflectionsResult)||[]).map(fromReflection),
    coachNotes:(check(observationsResult)||[]).map(fromObservation),
    sharing:(()=>{const row=check(consentResult);return {results:!!row?.share_test_results,reflections:!!row?.share_self_assessments,observations:!!row?.allow_coach_observations};})(),
  };
}

export async function loadTrainingCatalog(){
  requireTestEnvironment();
  const result=await supabase.from('training_test_protocol_versions').select('test_id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions').eq('is_current',true).order('category').order('name');
  return (check(result)||[]).map(row=>({id:row.test_id,category:row.category,name:row.name,capacity:row.capacity,unit:row.unit,status:row.status,level:row.evidence_level,source:row.source_url,equipment:row.equipment,protocol:row.protocol_steps,version:row.protocol_version,caution:row.precautions,published:true}));
}

function dbSide(value){return ({Gauche:'left',Droit:'right',Bilatéral:'bilateral','':'not_applicable'})[value]||'not_applicable';}
function resultPayload(userId,actorId,row){return {user_id:userId,test_id:row.testId,protocol_version:row.protocolLabel,result_value:Number(row.value),result_unit:row.unit,assessed_on:row.date,side:dbSide(row.side),attempt_number:Number(row.attempt||1),bodyweight_kg:row.bodyweight?Number(row.bodyweight):null,conditions:String(row.conditions||'').trim(),equipment:row.equipment||null,notes:row.notes||null,entered_by:actorId};}

export async function insertTrainingResult(userId,actorId,row){requireTestEnvironment();return check(await supabase.from('training_test_results').insert(resultPayload(userId,actorId,row)).select('*').single()).id;}
export async function updateTrainingResult(id,userId,row){requireTestEnvironment();const {entered_by,...payload}=resultPayload(userId,userId,row);return requireRow(check(await supabase.from('training_test_results').update(payload).eq('id',id).eq('user_id',userId).select('id').single()));}
export async function deleteTrainingResult(id,userId){requireTestEnvironment();requireDeleted(check(await supabase.from('training_test_results').delete().eq('id',id).eq('user_id',userId).select('id')));}

function reflectionPayload(userId,row){return {user_id:userId,assessed_on:row.date,questionnaire_version:row.questionnaireVersion,scores:row.scores,strength_note:row.strength||null,growth_note:row.growth||null,personal_note:row.note||null,entered_by:userId};}
export async function insertSelfAssessment(userId,row){requireTestEnvironment();return check(await supabase.from('training_self_assessments').insert(reflectionPayload(userId,row)).select('id').single());}
export async function updateSelfAssessment(id,userId,row){requireTestEnvironment();return requireRow(check(await supabase.from('training_self_assessments').update(reflectionPayload(userId,row)).eq('id',id).eq('user_id',userId).select('id').single()));}
export async function deleteSelfAssessment(id,userId){requireTestEnvironment();requireDeleted(check(await supabase.from('training_self_assessments').delete().eq('id',id).eq('user_id',userId).select('id')));}

export async function saveTrainingConsent(userId,category,value){
  requireTestEnvironment();
  const column={results:'share_test_results',reflections:'share_self_assessments',observations:'allow_coach_observations'}[category];
  if(!column) throw new TypeError('Unknown training consent category');
  const update=()=>supabase.from('training_data_consents').update({[column]:!!value,updated_at:new Date().toISOString()}).eq('user_id',userId).select('user_id');
  const result=await update();
  if(result.error) check(result);
  if(!result.data?.length){
    const defaults={user_id:userId,[column]:!!value};
    const inserted=await supabase.from('training_data_consents').insert(defaults).select('user_id');
    if(inserted.error?.code==='23505') check(await update()); else check(inserted);
  }
}

export async function loadCoachTraining(students){
  requireTestEnvironment();
  const result=[];
  for(const relation of students){
    const consentQ=await supabase.from('training_data_consents').select('share_test_results,share_self_assessments,allow_coach_observations').eq('user_id',relation.student_id).maybeSingle();
    const consent=check(consentQ)||{};
    const reads=[];
    if(consent.share_test_results) reads.push(supabase.from('training_test_results').select('*').eq('user_id',relation.student_id).order('assessed_on',{ascending:false}).limit(100).then(q=>['results',check(q)]));
    if(consent.share_self_assessments) reads.push(supabase.from('training_self_assessments').select('*').eq('user_id',relation.student_id).order('assessed_on',{ascending:false}).limit(50).then(q=>['reflections',check(q)]));
    if(consent.allow_coach_observations) reads.push(supabase.from('training_coach_observations').select('*').eq('user_id',relation.student_id).order('observed_on',{ascending:false}).limit(50).then(q=>['observations',check(q)]));
    const data=Object.fromEntries(await Promise.all(reads));
    result.push({studentId:relation.student_id,consent,results:(data.results||[]).map(fromResult),reflections:(data.reflections||[]).map(fromReflection),observations:(data.observations||[]).map(fromObservation)});
  }
  return result;
}

export async function insertCoachObservation(userId,coachId,row){
  requireTestEnvironment();
  return check(await supabase.from('training_coach_observations').insert({user_id:userId,coach_id:coachId,observed_on:row.date,domain:row.domain,observation:row.observation.trim(),next_focus:row.nextFocus.trim()||null}).select('id').single());
}
