import { supabase } from './client.js';
import { toZurichIso, zurichDateInput } from './date-time.js';

const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel = value => value ? new Intl.DateTimeFormat('fr-CH',{dateStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(value)) : '—';
const typeLabels = { bouldering:'Bloc', sport_climbing:'Escalade sportive', outdoor_climbing:'Escalade en falaise', indoor_climbing:'Escalade en salle', climbing_training:'Entraînement spécifique' };

function optionalNumber(value,min,max){
  if(value==null||String(value).trim()==='')return null;
  const number=Number(value);
  if(!Number.isInteger(number)||number<min||number>max)throw new TypeError(`Une valeur comprise entre ${min} et ${max} est attendue.`);
  return number;
}
function optionalGrade(value){const grade=String(value||'').trim();if(grade.length>20)throw new TypeError('Le degré indiqué est trop long.');return grade||null;}
function validDate(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(value||'')))return false;
  const [year,month,day]=value.split('-').map(Number),date=new Date(Date.UTC(year,month-1,day));
  return date.getUTCFullYear()===year&&date.getUTCMonth()+1===month&&date.getUTCDate()===day;
}

export function buildTrainingSessionPayload(userId,values){
  if(!userId)throw new TypeError('Une session My Progress connectée est nécessaire.');
  const date=String(values.date||'');if(!validDate(date))throw new TypeError('Choisissez une date valide.');
  const activityType=String(values.activity_type||'bouldering');
  if(!Object.hasOwn(typeLabels,activityType))throw new TypeError('Choisissez un type de séance valide.');
  const easy=optionalNumber(values.easy_problems_count,0,200);
  const attempts=optionalNumber(values.project_attempts,0,999);
  const duration=optionalNumber(values.duration_minutes,0,1440);
  const rpe=optionalNumber(values.rpe,1,10);
  const fatigue=optionalNumber(values.fatigue_before,0,10);
  const fingerPain=optionalNumber(values.finger_pain,0,10);
  const otherPain=optionalNumber(values.other_pain,0,10);
  const flashGrade=optionalGrade(values.flash_grade);
  const projectGrade=optionalGrade(values.project_grade);
  const projectResult=values.project_result==='completed'?'completed':'not_completed';
  const lastMove=String(values.project_last_move||'').trim().slice(0,500)||null;
  const notes=String(values.notes||'').trim().slice(0,3000)||null;
  const title=String(values.title||'').trim().slice(0,160)||(`Séance de ${typeLabels[activityType].toLowerCase()}`);
  const location=String(values.location||'').trim().slice(0,240)||null;
  const outcome=[];
  if(easy!==null)outcome.push(`${easy} bloc(s) facile(s)`);
  if(flashGrade)outcome.push(`flash ${flashGrade}`);
  if(projectGrade)outcome.push(`${projectGrade} travaillé, ${attempts??'nombre d’essais non renseigné'} essai(s), ${projectResult==='completed'?'enchaîné':'non enchaîné'}`);
  if(lastMove)outcome.push(`mouvement restant : ${lastMove}`);
  const description=outcome.length?outcome.join(' · '):(notes||'Séance enregistrée dans Training Coach.');
  return {
    user_id:userId,
    title,
    activity_type:activityType,
    activity_date:toZurichIso(date+'T12:00'),
    location,
    duration_minutes:duration,
    intensity:null,
    perceived_effort:rpe,
    description,
    personal_notes:notes,
    details:{
      training_coach:{
        version:1,
        easy_problems_count:easy,
        flash_grade:flashGrade,
        project_grade:projectGrade,
        project_attempts:attempts,
        project_result:projectResult,
        project_last_move:lastMove,
        metrics:{rpe,fatigue_before:fatigue,finger_pain:fingerPain,other_pain:otherPain}
      }
    },
    status:'completed'
  };
}

async function loadSessions(userId){
  const {data,error}=await supabase.from('activities').select('id,title,activity_type,activity_date,location,duration_minutes,perceived_effort,description,personal_notes,details').eq('user_id',userId).contains('details',{training_coach:{version:1}}).order('activity_date',{ascending:false}).limit(100);
  if(error)throw error;
  return (data||[]).filter(row=>row.details?.training_coach?.version===1);
}
function sessionSummary(row){
  const detail=row.details?.training_coach||{};
  const tags=[];
  if(detail.easy_problems_count!==null&&detail.easy_problems_count!==undefined)tags.push(`${detail.easy_problems_count} faciles`);
  if(detail.flash_grade)tags.push(`${detail.flash_grade} flash`);
  if(detail.project_grade)tags.push(`${detail.project_grade} · ${detail.project_attempts??'—'} essais`);
  const extra=detail.project_last_move? `Mouvement restant : ${detail.project_last_move}.` : '';
  return `<article class="tc-session"><strong>${esc(row.title)}</strong><small>${dateLabel(row.activity_date)} · ${esc(typeLabels[row.activity_type]||row.activity_type)}${row.location?' · '+esc(row.location):''}${row.duration_minutes?' · '+row.duration_minutes+' min':''}</small><p>${esc(row.description||'Séance enregistrée.')}</p>${extra?`<p>${esc(extra)}</p>`:''}<div class="tc-session-tags">${tags.map(tag=>`<span>${esc(tag)}</span>`).join('')}${row.perceived_effort?`<span>RPE ${row.perceived_effort}/10</span>`:''}</div></article>`;
}

export async function renderTrainingCoach(userId){
  if(!userId)return '<section class="tc-module"><h1>Training Coach</h1><p>Connectez-vous à My Progress pour enregistrer vos séances.</p></section>';
  const sessions=await loadSessions(userId);
  const recent=sessions.filter(row=>Date.now()-Date.parse(row.activity_date)<=7*86400000);
  const measured=recent.filter(row=>Number(row.duration_minutes)>0&&Number(row.perceived_effort)>0);
  const load=measured.reduce((sum,row)=>sum+Number(row.duration_minutes)*Number(row.perceived_effort),0);
  const last=sessions[0];
  const note=last?.details?.training_coach?.project_attempts>=6
    ?'La dernière séance contient plusieurs essais sur un projet difficile. Considère-la comme un stimulus de qualité : pas besoin d’ajouter une autre charge intense de bloc ou de doigts le même jour. La prochaine séance exigeante dépendra surtout de la récupération, de la fatigue et des éventuelles douleurs.'
    :'Le suivi de charge deviendra plus fiable quand la durée, le RPE et la récupération seront renseignés sur plusieurs séances.';
  return `<section class="tc-module">
    <header class="tc-hero"><div><p class="tr-overline">VERTICAL HORIZONS · TRAINING COACH</p><h1>Le carnet qui s’adapte à tes séances.</h1><p>Un seul endroit pour noter tes séances, tes blocs flash, tes projets, les essais et tes sensations. Les données restent privées dans ton compte My Progress.</p></div><div class="tc-hero-stat"><strong>${sessions.length}</strong><span>séances Training Coach enregistrées</span></div></header>
    <div class="tc-stats"><div class="tc-stat"><span>Séances · 7 derniers jours</span><strong>${recent.length}</strong></div><div class="tc-stat"><span>Charge mesurée · 7 jours</span><strong>${measured.length?Math.round(load).toLocaleString('fr-CH')+' pts':'En collecte'}</strong></div><div class="tc-stat"><span>Dernière séance</span><strong>${last?dateLabel(last.activity_date):'—'}</strong></div></div>
    <p class="tc-insight">${esc(note)}</p>
    <div class="tc-layout">
      <section class="tc-card"><h2>Enregistrer une séance</h2><p class="tc-muted">Saisie rapide depuis le téléphone. Durée, effort et sensations restent facultatifs : mieux vaut une donnée manquante qu’une estimation inventée.</p>
        <form class="tc-form" id="training-coach-form">
          <label>Date<input type="date" name="date" required value="${zurichDateInput()}"></label>
          <label>Type de séance<select name="activity_type">${Object.entries(typeLabels).map(([value,label])=>`<option value="${value}" ${value==='bouldering'?'selected':''}>${label}</option>`).join('')}</select></label>
          <label class="tc-wide">Titre<input name="title" maxlength="160" placeholder="Séance de bloc"></label>
          <label>Lieu<input name="location" maxlength="240" placeholder="Facultatif"></label>
          <label>Durée · minutes<input type="number" name="duration_minutes" min="0" max="1440" step="5" inputmode="numeric" placeholder="Non renseignée"></label>
          <fieldset class="tc-fieldset"><legend>Résultats de bloc (facultatif)</legend>
            <label>Nombre de blocs faciles<input type="number" name="easy_problems_count" min="0" max="200" step="1" placeholder="Ex. 4"></label>
            <label>Degré du bloc flash<input name="flash_grade" maxlength="20" placeholder="Ex. 7A"></label>
            <label>Degré du projet travaillé<input name="project_grade" maxlength="20" placeholder="Ex. 7B+"></label>
            <label>Nombre d’essais sur le projet<input type="number" name="project_attempts" min="0" max="999" step="1" placeholder="Non renseigné"></label>
            <label>Résultat<select name="project_result"><option value="not_completed">Pas enchaîné</option><option value="completed">Enchaîné</option></select></label>
            <label class="tc-wide">Mouvement restant / observation<input name="project_last_move" maxlength="500" placeholder="Facultatif"></label>
          </fieldset>
          <fieldset class="tc-fieldset"><legend>Ressenti et récupération (facultatif)</legend>
            <label>Effort perçu · RPE<select name="rpe"><option value="">Non renseigné</option>${Array.from({length:10},(_,i)=>`<option value="${i+1}">${i+1}/10</option>`).join('')}</select></label>
            <label>Fatigue avant la séance<select name="fatigue_before"><option value="">Non renseignée</option>${Array.from({length:11},(_,i)=>`<option value="${i}">${i}/10</option>`).join('')}</select></label>
            <label>Gêne aux doigts<select name="finger_pain"><option value="">Non renseignée</option>${Array.from({length:11},(_,i)=>`<option value="${i}">${i}/10</option>`).join('')}</select></label>
            <label>Autre douleur<select name="other_pain"><option value="">Non renseignée</option>${Array.from({length:11},(_,i)=>`<option value="${i}">${i}/10</option>`).join('')}</select></label>
          </fieldset>
          <label class="tc-wide">Notes libres<textarea name="notes" maxlength="3000" placeholder="Sensations, qualité des essais, récupération, contexte…"></textarea></label>
          <button class="tc-submit" type="submit">Enregistrer dans mon carnet</button><p class="tc-message" id="tc-message" role="status" aria-live="polite"></p>
        </form>
      </section>
      <section class="tc-card"><h2>Historique des séances</h2><p class="tc-muted">Les données saisies ici sont synchronisées avec ton compte My Progress.</p>
        <div>${sessions.map(sessionSummary).join('')||'<p class="tc-empty">Aucune séance Training Coach pour le moment. La première apparaîtra ici après l’enregistrement.</p>'}</div>
      </section>
    </div>
    <p class="tc-muted">La charge affichée est un repère interne durée × RPE, pas une mesure physiologique. Les recommandations s’affineront avec plusieurs séances comparables.</p>
  </section>`;
}

export async function saveTrainingCoachSession(userId,values){
  const payload=buildTrainingSessionPayload(userId,values);
  const {data,error}=await supabase.from('activities').insert(payload).select('id').single();
  if(error)throw error;
  return data.id;
}

export function bindTrainingCoach(app,{userId,onSaved=()=>{}}={}){
  const form=app.querySelector('#training-coach-form');
  if(!form)return;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const button=form.querySelector('button[type="submit"]'),message=form.querySelector('#tc-message');
    button.disabled=true;message.textContent='Enregistrement…';message.classList.remove('error');
    try{
      const values=Object.fromEntries(new FormData(form));
      await saveTrainingCoachSession(userId,values);
      await onSaved();
    }catch(error){
      message.textContent=error?.code==='42501'?'La session ne peut pas être enregistrée : vérifiez que votre compte est connecté et que vos conditions d’utilisation sont à jour.':'La session n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.';
      message.classList.add('error');
    }finally{
      if(button.isConnected)button.disabled=false;
    }
  });
}
