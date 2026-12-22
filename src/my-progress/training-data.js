import { supabase, supabaseEnvironment } from './client.js';

export class TrainingDataError extends Error {
  constructor(message, options={}) { super(message); this.name='TrainingDataError'; this.code=options.code||''; this.cause=options.cause; }
}
function requireSupportedEnvironment(){
  if(!['test','production'].includes(supabaseEnvironment)){
    throw new TrainingDataError('TRAINING_ENVIRONMENT_UNSUPPORTED',{code:'TRAINING_ENVIRONMENT_UNSUPPORTED'});
  }
}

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
  if(error?.code==='TRAINING_MIGRATION_PENDING') return 'Le schéma des évaluations, des protocoles ou des compétences Safety est incomplet dans le service configuré. Aucun enregistrement ne sera effectué tant que les migrations requises ne seront pas disponibles.';
  if(error?.code==='TRAINING_ENVIRONMENT_UNSUPPORTED') return 'La connexion à l’entraînement est indisponible dans cet environnement. Aucun accès aux données d’entraînement n’a été effectué.';
  if(error?.code==='TRAINING_ACCESS_DENIED') return 'Votre session ou les autorisations de partage ne permettent pas cette opération. Vérifiez votre connexion et les autorisations accordées.';
  return 'Impossible de charger ou d’enregistrer ces données. Vérifiez votre connexion et réessayez.';
}

const fromResult=row=>({id:row.id,userId:row.user_id,testId:row.test_id,protocolLabel:row.protocol_version,value:Number(row.result_value),unit:row.result_unit,date:row.assessed_on,side:({left:'Gauche',right:'Droit',bilateral:'Bilatéral',not_applicable:''})[row.side]??'',attempt:row.attempt_number,bodyweight:row.bodyweight_kg,conditions:row.conditions,equipment:row.equipment,assistance:row.assistance,notes:row.notes,enteredBy:row.entered_by,enteredBySelf:row.entered_by===row.user_id,createdAt:row.created_at});
const fromReflection=row=>({id:row.id,date:row.assessed_on,questionnaireVersion:row.questionnaire_version,scores:row.scores,strength:row.strength_note||'',growth:row.growth_note||'',note:row.personal_note||'',enteredBy:row.entered_by,createdAt:row.created_at});
const fromObservation=row=>({id:row.id,date:row.observed_on,domain:row.domain,observation:row.observation,nextFocus:row.next_focus||'',coachId:row.coach_id,createdAt:row.created_at});
const fromSafetyObservation=row=>({id:row.id,userId:row.user_id,coachId:row.coach_id,contextId:row.context_id,competencyId:row.competency_id,date:row.observed_on,evidenceStatus:row.evidence_status,observedLevel:row.observed_level===null?null:Number(row.observed_level),setting:row.setting||'',observation:row.observation,nextFocus:row.next_focus||'',createdAt:row.created_at});
const fromSafetyPermission=row=>({userId:row.user_id,contextId:row.context_id,competencyId:row.competency_id,allowCoachObservation:!!row.allow_coach_observation,expiresAt:row.expires_at||null,updatedAt:row.updated_at});
function isRealCalendarDate(value){
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value||''));
  if(!match)return false;
  const [year,month,day]=match.slice(1).map(Number);
  const date=new Date(Date.UTC(year,month-1,day));
  return date.getUTCFullYear()===year&&date.getUTCMonth()+1===month&&date.getUTCDate()===day;
}

export async function loadTrainingAccount(userId) {
  requireSupportedEnvironment();
  const [catalogResult,resultsResult,reflectionsResult,observationsResult,consentResult,safetyObservationsResult,safetyPermissionsResult] = await Promise.all([
    supabase.from('training_test_protocol_versions').select('test_id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions,is_current,captured_at').order('captured_at',{ascending:false}).order('category').order('name'),
    supabase.from('training_test_results').select('*').eq('user_id',userId).order('assessed_on',{ascending:false}).limit(300),
    supabase.from('training_self_assessments').select('*').eq('user_id',userId).order('assessed_on',{ascending:false}).limit(100),
    supabase.from('training_coach_observations').select('*').eq('user_id',userId).order('observed_on',{ascending:false}).limit(100),
    supabase.from('training_data_consents').select('*').eq('user_id',userId).maybeSingle(),
    supabase.from('training_safety_competency_observations').select('*').eq('user_id',userId).order('observed_on',{ascending:false}).limit(200),
    supabase.from('training_safety_competency_permissions').select('*').eq('user_id',userId).order('context_id').order('competency_id'),
  ]);
  return {
    catalog:(check(catalogResult)||[]).map(row=>({id:row.test_id,category:row.category,name:row.name,capacity:row.capacity,unit:row.unit,status:row.status,level:row.evidence_level,source:row.source_url,equipment:row.equipment,protocol:row.protocol_steps,version:row.protocol_version,caution:row.precautions,isCurrent:row.is_current===true,capturedAt:row.captured_at,published:true})),
    results:(check(resultsResult)||[]).map(fromResult),
    reflections:(check(reflectionsResult)||[]).map(fromReflection),
    coachNotes:(check(observationsResult)||[]).map(fromObservation),
    safetyObservations:(check(safetyObservationsResult)||[]).map(fromSafetyObservation),
    safetyPermissions:(check(safetyPermissionsResult)||[]).map(fromSafetyPermission),
    sharing:(()=>{const row=check(consentResult);return {results:!!row?.share_test_results,reflections:!!row?.share_self_assessments,observations:!!row?.allow_coach_observations};})(),
  };
}

export async function loadTrainingCatalog(){
  requireSupportedEnvironment();
  const result=await supabase.from('training_test_protocol_versions').select('test_id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions').eq('is_current',true).order('category').order('name');
  return (check(result)||[]).map(row=>({id:row.test_id,category:row.category,name:row.name,capacity:row.capacity,unit:row.unit,status:row.status,level:row.evidence_level,source:row.source_url,equipment:row.equipment,protocol:row.protocol_steps,version:row.protocol_version,caution:row.precautions,published:true}));
}

function dbSide(value){return ({Gauche:'left',Droit:'right',Bilatéral:'bilateral','':'not_applicable'})[value]||'not_applicable';}
function resultPayload(userId,actorId,row){return {user_id:userId,test_id:row.testId,protocol_version:row.protocolLabel,result_value:Number(row.value),result_unit:row.unit,assessed_on:row.date,side:dbSide(row.side),attempt_number:Number(row.attempt||1),bodyweight_kg:row.bodyweight?Number(row.bodyweight):null,conditions:String(row.conditions||'').trim(),equipment:row.equipment||null,assistance:row.assistance||null,notes:row.notes||null,entered_by:actorId};}

export async function insertTrainingResult(userId,actorId,row){requireSupportedEnvironment();return check(await supabase.from('training_test_results').insert(resultPayload(userId,actorId,row)).select('*').single()).id;}
export async function updateTrainingResult(id,userId,row){requireSupportedEnvironment();const {entered_by,...payload}=resultPayload(userId,userId,row);return requireRow(check(await supabase.from('training_test_results').update(payload).eq('id',id).eq('user_id',userId).select('id').single()));}
export async function deleteTrainingResult(id,userId){requireSupportedEnvironment();requireDeleted(check(await supabase.from('training_test_results').delete().eq('id',id).eq('user_id',userId).select('id')));}

function reflectionPayload(userId,row){return {user_id:userId,assessed_on:row.date,questionnaire_version:row.questionnaireVersion,scores:row.scores,strength_note:row.strength||null,growth_note:row.growth||null,personal_note:row.note||null,entered_by:userId};}
export async function insertSelfAssessment(userId,row){requireSupportedEnvironment();return check(await supabase.from('training_self_assessments').insert(reflectionPayload(userId,row)).select('id').single());}
export async function updateSelfAssessment(id,userId,row){requireSupportedEnvironment();return requireRow(check(await supabase.from('training_self_assessments').update(reflectionPayload(userId,row)).eq('id',id).eq('user_id',userId).select('id').single()));}
export async function deleteSelfAssessment(id,userId){requireSupportedEnvironment();requireDeleted(check(await supabase.from('training_self_assessments').delete().eq('id',id).eq('user_id',userId).select('id')));}

export async function saveTrainingConsent(userId,category,value){
  requireSupportedEnvironment();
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

export async function saveSafetyCompetencyPermission(userId,contextId,competencyId,allowed,expiresAt=null){
  requireSupportedEnvironment();
  if(typeof userId!=='string'||!userId.trim()||typeof contextId!=='string'||!contextId.trim()||typeof competencyId!=='string'||!competencyId.trim()) throw new TypeError('A user, context and competency are required');
  if(typeof allowed!=='boolean') throw new TypeError('The observation permission must be boolean');
  const expiry=expiresAt==null||expiresAt===''?null:new Date(expiresAt);
  if(expiry&&!Number.isFinite(expiry.getTime())) throw new TypeError('The permission expiry must be a valid date');
  const payload={user_id:userId,context_id:contextId,competency_id:competencyId,allow_coach_observation:allowed,expires_at:expiry?.toISOString()||null,updated_at:new Date().toISOString()};
  const result=await supabase.from('training_safety_competency_permissions').upsert(payload,{onConflict:'user_id,context_id,competency_id'}).select('*').single();
  return fromSafetyPermission(requireRow(check(result)));
}

export async function insertSafetyCompetencyObservation(userId,coachId,row){
  requireSupportedEnvironment();
  if(typeof userId!=='string'||!userId.trim()||typeof coachId!=='string'||!coachId.trim()) throw new TypeError('A user and instructor are required');
  if(!row||typeof row.contextId!=='string'||!row.contextId.trim()||typeof row.competencyId!=='string'||!row.competencyId.trim()) throw new TypeError('A Safety context and competency are required');
  if(!isRealCalendarDate(row.date)) throw new TypeError('A valid observation date is required');
  if(!['observed','insufficient_evidence'].includes(row.evidenceStatus)) throw new TypeError('The evidence status is invalid');
  const level=row.observedLevel==null||row.observedLevel===''?null:Number(row.observedLevel);
  if(row.evidenceStatus==='observed'&&(!Number.isInteger(level)||level<1||level>4)) throw new TypeError('An observed level between 1 and 4 is required');
  if(row.evidenceStatus==='insufficient_evidence'&&level!==null) throw new TypeError('An insufficient-evidence record cannot contain an observed level');
  const observation=String(row.observation||'').trim(), nextFocus=String(row.nextFocus||'').trim(), setting=String(row.setting||'').trim();
  if(!observation||observation.length>3000||nextFocus.length>1000||setting.length>500) throw new TypeError('The observation text is missing or exceeds its limit');
  const payload={user_id:userId,coach_id:coachId,context_id:row.contextId,competency_id:row.competencyId,observed_on:row.date,evidence_status:row.evidenceStatus,observed_level:level,setting:setting||null,observation,next_focus:nextFocus||null};
  return fromSafetyObservation(requireRow(check(await supabase.from('training_safety_competency_observations').insert(payload).select('*').single())));
}

export async function loadCoachTraining(students){
  requireSupportedEnvironment();
  const result=[];
  for(const relation of students){
    const consentQ=await supabase.from('training_data_consents').select('share_test_results,share_self_assessments,allow_coach_observations').eq('user_id',relation.student_id).maybeSingle();
    const consent=check(consentQ)||{};
    const reads=[];
    if(consent.share_test_results) reads.push(supabase.from('training_test_results').select('*').eq('user_id',relation.student_id).order('assessed_on',{ascending:false}).limit(100).then(q=>['results',check(q)]));
    if(consent.share_self_assessments) reads.push(supabase.from('training_self_assessments').select('*').eq('user_id',relation.student_id).order('assessed_on',{ascending:false}).limit(50).then(q=>['reflections',check(q)]));
    if(consent.allow_coach_observations){
      reads.push(supabase.from('training_coach_observations').select('*').eq('user_id',relation.student_id).order('observed_on',{ascending:false}).limit(50).then(q=>['observations',check(q)]));
      reads.push(supabase.from('training_safety_competency_permissions').select('*').eq('user_id',relation.student_id).order('context_id').order('competency_id').then(q=>['safetyPermissions',check(q)]));
      reads.push(supabase.from('training_safety_competency_observations').select('*').eq('user_id',relation.student_id).order('observed_on',{ascending:false}).limit(200).then(q=>['safetyObservations',check(q)]));
    }
    const data=Object.fromEntries(await Promise.all(reads));
    result.push({studentId:relation.student_id,consent,results:(data.results||[]).map(fromResult),reflections:(data.reflections||[]).map(fromReflection),observations:(data.observations||[]).map(fromObservation),safetyPermissions:(data.safetyPermissions||[]).map(fromSafetyPermission),safetyObservations:(data.safetyObservations||[]).map(fromSafetyObservation)});
  }
  return result;
}

export async function insertCoachObservation(userId,coachId,row){
  requireSupportedEnvironment();
  return check(await supabase.from('training_coach_observations').insert({user_id:userId,coach_id:coachId,observed_on:row.date,domain:row.domain,observation:row.observation.trim(),next_focus:row.nextFocus.trim()||null}).select('id').single());
}
