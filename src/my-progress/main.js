import { supabase, supabaseAuthStorageKey, requireSession, safeMessage } from './client.js';
import { getAuthRedirectUrl, getPostLoginDestination } from './auth-redirects.js';
import { renderTraining, bindTraining, SAFETY_GROUPS, TESTS, MENTAL_VERSION, TECHNIQUE_VERSION, SAFETY_VERSION } from './training.js';
import { CAPACITY_AXES, renderCapabilityMap } from './capability-map.js';
import { loadCoachTraining, loadTrainingCatalog, insertCoachObservation, insertSafetyCompetencyObservation, insertTrainingResult, trainingErrorMessage } from './training-data.js';
import { zurichDateInput, zurichDateTimeInput, zurichDateParts, zurichCalendarMonth, toZurichIso, zurichEndLocal } from './date-time.js';
import { exportPhotoFiles } from './export-photos.js';
import { renderTrainingCoach, bindTrainingCoach } from './training-coach.js';
import { CLIMBING_ACTIVITY_TYPES, defaultAscentDiscipline, buildActivityAscentPayload } from './activity-routes.js';
import { parseClimbingLogbookText, readClimbingLogbookFile } from './logbook-import.js';
import { SESSION_FOCUS, SESSION_FOCUS_BY_ID, isSessionFocusApplicable, calculateSessionFocusStats, getAscentOutcome } from './session-focus.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const userText = (value = '') => '<span data-no-translate>' + esc(value) + '</span>';
const dateText = (value) => value ? new Intl.DateTimeFormat('fr-CH', { dateStyle: 'medium', timeZone: 'Europe/Zurich' }).format(new Date(value)) : '—';
const zurichParts = zurichDateParts;
const durationText = (minutes = 0) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
const humanType = (key) => ({ sport_climbing:'Escalade sportive',bouldering:'Bloc',indoor_climbing:'Escalade en salle',outdoor_climbing:'Escalade en falaise',multipitch:'Grande voie',climbing_training:'Entraînement escalade',strength_training:'Renforcement',running:'Course',trail_running:'Trail',hiking:'Randonnée',skiing:'Ski',cycling:'Vélo',yoga:'Yoga',mobility:'Mobilité',other:'Autre' }[key] || key);
const statusLabel = (key) => ({ planned:'Planifiée',completed:'Réalisée',project:'Projet',attempted:'Tentée',repeated:'Répétée',not_started:'À commencer',in_progress:'En cours',achieved:'Atteint',paused:'En pause',abandoned:'Abandonné',active:'En cours',requested:'En attente',pending:'En attente',invited:'Invitation créée',approved:'Approuvée',rejected:'Refusée',revoked:'Révoqué',scheduled:'Planifiée',cancelled:'Annulée' }[key] || key);

function sessionFocusBadge(value) {
  const item = SESSION_FOCUS_BY_ID[value];
  if (!item) return '';
  return '<span class="session-focus-badge" data-session-focus="' + esc(item.id) + '">' + esc(item.label) + '</span>';
}
function ascentOutcomeBadge(ascent) {
  const outcome = getAscentOutcome(ascent.status, ascent.style);
  return '<span class="ascent-result-badge ascent-result--' + esc(outcome.key) + '">' + esc(outcome.label) + '</span>';
}
function sessionFocusForm(item = {}) {
  const choices = SESSION_FOCUS.map(focus =>
    '<label class="session-focus-choice" data-session-focus="' + esc(focus.id) + '">' +
      '<input type="radio" name="training_focus" value="' + esc(focus.id) + '" ' + (item.training_focus === focus.id ? 'checked' : '') + '>' +
      '<span><strong>' + esc(focus.label) + '</strong><small>' + esc(focus.short) + '</small></span>' +
    '</label>'
  ).join('');
  const guidance = SESSION_FOCUS.map(focus =>
    '<article><strong>' + esc(focus.label) + '</strong><p>' + esc(focus.guidance) + '</p></article>'
  ).join('');
  return '<fieldset class="wide session-focus-fieldset" id="session-focus-fieldset" hidden>' +
    '<legend>Objectif principal de la séance</legend>' +
    '<p class="session-focus-intro">Choisissez la qualité physique dominante de cette séance. Vous pouvez laisser la séance sans classification.</p>' +
    '<div class="session-focus-options">' + choices + '</div>' +
    '<button type="button" class="small-button session-focus-clear" id="clear-session-focus">Retirer la classification</button>' +
    '<details class="session-focus-guide"><summary>Comment distinguer les quatre types ?</summary><div class="session-focus-guide-grid">' + guidance + '</div></details>' +
    '<p class="session-focus-disclaimer">Ces repères sont indicatifs, pas des seuils fixes. Une séance peut solliciter plusieurs qualités : choisissez l’objectif dominant. Pour une planification adaptée à votre niveau et à vos objectifs, contactez <a href="mailto:contact@verticalhorizons.ch">Vertical Horizons</a>.</p>' +
  '</fieldset>';
}
function sessionFocusDashboard(activities) {
  const stats = calculateSessionFocusStats(activities, { days: 90 });
  const maxDays = Math.max(1, ...stats.map(item => item.days));
  const cards = stats.map(item =>
    '<article class="session-focus-stat" data-session-focus="' + esc(item.id) + '">' +
      '<div class="session-focus-stat-heading"><strong>' + esc(item.label) + '</strong></div>' +
      '<div class="session-focus-stat-days"><strong>' + item.days + '</strong><small>Jours actifs</small></div>' +
      '<div class="session-focus-stat-track"><span style="width:' + Math.round(item.days / maxDays * 100) + '%"></span></div>' +
      '<div class="session-focus-stat-meta"><span><strong>' + item.sessions + '</strong> Séances</span><span><strong>' + Math.round(item.minutes / 60 * 10) / 10 + '</strong> Heures</span></div>' +
    '</article>'
  ).join('');
  return '<section class="panel session-focus-dashboard"><div class="home-panel-heading"><div><h2>Répartition des séances · 90 derniers jours</h2><p>Les jours sont comptés une seule fois par type ; seules les séances réalisées sont prises en compte. Les séances anciennes ou non classées n’entrent pas dans ces statistiques.</p></div></div><div class="session-focus-stats-grid">' + cards + '</div></section>';
}
function ascentResultGuide() {
  return '<section class="panel ascent-result-guide"><h2>Comprendre le résultat</h2><div class="ascent-result-legend">' +
    '<span class="ascent-result-badge ascent-result--onsight">À vue</span>' +
    '<span class="ascent-result-badge ascent-result--flash">Flash</span>' +
    '<span class="ascent-result-badge ascent-result--sent">Enchaînée</span>' +
    '<span class="ascent-result-badge ascent-result--working">Essai de travail</span>' +
    '</div><div class="ascent-result-definitions">' +
    '<p>À vue : réussite au premier essai, sans information préalable sur les mouvements.</p>' +
    '<p>Flash : réussite au premier essai, avec des informations ou de l’observation préalable.</p>' +
    '<p>Enchaînée : réussite après un ou plusieurs essais de travail.</p>' +
    '<p>Essai de travail : tentative non réussie ; la voie ou le bloc reste à travailler.</p>' +
    '</div></section>';
}

function message(form, text, error = false) {
  const node = $('.form-message', form);
  if (!node) return;
  node.textContent = text;
  node.hidden = false;
  node.classList.toggle('error', error);
}
function submitState(form, busy, label = '') {
  form.classList.toggle('busy', busy);
  const button = $('button[type="submit"]', form);
  if (button) { button.disabled = busy; if (label) button.textContent = busy ? 'Patientez…' : label; }
}
function friendly(error) {
  if(error?.code==='LOGBOOK_IMPORT')return error.message;
  if(error?.code==='ZURICH_NONEXISTENT_TIME'||error?.code==='ZURICH_AMBIGUOUS_TIME')return error.message;
  if (error?.message?.includes('Failed to fetch')) return 'Connexion au service impossible. Vérifiez votre réseau ou la configuration Supabase.';
  return safeMessage(error);
}
async function authAction(form, action) {
  submitState(form, true);
  try { await action(); } catch (error) { message(form, friendly(error), true); }
  finally { submitState(form, false); }
}
function initAuthPages() {
  const login = $('#login-form');
  if (login) login.addEventListener('submit', (e) => { e.preventDefault(); authAction(login, async () => {
    const fd = new FormData(login); const { error } = await supabase.auth.signInWithPassword({ email: fd.get('email').trim(), password: fd.get('password') });
    if (error) throw error; location.replace(getPostLoginDestination(location.search, location.href));
  }); });
  const register = $('#register-form');
  if (register) {
    const inviteToken = new URLSearchParams(location.search).get('invite') || '';
    const validInvite = /^[a-f0-9]{64}$/i.test(inviteToken);
    const inviteNotice = $('#invite-required');
    if (!validInvite) {
      register.hidden = true;
      if (inviteNotice) inviteNotice.hidden = false;
    } else {
      const existingLink = $('#existing-account-link');
      if (existingLink) existingLink.href = 'login.html?next=' + encodeURIComponent('app.html?invite=' + inviteToken);
      register.addEventListener('submit', (e) => { e.preventDefault(); authAction(register, async () => {
        const fd = new FormData(register); if (fd.get('password') !== fd.get('confirm_password')) throw new Error('Les mots de passe ne correspondent pas.');
        if (!fd.get('terms')) throw new Error('Vous devez accepter les conditions et la politique de confidentialité.');
        const { error } = await supabase.auth.signUp({ email: fd.get('email').trim(), password: fd.get('password'), options: { data: { display_name: fd.get('display_name').trim(), legal_accepted: true, app_invite_token: inviteToken }, emailRedirectTo: getAuthRedirectUrl('app.html', __VH_ENV__, location.origin) } });
        if (error) throw error;
        register.reset(); message(register, 'Compte créé. Consultez votre boîte mail pour confirmer votre adresse avant de vous connecter.');
      }); });
    }
  }
  const accessDialog = $('#request-access-dialog');
  if (accessDialog && location.hash === '#request-access-dialog' && accessDialog.showModal) accessDialog.showModal();
  $$('[data-open-invite-request]').forEach(button => button.addEventListener('click', event => {
    event.preventDefault();
    if (accessDialog?.showModal) accessDialog.showModal();
    else location.href = 'request-invite.html';
  }));
  $$('[data-close-invite-request]').forEach(button => button.addEventListener('click', () => accessDialog?.close()));
  const accessForm = $('#access-request-form');
  if (accessForm) accessForm.addEventListener('submit', event => { event.preventDefault(); authAction(accessForm, async () => {
    const fd = new FormData(accessForm);
    const selectedPurposes = fd.getAll('purpose');
    if (!selectedPurposes.length) throw new Error('Sélectionnez au moins un usage.');
    const payload = { display_name: fd.get('display_name').trim(), email: fd.get('email').trim(), purpose: selectedPurposes, details: fd.get('details').trim(), website: fd.get('website') || '' };
    const { data, error } = await supabase.functions.invoke('request-app-access', { body: payload });
    if (error) throw error;
    accessForm.reset();
    const notice = data?.emailSent
      ? 'Votre demande a bien été envoyée à Vertical Horizons. Nous reviendrons vers vous après examen.'
      : data?.emailStatus === 'provider_rejected'
        ? 'Votre demande est enregistrée, mais le service e-mail a refusé l’envoi. Nous devons vérifier la configuration d’expédition.'
        : 'Votre demande est enregistrée, mais la notification e-mail n’a pas été envoyée. Vous pouvez aussi écrire à contact@verticalhorizons.ch.';
    message(accessForm, notice);
  }); });
  const request = $('#reset-request-form');
  if (request) request.addEventListener('submit', (e) => { e.preventDefault(); authAction(request, async () => {
    const email = new FormData(request).get('email').trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: getAuthRedirectUrl('reset.html', __VH_ENV__, location.origin) });
    if (error) throw error; request.reset(); message(request, 'Si cette adresse correspond à un compte, un lien de réinitialisation va être envoyé.');
  }); });
  const setPass = $('#reset-password-form');
  if (setPass) {
    const callbackParams = new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`);
    const callbackError = callbackParams.get('error_code');
    if (callbackError && request) {
      const callbackMessage = callbackError === 'otp_expired'
        ? 'Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien de réinitialisation.'
        : 'Ce lien de réinitialisation ne peut pas être utilisé. Demandez un nouveau lien.';
      message(request, callbackMessage, true);
    }
    supabase.auth.getSession().then(({ data }) => { if (data.session) { setPass.hidden = false; $('#reset-heading').textContent = 'Choisir un nouveau mot de passe'; } });
    supabase.auth.onAuthStateChange((event) => { if (event === 'PASSWORD_RECOVERY') { setPass.hidden = false; $('#reset-heading').textContent = 'Choisir un nouveau mot de passe'; } });
    setPass.addEventListener('submit', (e) => { e.preventDefault(); authAction(setPass, async () => {
      const fd = new FormData(setPass); if (fd.get('password') !== fd.get('confirm_password')) throw new Error('Les mots de passe ne correspondent pas.');
      const { error } = await supabase.auth.updateUser({ password: fd.get('password') }); if (error) throw error;
      message(setPass, 'Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.'); setPass.reset();
    }); });
  }
}

let currentSession;
let pendingLogbookImport = [];
let pendingLogbookImportSource = 'texte';
let currentView = 'home';
let currentTrainingMode = 'account';
let calendarMonth = zurichCalendarMonth();
let photoObjectUrls = [];
const app = $('#app');
const activityTypes = ['sport_climbing','bouldering','indoor_climbing','outdoor_climbing','multipitch','climbing_training','strength_training','running','trail_running','hiking','skiing','cycling','yoga','mobility','other'];

function shell(title, intro, content) {
  return `<div class="page-heading"><div><p class="eyebrow">MY PROGRESS</p><h1>${esc(title)}</h1><p class="view-intro">${esc(intro)}</p></div></div>${content}`;
}
async function rows(table, opts = {}) {
  const limit = Math.max(1, Number(opts.limit) || 200);
  const pageSize = 500;
  const buildQuery = () => {
    let query = supabase.from(table).select(opts.select || '*').order(opts.order || 'created_at', { ascending: opts.ascending ?? false });
    if (opts.eq) for (const [key, value] of Object.entries(opts.eq)) query = query.eq(key, value);
    // A stable tie-breaker prevents duplicate or skipped rows across page boundaries.
    if (limit > pageSize && (opts.order || 'created_at') !== 'id') query = query.order('id', { ascending: true });
    return query;
  };
  if (limit <= pageSize) {
    const { data, error } = await buildQuery().limit(limit);
    if (error) throw error;
    return data || [];
  }
  const results = [];
  for (let offset = 0; offset < limit; offset += pageSize) {
    const pageLimit = Math.min(pageSize, limit - offset);
    const { data, error } = await buildQuery().range(offset, offset + pageLimit - 1);
    if (error) throw error;
    const page = data || [];
    results.push(...page);
    if (page.length < pageLimit) break;
  }
  return results;
}
function empty(text) { return `<p class="empty-state">${esc(text)}</p>`; }
function rowActions(id, kind) { return `<div class="row-actions"><button class="small-button" data-edit="${kind}" data-id="${esc(id)}">Modifier</button><button class="small-button danger" data-delete="${kind}" data-id="${esc(id)}">Supprimer</button></div>`; }
function activityForm(item = {}, goals = [], selectedGoals = [], linkedAscents = []) {
  const val = (key) => esc(item[key] ?? '');
  const dateValue = item.activity_date ? zurichDateTimeInput(new Date(item.activity_date)) : zurichDateTimeInput(new Date());
  const options = activityTypes.map((t) => `<option value="${t}" ${item.activity_type===t?'selected':''}>${humanType(t)}</option>`).join('');
  const ratingOptions = (value) => `<option value="">Non renseignée</option>${Array.from({length:10},(_,index)=>index+1).map(level=>`<option value="${level}" ${Number(value)===level?'selected':''}>${level} / 10</option>`).join('')}`;
  return `<form class="app-form" id="activity-form"><input type="hidden" name="id" value="${val('id')}"><div class="form-grid">
    <label>Titre<input required name="title" maxlength="160" value="${val('title')}" placeholder="Séance du soir"></label>
    <label>Type<select required name="activity_type">${options}</select></label>
    <label>Date et heure<input type="datetime-local" required name="activity_date" value="${dateValue}"></label>
    <label>Lieu<input name="location" maxlength="240" value="${val('location')}" placeholder="Salle ou falaise"></label>
    <label>Durée (minutes)<input type="number" name="duration_minutes" min="0" max="1440" step="5" value="${val('duration_minutes')}" placeholder="Ex. 120"></label>
    <label>Intensité<select name="intensity">${ratingOptions(item.intensity)}</select></label>
    <label>Effort perçu<select name="perceived_effort">${ratingOptions(item.perceived_effort)}</select></label>
    <label>État<select name="status"><option value="completed" ${item.status!=='planned'?'selected':''}>Réalisée</option><option value="planned" ${item.status==='planned'?'selected':''}>Planifiée</option></select></label>
    ${sessionFocusForm(item)}
    <label class="wide">Objectifs liés (facultatif)<select name="goal_ids" multiple size="3">${goals.map(g=>`<option data-no-translate value="${g.id}" ${selectedGoals.includes(g.id)?'selected':''}>${esc(g.title)}</option>`).join('')}</select></label>
    <details class="wide form-optional"><summary>Ajouter des détails (facultatif)</summary><label>Description<textarea name="description" maxlength="8000">${val('description')}</textarea></label><label>Notes personnelles<textarea name="personal_notes" maxlength="8000">${val('personal_notes')}</textarea></label></details>
    <label class="wide">Photo facultative (JPEG, PNG ou WebP, max. 5 Mo)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>
    <fieldset class="wide" id="exercise-fieldset" hidden><legend>Exercices de cette séance</legend><div class="exercise-fields" id="exercise-list"></div><button type="button" class="small-button" id="add-exercise">Ajouter un exercice</button></fieldset>
    <fieldset class="wide activity-ascents" id="ascent-fieldset" ${CLIMBING_ACTIVITY_TYPES.has(item.activity_type) || linkedAscents.length ? '' : 'hidden'}><legend>Voies et blocs réalisés</legend><p class="activity-ascent-note">Ajoutez les voies ou blocs de cette séance. Chaque ligne sera enregistrée automatiquement dans votre carnet d’escalade et restera privée par défaut.</p><p class="activity-ascent-note activity-ascent-retain-note">Retirer une voie de l’activité ne la supprime pas du carnet : elle y reste enregistrée.</p><div class="ascent-fields" id="ascent-list">${linkedAscents.map(row => ascentFormRow(row,{discipline:defaultAscentDiscipline(item.activity_type)})).join('')}</div><button type="button" class="small-button" id="add-ascent">Ajouter une voie ou un bloc</button></fieldset>
  </div><button class="button auth-button" type="submit">${item.id?'Enregistrer les modifications':'Enregistrer la séance'}</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>`;
}
function addExercise(data = {}) {
  const list = $('#exercise-list'); if (!list) return;
  const line = document.createElement('div'); line.className='exercise-line';
  line.innerHTML = `<label>Exercice<input data-ex-name maxlength="160" value="${esc(data.exercise_name||'')}" placeholder="Suspensions"></label><label>Catégorie<select data-ex-category>${['hangboard','campus','strength','core','endurance','intervals','technique','footwork','mobility','recovery','other'].map(v=>`<option value="${v}" ${data.category===v?'selected':''}>${v}</option>`).join('')}</select></label><label>Séries<input data-ex-sets type="number" min="0" max="1000" value="${esc(data.sets??'')}"></label><label>Répétitions<input data-ex-reps type="number" min="0" max="10000" value="${esc(data.repetitions??'')}"></label><label>Charge kg<input data-ex-load type="number" min="0" max="1000" step="0.1" value="${esc(data.load_kg??'')}"></label><label>Durée sec<input data-ex-duration type="number" min="0" max="86400" value="${esc(data.duration_seconds??'')}"></label><label>Repos sec<input data-ex-rest type="number" min="0" max="86400" value="${esc(data.rest_seconds??'')}"></label><label>Intensité<input data-ex-intensity type="number" min="1" max="10" value="${esc(data.intensity??'')}"></label><label>Notes<input data-ex-notes maxlength="2000" value="${esc(data.notes||'')}"></label><button type="button" class="small-button danger" data-remove-ex>Retirer</button>`;
  list.append(line); $('[data-remove-ex]',line).addEventListener('click',()=>line.remove());
}
function ascentFormRow(data = {}, defaults = {}) {
  const value = (key, fallback = '') => esc(data[key] ?? fallback);
  const discipline = data.discipline || defaults.discipline || 'sport';
  const disciplines = [['sport','Escalade sportive'],['boulder','Bloc'],['trad','Trad'],['multipitch','Grande voie'],['indoor','Salle'],['other','Autre']];
  const statuses = [['attempted','Tentée'],['completed','Enchaînée'],['repeated','Répétée'],['project','Projet']];
  const styles = [['','—'],['onsight','À vue'],['flash','Flash'],['redpoint','Après travail'],['top_rope','Moulinette'],['lead','En tête'],['boulder','Bloc'],['other','Autre']];
  const options = (items, selected) => items.map(([id,label]) => `<option value="${id}" ${id===selected?'selected':''}>${label}</option>`).join('');
  return `<article class="ascent-line">
    <input type="hidden" data-route-id value="${value('id')}">
    <div class="ascent-line-heading"><strong>Voie ou bloc</strong><button type="button" class="small-button danger" data-remove-ascent>Retirer</button></div>
    <div class="ascent-form-grid">
      <label class="ascent-route-name">Nom de la voie ou du bloc<input data-route-name maxlength="200" value="${value('route_name')}" placeholder="Ex. La voie du toit"></label>
      <label>Degré<input data-route-grade maxlength="40" value="${value('grade')}" placeholder="6a, 7A…"></label>
      <label>Secteur<input data-route-sector maxlength="160" value="${value('sector')}" placeholder="Secteur"></label>
      <label>Discipline<select data-route-discipline>${options(disciplines,discipline)}</select></label>
      <label>Nombre d’essais<input data-route-attempts type="number" min="1" max="999" value="${value('attempt_count',1)}"></label>
      <label>Résultat<select data-route-status>${options(statuses,data.status||'completed')}</select></label>
      <label>Style<select data-route-style>${options(styles,data.style||'')}</select></label>
    </div>
  </article>`;
}
async function uploadPhoto(file, activityId) {
  if (!file || !file.size) return null;
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5*1024*1024) throw new Error('La photo doit être un fichier JPEG, PNG ou WebP de 5 Mo maximum.');
  let bitmap;try{bitmap=await createImageBitmap(file);}catch{throw new Error('La photo ne peut pas être décodée comme image. Choisissez un JPEG, PNG ou WebP valide.');}
  if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>40000000){bitmap.close();throw new Error('La taille en pixels de cette photo dépasse la limite de préparation.');}const scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const context=canvas.getContext('2d');if(!context){bitmap.close();throw new Error('Le navigateur ne peut pas préparer cette photo.');}context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  const cleanImage=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.82));if(!cleanImage||cleanImage.type!=='image/webp')throw new Error('Le navigateur ne peut pas convertir cette photo en image sécurisée.');
  if(cleanImage.size>5*1024*1024)throw new Error('La photo préparée dépasse la limite de 5 Mo.');
  const uploadFile=new File([cleanImage],`photo-${crypto.randomUUID()}.webp`,{type:'image/webp'});
  const ext='webp';
  const objectPath = `${currentSession.user.id}/${activityId}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await supabase.storage.from('progress-photos').upload(objectPath,uploadFile,{contentType:uploadFile.type,upsert:false});
  if (uploadError) throw uploadError;
  const { error } = await supabase.from('activity_attachments').insert({activity_id:activityId,object_path:objectPath,content_type:uploadFile.type,size_bytes:uploadFile.size});
  if (error) { const {error:cleanupError}=await supabase.functions.invoke('delete-photo',{body:{object_path:objectPath}});if(cleanupError)throw new Error('Les métadonnées de la photo n’ont pas été enregistrées et le nettoyage doit être repris en supprimant cette activité.');throw error; }
  return objectPath;
}
async function storeActivity(form) {
  const fd = new FormData(form); const id = fd.get('id') || null;
  const photo=fd.get('photo');if(photo?.size&&(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024))throw new Error('La photo doit être un fichier JPEG, PNG ou WebP de 5 Mo maximum.');
  const payload = Object.fromEntries(['title','activity_type','location','duration_minutes','intensity','perceived_effort','training_focus','description','personal_notes','status'].map(k=>[k,fd.get(k)]));
  payload.training_focus = isSessionFocusApplicable(payload.activity_type) ? (payload.training_focus || null) : null;
  payload.activity_date = toZurichIso(fd.get('activity_date'));
  for (const key of ['duration_minutes','intensity','perceived_effort']) payload[key] = payload[key] === '' ? null : Number(payload[key]);
  for (const key of ['location','description','personal_notes']) if (payload[key] === '') payload[key] = null;
  const goalIds = [...$('[name="goal_ids"]',form).selectedOptions].map(option=>option.value);
  const exercises = ['climbing_training','strength_training'].includes(payload.activity_type)
    ? $$('.exercise-line',form).map((line,index)=>({exercise_name:$('[data-ex-name]',line).value.trim(),category:$('[data-ex-category]',line).value,sets:$('[data-ex-sets]',line).value,repetitions:$('[data-ex-reps]',line).value,load_kg:$('[data-ex-load]',line).value,duration_seconds:$('[data-ex-duration]',line).value,rest_seconds:$('[data-ex-rest]',line).value,intensity:$('[data-ex-intensity]',line).value,notes:$('[data-ex-notes]',line).value.trim(),sort_order:index})).filter(x=>x.exercise_name).map(x=>({exercise_name:x.exercise_name,category:x.category,sets:x.sets===''?null:Number(x.sets),repetitions:x.repetitions===''?null:Number(x.repetitions),load_kg:x.load_kg===''?null:Number(x.load_kg),duration_seconds:x.duration_seconds===''?null:Number(x.duration_seconds),rest_seconds:x.rest_seconds===''?null:Number(x.rest_seconds),intensity:x.intensity===''?null:Number(x.intensity),notes:x.notes||null})) : [];
  const ascentRows = Array.from(form.querySelectorAll('.ascent-line')).map(line => ({
    id: $('[data-route-id]',line).value || null,
    route_name: $('[data-route-name]',line).value,
    grade: $('[data-route-grade]',line).value,
    sector: $('[data-route-sector]',line).value,
    discipline: $('[data-route-discipline]',line).value,
    attempt_count: $('[data-route-attempts]',line).value,
    status: $('[data-route-status]',line).value,
    style: $('[data-route-style]',line).value
  }));
  const ascents = buildActivityAscentPayload(ascentRows,{
    climbedOn: String(fd.get('activity_date') || '').slice(0,10),
    crag: payload.location
  });
  if(payload.status==='planned'&&ascents.length)throw new Error('Une activité planifiée ne peut pas contenir de voies déjà réalisées. Enregistrez-la comme réalisée ou retirez les voies.');
  const saveId=id||crypto.randomUUID();$('[name="id"]',form).value=saveId;
  const {data:activityId,error}=await supabase.rpc('save_activity_with_ascents',{p_activity_id:saveId,p_activity:payload,p_goal_ids:goalIds,p_exercises:exercises,p_ascents:ascents});
  if(error)throw error;
  if(photo?.size){
    $('[name="id"]',form).value=activityId;
    try{await uploadPhoto(photo,activityId);}
    catch{throw new Error('L’activité et ses données structurées ont été enregistrées, mais la photo reste à ajouter. Le formulaire est conservé : réessayez la photo avant de quitter.');}
  }
  return activityId;
}

function activityWeekChart(activities){
 const now=zurichParts(new Date()),today=Date.UTC(Number(now.year),Number(now.month)-1,Number(now.day)),weekday=new Date(today).getUTCDay(),monday=today-((weekday+6)%7)*86400000;
 const weeks=Array.from({length:6},(_,index)=>{const start=monday-(5-index)*7*86400000,date=new Date(start),key=date.toISOString().slice(0,10);return{start,key,label:new Intl.DateTimeFormat('fr-CH',{day:'2-digit',month:'short',timeZone:'UTC'}).format(date),count:0,minutes:0};});
 for(const activity of activities){const p=zurichParts(new Date(activity.activity_date)),date=Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day)),week=weeks.find(item=>date>=item.start&&date<item.start+7*86400000);if(week){week.count++;if(activity.status==='completed')week.minutes+=Number(activity.duration_minutes||0);}}
 const max=Math.max(1,...weeks.map(item=>item.count));
 const bars=weeks.map((week,index)=>{const height=week.count===0?0:Math.max(3,week.count/max*58),x=18+index*48;return'<rect x="'+x+'" y="'+(72-height)+'" width="25" height="'+height+'" rx="5" class="home-chart-bar"><title>'+week.count+' activité(s), '+Math.round(week.minutes/60*10)/10+' h réalisées</title></rect><text x="'+(x+12.5)+'" y="89" text-anchor="middle">'+week.label+'</text>';}).join('');
 return '<section class="home-activity-chart"><div class="home-chart-heading"><div><p class="eyebrow">VOTRE RYTHME</p><h2>Six dernières semaines</h2><p>Un aperçu du volume d’activités enregistré, sans objectif imposé.</p></div><strong>'+activities.length+'<small> activités récentes</small></strong></div><svg viewBox="0 0 330 100" role="img" aria-label="Nombre d’activités par semaine sur les six dernières semaines"><path d="M8 74H322" stroke="#dfe5de" fill="none"/>'+bars+'</svg><div class="home-chart-foot"><span>'+weeks.reduce((total,week)=>total+week.count,0)+' activités sur les six dernières semaines</span><span>Heures réalisées : '+Math.round(weeks.reduce((total,week)=>total+week.minutes,0)/60*10)/10+' h</span></div></section>';
}
async function showHome() {
  const [profile,summaryResult,activityResult,upcomingResult,goals,trainingResultsResult,trainingAssessmentsResult] = await Promise.all([
    supabase.from('profiles').select('display_name').eq('id',currentSession.user.id).single(),
    supabase.rpc('my_progress_summary'),
    supabase.from('activities').select('id,title,activity_type,activity_date,status,location,duration_minutes,training_focus').order('activity_date',{ascending:false}).limit(500),
    supabase.from('activities').select('id,title,activity_type,activity_date,status').eq('status','planned').gte('activity_date',new Date().toISOString()).order('activity_date',{ascending:true}).limit(4),
    rows('goals',{order:'created_at'}),
    supabase.from('training_test_results').select('test_id,result_value,result_unit,assessed_on,side,bodyweight_kg,conditions,created_at').eq('user_id',currentSession.user.id).order('assessed_on',{ascending:false}).limit(200),
    supabase.from('training_self_assessments').select('questionnaire_version,scores,assessed_on,created_at').eq('user_id',currentSession.user.id).order('assessed_on',{ascending:false}).limit(100),
  ]);
  if(profile.error) throw profile.error;if(summaryResult.error)throw summaryResult.error;if(activityResult.error)throw activityResult.error;if(upcomingResult.error)throw upcomingResult.error;if(trainingResultsResult.error)throw trainingResultsResult.error;if(trainingAssessmentsResult.error)throw trainingAssessmentsResult.error;
  const summary=summaryResult.data?.[0]||{},all=activityResult.data||[],upcoming=upcomingResult.data||[];
  const activeGoals=goals.filter(g=>['not_started','in_progress'].includes(g.status));
  const capabilityMap=renderCapabilityMap({results:trainingResultsResult.data||[],reflections:trainingAssessmentsResult.data||[],goals});
  return shell(`Bonjour${profile.data.display_name?`, ${profile.data.display_name}`:''}`,'Votre pratique, séance après séance.',
    `<div class="home-quick-actions"><button class="button button-primary" data-go="activity-new"><span aria-hidden="true">＋</span> Ajouter une activité</button><button class="button button-outline" data-go="logbook-new">Noter une voie</button><button class="button button-outline" data-go="goal-new">Créer un objectif / projet</button><button class="button button-outline" data-view="training">Suivre ma progression</button><button class="button button-outline" data-view="training-coach">Training Coach</button></div>` +
    `<div class="summary-grid"><div class="summary"><span>Séances ce mois</span><strong>${Number(summary.activities_this_month||0)}</strong></div><div class="summary"><span>Activités enregistrées</span><strong>${Number(summary.activity_count||0)}</strong></div><div class="summary"><span>Temps de pratique</span><strong>${Math.round(Number(summary.completed_minutes||0)/60*10)/10} h</strong></div><div class="summary"><span>Séances d’escalade</span><strong>${Number(summary.climbing_sessions||0)}</strong></div><div class="summary"><span>Essais consignés</span><strong>${Number(summary.ascent_records||0)}</strong></div></div>
    ${activityWeekChart(all)}
    ${sessionFocusDashboard(all)}
    ${capabilityMap}
    <section class="panel"><div class="home-panel-heading"><h2>Activités récentes</h2><button class="small-button" data-view="activities">Tout l’historique →</button></div>${all.slice(0,5).length?`<div class="data-list">${all.slice(0,5).map(a=>`<article class="data-row"><div><h3>${esc(a.title)}</h3><p>${dateText(a.activity_date)} · ${humanType(a.activity_type)} · ${statusLabel(a.status)} ${sessionFocusBadge(a.training_focus)}${a.duration_minutes?` · ${durationText(a.duration_minutes)}`:''}</p></div></article>`).join('')}</div>`:empty('Vos séances enregistrées apparaîtront ici.')}</section>
    <section class="panel"><div class="home-panel-heading"><h2>À venir</h2><button class="small-button" data-view="calendar">Ouvrir le calendrier →</button></div>${upcoming.map(a=>`<p>${dateText(a.activity_date)} · ${esc(a.title)} · ${humanType(a.activity_type)}</p>`).join('')||empty('Aucune activité planifiée pour le moment.')}</section>
    <section class="panel"><div class="home-panel-heading"><h2>Objectifs et projets actifs · ${activeGoals.length}</h2><button class="small-button" data-view="goals">Tout voir →</button></div>${activeGoals.slice(0,6).map(g=>`<article class="data-row"><div><strong>${esc(g.title)}${g.grade?` · ${esc(g.grade)}`:''}</strong><p>${[g.location,g.sector,g.discipline].filter(Boolean).map(esc).join(' · ')} · ${statusLabel(g.status)}</p></div></article>`).join('')||empty('Ajoutez un objectif ou un projet de voie lorsque vous le souhaitez.')}</section>`);
}
async function showActivities() {
  const list=await rows('activities',{order:'activity_date'});
  const activityIds=list.map(a=>a.id);const imageRows=activityIds.length?await supabase.from('activity_attachments').select('activity_id,object_path').in('activity_id',activityIds).order('created_at',{ascending:true}).limit(100):{data:[],error:null};if(imageRows.error)throw imageRows.error;
  const photoByActivity={};await Promise.all((imageRows.data||[]).map(async item=>{const {data,error}=await supabase.storage.from('progress-photos').download(item.object_path);if(!error&&data){const url=URL.createObjectURL(data);photoObjectUrls.push(url);(photoByActivity[item.activity_id] ||= []).push(url);}}));
  return shell('Activités','Consultez, recherchez et gérez vos séances.',`<div class="row-actions"><button class="button button-primary" data-go="activity-new">Ajouter une activité</button><label>Rechercher <input id="activity-search" type="search" placeholder="Titre ou lieu"></label><label>Filtrer <select id="activity-filter"><option value="">Tous les sports</option>${activityTypes.map(t=>`<option value="${t}">${humanType(t)}</option>`).join('')}</select></label></div><div class="data-list">${list.map(a=>`<article class="data-row" data-activity-row data-type="${a.activity_type}" data-text="${esc(`${a.title} ${a.location||''}`.toLowerCase())}"><div><h3>${esc(a.title)}</h3><p>${dateText(a.activity_date)} · ${humanType(a.activity_type)} · ${statusLabel(a.status)} ${sessionFocusBadge(a.training_focus)}${a.location?` · ${esc(a.location)}`:''}${a.duration_minutes?` · ${durationText(a.duration_minutes)}`:''}</p>${a.personal_notes?`<p>${esc(a.personal_notes)}</p>`:''}${(photoByActivity[a.id]||[]).map(src=>`<img class="photo-preview" src="${esc(src)}" alt="Photo de l’activité" loading="lazy">`).join('')}</div><div class="row-actions"><button class="small-button" data-edit="activity" data-id="${a.id}">Modifier</button><button class="small-button danger" data-delete="activity" data-id="${a.id}">Supprimer</button></div></article>`).join('')||empty('Aucune activité pour le moment.')}</div>`);
}
async function showActivityForm(item = null) {
  const goals=await rows('goals',{order:'title',ascending:true});let selectedGoals=[];
  let linkedAscents=[];
  if(item?.id){
    const [goalResult,ascentResult]=await Promise.all([
      supabase.from('activity_goals').select('goal_id').eq('activity_id',item.id),
      supabase.from('ascents').select('id,route_name,grade,sector,discipline,attempt_count,status,style,climbed_on').eq('activity_id',item.id).order('climbed_on',{ascending:true})
    ]);
    if(goalResult.error)throw goalResult.error;
    if(ascentResult.error)throw ascentResult.error;
    selectedGoals=(goalResult.data||[]).map(x=>x.goal_id);
    linkedAscents=ascentResult.data||[];
  }
  const heading=item?.id?'Modifier une activité':item?'Planifier une séance':'Ajouter une activité';
  const view=shell(heading,'Une séance simple se renseigne en moins d’une minute.',activityForm(item||{},goals,selectedGoals,linkedAscents));
  const target=$('#app');target.innerHTML=view;
  const form=$('#activity-form');
  const type=$('[name="activity_type"]',form);
  const exerciseFieldset=$('#exercise-fieldset',form);
  const focusFieldset=$('#session-focus-fieldset',form);
  const ascentFieldset=$('#ascent-fieldset',form);
  const ascentList=$('#ascent-list',form);
  const setType=()=>{
    exerciseFieldset.hidden=!['climbing_training','strength_training'].includes(type.value);
    const focusApplicable=isSessionFocusApplicable(type.value);
    focusFieldset.hidden=!focusApplicable;
    $$('input[name="training_focus"]',focusFieldset).forEach(input=>{input.disabled=!focusApplicable;});
    ascentFieldset.hidden=!CLIMBING_ACTIVITY_TYPES.has(type.value)&&!$('.ascent-line',ascentList);
  };
  type.addEventListener('change',setType);setType();
  $('#clear-session-focus',form)?.addEventListener('click',()=>$('input[name="training_focus"]',focusFieldset).forEach(input=>{input.checked=false;}));
  $('#add-exercise',form).addEventListener('click',()=>addExercise());
  $('#add-ascent',form).addEventListener('click',()=>{
    ascentList.insertAdjacentHTML('beforeend',ascentFormRow({}, {discipline:defaultAscentDiscipline(type.value)}));
    setType();
  });
  ascentList.addEventListener('click',event=>{
    const button=event.target.closest('[data-remove-ascent]');
    if(!button)return;
    button.closest('.ascent-line')?.remove();
    setType();
  });
  if(item?.id&&['climbing_training','strength_training'].includes(item.activity_type)) {const ex=await rows('training_exercises',{eq:{activity_id:item.id},order:'sort_order',ascending:true});ex.forEach(addExercise);}
  else if(item?._exercises?.length){item._exercises.forEach(addExercise);}
  form.addEventListener('submit',(e)=>{e.preventDefault();authAction(form,async()=>{await storeActivity(form);await render('activities');});});
}

function importKey(row) {
  const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\\s+/g,' ');
  return [row.climbed_on,norm(row.route_name),norm(row.crag),norm(row.sector),row.discipline||'sport'].join('|');
}
function renderLogbookImportPreview(parsed, existing) {
  const preview=$('#logbook-import-preview');
  if(!preview)return;
  if(parsed.entries.length>1000){
    preview.hidden=false;
    preview.innerHTML='<p class="form-message error">Ce carnet contient plus de 1 000 lignes. Séparez-le en plusieurs fichiers ou importations.</p>';
    return;
  }
  const existingKeys=new Set(existing.map(importKey));
  pendingLogbookImport=parsed.entries.map(row=>({...row,duplicate:!!row.climbed_on&&existingKeys.has(importKey(row)),include:!existingKeys.has(importKey(row))}));
  const field=(row,index,name,type='text',maxLength=200)=>'<input data-import-field="'+name+'" data-import-index="'+index+'" type="'+type+'" maxlength="'+maxLength+'" value="'+esc(row[name]??'')+'" aria-label="'+name+' ligne '+(index+1)+'">';
  const select=(row,index,name,options)=>'<select data-import-field="'+name+'" data-import-index="'+index+'" aria-label="'+name+' ligne '+(index+1)+'">'+options.map(([value,label])=>'<option value="'+value+'" '+(row[name]===value?'selected':'')+'>'+label+'</option>').join('')+'</select>';
  const disciplineOptions=[['sport','Voie'],['boulder','Bloc'],['trad','Trad'],['multipitch','Grande voie'],['indoor','Salle'],['other','Autre']];
  const statusOptions=[['attempted','Tentée'],['project','Projet'],['completed','Enchaînée'],['repeated','Répétée']];
  const styleOptions=[['','—'],['onsight','À vue'],['flash','Flash'],['redpoint','Après travail'],['top_rope','Moulinette'],['lead','En tête'],['boulder','Bloc'],['other','Autre']];
  const rowsHtml=pendingLogbookImport.map((row,index)=>'<tr data-import-row="'+index+'"><td><input type="checkbox" data-import-include="'+index+'" '+(row.include?'checked':'')+' aria-label="Inclure la ligne '+(index+1)+'"></td><td>'+field(row,index,'route_name','text',200)+'</td><td>'+field(row,index,'grade','text',40)+'</td><td>'+field(row,index,'climbed_on','date')+'</td><td>'+field(row,index,'crag','text',200)+'</td><td>'+field(row,index,'sector','text',160)+'</td><td>'+field(row,index,'region','text',160)+'</td><td>'+field(row,index,'country','text',100)+'</td><td>'+field(row,index,'attempt_count','number',3)+'</td><td>'+select(row,index,'discipline',disciplineOptions)+'</td><td>'+select(row,index,'status',statusOptions)+'</td><td>'+select(row,index,'style',styleOptions)+'</td><td><span class="import-row-status">'+(row.duplicate?'Doublon déjà présent':row.warnings.length?row.warnings.join(' '):'À vérifier')+'</span></td></tr>').join('');
  preview.hidden=false;
  preview.innerHTML='<div class="logbook-import-summary"><strong>'+pendingLogbookImport.length+' ligne(s) reconnue(s)</strong><span>'+parsed.skipped+' ligne(s) ignorée(s)</span><span>'+pendingLogbookImport.filter(row=>row.duplicate).length+' doublon(s) déjà présents, décochés par défaut</span></div><p class="form-note">Vérifiez les champs avant de confirmer. Les dates manquantes doivent être complétées. Les cotations et lieux non détectés restent vides. Les nouvelles fiches cartographiques seront signalées comme « à vérifier ».</p><div class="logbook-import-table-wrap"><table class="logbook-import-table"><thead><tr><th>Importer</th><th>Voie / bloc</th><th>Degré</th><th>Date</th><th>Falaise</th><th>Secteur</th><th>Région</th><th>Pays</th><th>Essais</th><th>Discipline</th><th>Résultat</th><th>Style</th><th>Contrôle</th></tr></thead><tbody>'+rowsHtml+'</tbody></table></div><div class="row-actions logbook-import-actions"><span id="logbook-import-count"></span><button type="button" class="button button-primary" id="logbook-import-confirm">Importer les ascensions sélectionnées</button></div><p class="form-message logbook-import-feedback" id="logbook-import-feedback" role="status" aria-live="polite" hidden></p>';
  const refreshCount=()=>{
    const selected=pendingLogbookImport.filter(row=>row.include);
    const valid=selected.filter(row=>row.route_name?.trim()&&/^\\d{4}-\\d{2}-\\d{2}$/.test(row.climbed_on||''));
    const count=$('#logbook-import-count');
    if(count)count.textContent=valid.length+' prête(s) · '+(selected.length-valid.length)+' à corriger';
  };
  $('[data-import-field]',preview).forEach(input=>input.addEventListener('change',()=>{
    const row=pendingLogbookImport[Number(input.dataset.importIndex)];
    if(row)row[input.dataset.importField]=input.value;
    refreshCount();
  }));
  $('[data-import-field]',preview).forEach(input=>input.addEventListener('input',()=>{
    const row=pendingLogbookImport[Number(input.dataset.importIndex)];
    if(row)row[input.dataset.importField]=input.value;
    refreshCount();
  }));
  $('[data-import-include]',preview).forEach(input=>input.addEventListener('change',()=>{
    const row=pendingLogbookImport[Number(input.dataset.importInclude)];
    if(row)row.include=input.checked;
    refreshCount();
  }));
  refreshCount();
  $('#logbook-import-confirm')?.addEventListener('click',async event=>{
    const button=event.currentTarget;
    const selected=pendingLogbookImport.filter(row=>row.include);
    const invalid=selected.filter(row=>{const date=new Date((row.climbed_on||'')+'T00:00:00Z');const attempts=Number(row.attempt_count);return !row.route_name?.trim()||!/^\\d{4}-\\d{2}-\\d{2}$/.test(row.climbed_on||'')||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==row.climbed_on||!Number.isInteger(attempts)||attempts<1||attempts>999;});
    const feedback=$('#logbook-import-feedback');
    if(!selected.length){if(feedback){feedback.textContent='Sélectionnez au moins une ascension.';feedback.hidden=false;feedback.classList.add('error');}return;}
    if(invalid.length){if(feedback){feedback.textContent=invalid.length+' ligne(s) sélectionnée(s) ont un nom ou une date invalide. Corrigez-les ou décochez-les.';feedback.hidden=false;feedback.classList.add('error');}return;}
    button.disabled=true;
    if(feedback){feedback.hidden=true;feedback.classList.remove('error');}
    try{
      const payload=selected.map(row=>({
        route_name:row.route_name.trim(),grade:row.grade?.trim()||null,climbed_on:row.climbed_on,
        crag:row.crag?.trim()||null,sector:row.sector?.trim()||null,region:row.region?.trim()||null,
        country:row.country?.trim()||null,discipline:row.discipline||'sport',attempt_count:Number(row.attempt_count||1),
        status:row.status||'completed',style:row.style||null
      }));
      const {data,error}=await supabase.rpc('import_climbing_logbook',{p_entries:payload,p_source:pendingLogbookImportSource});
      if(error)throw error;
      const result=data||{};
      const notice='Import terminé : '+Number(result.inserted||0)+' ascension(s) ajoutée(s), '+Number(result.duplicates_skipped||0)+' doublon(s) ignoré(s), '+Number(result.routes_created||0)+' nouvelle(s) voie(s) proposée(s) à la cartographie. Les entrées cartographiques sans GPS restent à localiser.';
      pendingLogbookImport=[];
      await render('logbook');
      message($('#logbook-import-form'),notice,false);
    }catch(error){
      if(feedback){feedback.textContent=friendly(error);feedback.hidden=false;feedback.classList.add('error');}
      button.disabled=false;
    }
  });
}
function logbookImportPanel() {
  return '<section class="panel logbook-import-panel"><div class="home-panel-heading"><div><h2>Importer un carnet</h2><p class="form-note">Ajoutez un export Vertical Life ou un autre carnet : PDF texte, CSV, TSV, Excel ou texte copié depuis un site / Bloc-notes.</p></div></div><form id="logbook-import-form" class="logbook-import-form"><div class="form-grid"><label>Choisir un fichier (15 Mo maximum)<input type="file" name="import_file" accept=".pdf,.csv,.tsv,.txt,.text,.xlsx,.xls"></label><label class="wide">Ou coller le texte du carnet<textarea name="import_text" rows="5" placeholder="Collez ici votre historique de voies et de blocs…"></textarea></label></div><p class="form-note">Le document est lu dans votre navigateur et n’est pas envoyé au serveur. Les PDF scannés / photographiés ne sont pas encore lus par OCR.</p><button type="submit" class="button button-primary">Analyser le carnet</button><div class="form-message" role="status" aria-live="polite" hidden></div></form><div id="logbook-import-preview" hidden></div></section>';
}
async function analyseLogbookImport(form) {
  const file=form.elements.import_file.files?.[0]||null;
  const pasted=form.elements.import_text.value.trim();
  if(!file&&!pasted)throw new Error('Choisissez un fichier ou collez le texte de votre carnet.');
  let text=pasted;
  pendingLogbookImportSource='texte collé';
  let parsed;
  try {
    if(file&&!pasted){const extracted=await readClimbingLogbookFile(file);text=extracted.text;pendingLogbookImportSource=extracted.source;}
    parsed=parseClimbingLogbookText(text);
  } catch(error) { error.code='LOGBOOK_IMPORT'; throw error; }
  if(!parsed.entries.length){const error=new Error('Aucune ascension exploitable n’a été détectée. Utilisez un tableau avec au moins les colonnes voie et date, puis réessayez.');error.code='LOGBOOK_IMPORT';throw error;}
  if(parsed.entries.length>1000){const error=new Error('Ce carnet contient plus de 1 000 lignes. Séparez-le en plusieurs fichiers ou importations.');error.code='LOGBOOK_IMPORT';throw error;}
  const {data,error}=await supabase.from('ascents').select('climbed_on,route_name,crag,sector,discipline').eq('user_id',currentSession.user.id).limit(5000);
  if(error)throw error;
  renderLogbookImportPreview(parsed,data||[]);
}

let logbookGroupBy='date';
let logbookShowAll=false;
async function showLogbook() {
 const [ascents,goals]=await Promise.all([rows('ascents',{order:'climbed_on',limit:5000}),rows('goals',{order:'title',ascending:true})]);
 const mapRoutes=await rows('climb_map_routes',{select:'id,route_name,grade,sector_id,climb_map_sectors(id,sector_name,site_id,climb_map_sites(site_name,region))',order:'route_name',ascending:true,limit:3000}).catch(()=>[]);
 const [mapSites,mapSectors]=await Promise.all([rows('climb_map_sites',{select:'id,site_name,region,canton,country',order:'site_name',ascending:true,limit:5000}).catch(()=>[]),rows('climb_map_sectors',{select:'id,sector_name,site_id',order:'sector_name',ascending:true,limit:10000}).catch(()=>[])]);
 const pageParams=new URLSearchParams(location.search);
 const requestedRouteId=pageParams.get('map_route_id')||'';
 const ascentFormOpen=pageParams.get('new_ascent')==='1';
 if(ascentFormOpen){pageParams.delete('new_ascent');const query=pageParams.toString();window.history.replaceState(window.history.state,'',location.pathname+(query?'?'+query:'')+location.hash);}
 const requestedRoute=mapRoutes.find(r=>r.id===requestedRouteId)||null;
 const routeLabel=r=>[r.route_name,r.grade,r.climb_map_sectors?.sector_name,r.climb_map_sectors?.climb_map_sites?.site_name].filter(Boolean).join(' · ');
 const requestedSectorId=requestedRoute?.sector_id||'';
 const requestedSite=mapSites.find(site=>site.id===(requestedRoute?.climb_map_sectors?.site_id||''))||null;
 const countryLabel=value=>{const key=String(value||'Suisse').trim().toLowerCase();const labels={suisse:'Suisse',suiza:'Suisse',switzerland:'Suisse',ch:'Suisse','españa':'Espagne',espana:'Espagne',spain:'Espagne',es:'Espagne',francia:'France',france:'France',fr:'France',italia:'Italie',italy:'Italie',it:'Italie',portugal:'Portugal',pt:'Portugal'};return labels[key]||String(value||'Suisse').trim();};
 const sitesForCountry=country=>mapSites.filter(site=>countryLabel(site.country||'Suisse')===country);
 const zoneForSite=site=>{const region=String(site.region||'').trim(),key=countryLabel(site.country||'Suisse'),iso={Suisse:'CH',Espagne:'ES',France:'FR',Italie:'IT',Portugal:'PT'}[key];return region&&region.toUpperCase()!==iso?region:site.canton||site.municipality||'Autre zone';};
 const selectedCountry=requestedSite?countryLabel(requestedSite.country||'Suisse'):'';
 const countryOptions=[...new Set(mapSites.map(site=>countryLabel(site.country||'Suisse')))].sort((a,b)=>a.localeCompare(b,'fr')).map(country=>'<option value="'+esc(country)+'" '+(selectedCountry===country?'selected':'')+'>'+esc(country)+'</option>').join('');
 const zoneOptions=[...new Set(sitesForCountry(selectedCountry).map(zoneForSite))].sort((a,b)=>a.localeCompare(b,'fr')).map(zone=>'<option value="'+esc(zone)+'" '+(zone===zoneForSite(requestedSite||{})?'selected':'')+'>'+esc(zone)+'</option>').join('');
 const sectorOptions=[...mapSectors.filter(sector=>sector.site_id===requestedSite?.id)].map(sector=>'<option value="'+sector.id+'" '+(sector.id===requestedSectorId?'selected':'')+'>'+esc(sector.sector_name)+'</option>').join('');
 const initialRouteOptions=mapRoutes.filter(route=>route.sector_id===requestedSectorId).map(route=>'<option value="'+route.id+'" '+(route.id===requestedRouteId?'selected':'')+'>'+esc(route.route_name+(route.grade?' · '+route.grade:''))+'</option>').join('');
 const goalOptions=goals.map(g=>`<option value="${g.id}">${esc(g.title)}${g.grade?` · ${esc(g.grade)}`:''}</option>`).join('');
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('fr');
 const mapRouteFor=ascent=>{
  if(ascent.map_route_id)return mapRoutes.find(route=>route.id===ascent.map_route_id)||null;
  const name=norm(ascent.route_name),sector=norm(ascent.sector),crag=norm(ascent.crag),grade=norm(ascent.grade);
  let matches=mapRoutes.filter(route=>norm(route.route_name)===name);
  if(sector)matches=matches.filter(route=>norm(route.climb_map_sectors?.sector_name)===sector);
  if(crag)matches=matches.filter(route=>norm(route.climb_map_sectors?.climb_map_sites?.site_name)===crag);
  if(grade)matches=matches.filter(route=>!route.grade||norm(route.grade)===grade);
  return matches.length===1?matches[0]:null;
 };
 const mapHref=ascent=>{
  const route=mapRouteFor(ascent),params=new URLSearchParams({view:'mapping'});
  if(route){params.set('route_id',route.id);if(route.sector_id)params.set('sector_id',route.sector_id);if(route.climb_map_sectors?.site_id)params.set('site_id',route.climb_map_sectors.site_id);}
  else{params.set('route_name',ascent.route_name||'');if(ascent.sector)params.set('sector_name',ascent.sector);if(ascent.crag)params.set('site_name',ascent.crag);}
  return 'climbing/index.html?'+params.toString();
 };
 const groupLabel=ascent=>logbookGroupBy==='grade'?(ascent.grade||'Cotation non renseignée'):logbookGroupBy==='sector'?(ascent.sector||ascent.crag||'Secteur non renseigné'):dateText(ascent.climbed_on);
 const sorted=[...ascents].sort((a,b)=>{
  if(logbookGroupBy==='grade'){const d=String(a.grade||'').localeCompare(String(b.grade||''),'fr',{numeric:true,sensitivity:'base'});return d||String(b.climbed_on||'').localeCompare(String(a.climbed_on||''))||String(a.route_name||'').localeCompare(String(b.route_name||''));}
  if(logbookGroupBy==='sector'){const d=String(a.sector||a.crag||'').localeCompare(String(b.sector||b.crag||''),'fr',{numeric:true,sensitivity:'base'});return d||String(b.climbed_on||'').localeCompare(String(a.climbed_on||''))||String(a.route_name||'').localeCompare(String(b.route_name||''));}
  return String(b.climbed_on||'').localeCompare(String(a.climbed_on||''))||String(a.route_name||'').localeCompare(String(b.route_name||''));
 });
 const grouped=new Map();
 for(const ascent of sorted){const label=groupLabel(ascent);if(!grouped.has(label))grouped.set(label,[]);grouped.get(label).push(ascent);}
 let visibleIndex=0;
 const history=[...grouped.entries()].map(([label,items])=>{
  const groupHadVisibleItems=visibleIndex<20||logbookShowAll;
  const cards=items.map(ascent=>{
   const extra=visibleIndex++>=20,link=mapHref(ascent);
   return `<article class="data-row" data-ascent-row data-logbook-extra="${extra?'true':'false'}" ${extra&&!logbookShowAll?'hidden':''} data-search="${esc(`${ascent.route_name} ${ascent.crag||''} ${ascent.sector||''} ${ascent.grade||''}`.toLowerCase())}">
    <div><h3><a class="logbook-route-link" href="${esc(link)}" aria-label="Ouvrir ${esc(ascent.route_name)} dans la cartographie">${esc(ascent.route_name)}${ascent.grade?` · ${esc(ascent.grade)}`:''}</a></h3>
    <p>${dateText(ascent.climbed_on)} · ${esc(ascent.crag||'Lieu non précisé')}${ascent.sector?` · ${esc(ascent.sector)}`:''} · ${ascentOutcomeBadge(ascent)} · ${ascent.attempt_count} essai(s) · ${ascent.visibility==='community'?'Partagée avec la communauté':'Privée'}</p>
    <p class="logbook-map-link"><a href="${esc(link)}">Voir la fiche cartographique et les autres voies du secteur ↗</a></p>
    ${ascent.public_comment?`<p><strong>Commentaire communautaire :</strong> ${esc(ascent.public_comment)}</p>`:''}
    ${ascent.comments?`<p><strong>Note personnelle :</strong> ${esc(ascent.comments)}</p>`:''}</div>
    <div class="row-actions"><button class="small-button" data-edit="ascent" data-id="${ascent.id}">Modifier</button><button class="small-button danger" data-delete="ascent" data-id="${ascent.id}">Supprimer</button></div>
   </article>`;
  }).join('');
  return `<section class="logbook-group" data-logbook-group ${groupHadVisibleItems?'':'hidden'}><h3>${esc(label)} <span class="meta">· ${items.length}</span></h3><div class="data-list">${cards}</div></section>`;
 }).join('');
 const moreCount=Math.max(0,ascents.length-20);
 return shell('Carnet d’escalade','Classez vos voies par date, cotation ou secteur. Chaque voie ouvre sa fiche dans la cartographie communautaire.',`${ascentResultGuide()}
 <div class="logbook-entry-trigger"><button type="button" class="button button-primary" id="logbook-toggle-ascent" aria-controls="ascent-form" aria-expanded="${ascentFormOpen}">${ascentFormOpen?'Fermer le formulaire':'＋ Enregistrer une nouvelle ascension'}</button></div>
 <form class="app-form panel logbook-ascent-form" id="ascent-form" ${ascentFormOpen ? '' : 'hidden'}><h2>Nouvelle ascension</h2><div class="form-grid">
 <label>Nom de la voie ou du bloc<input required name="route_name" maxlength="200" value="${esc(requestedRoute?.route_name||'')}"></label><label>Date<input type="date" name="climbed_on" required value="${zurichDateInput()}"></label>
 <label>Lieu / falaise<input name="crag" maxlength="200" value="${esc(requestedRoute?.climb_map_sectors?.climb_map_sites?.site_name||'')}"></label><label>Secteur<input name="sector" maxlength="160" value="${esc(requestedRoute?.climb_map_sectors?.sector_name||'')}"></label><label>Région<input name="region" maxlength="160" value="${esc(requestedRoute?.climb_map_sectors?.climb_map_sites?.region||'')}"></label>
 <label>Discipline<select name="discipline"><option value="sport">Sport</option><option value="boulder">Bloc</option><option value="trad">Trad</option><option value="multipitch">Grande voie</option><option value="indoor">Salle</option><option value="other">Autre</option></select></label>
 <label>Degré<input name="grade" maxlength="40" placeholder="6a, 7A..." value="${esc(requestedRoute?.grade||'')}"></label><label>Nombre d’essais<input type="number" name="attempt_count" min="1" max="999" value="1"></label>
 <label>Résultat<select name="status"><option value="attempted">Essai sans enchaînement</option><option value="project">Projet</option><option value="completed">Enchaînée</option><option value="repeated">Répétée</option></select></label>
 <label>Style<select name="style"><option value="">—</option><option value="onsight">À vue</option><option value="flash">Flash</option><option value="redpoint">Après travail</option><option value="top_rope">Moulinette</option><option value="lead">En tête</option><option value="boulder">Bloc</option><option value="other">Autre</option></select></label>
 <div class="wide logbook-route-picker"><strong>Voie dans la cartographie commune</strong><div class="form-grid"><label>Pays<select id="map-route-country"><option value="">Choisir un pays</option>${countryOptions}</select></label><label>Zone<select id="map-route-zone"><option value="">Choisir une zone</option>${zoneOptions}</select></label><label>Secteur<select id="map-route-sector"><option value="">Choisir un secteur</option>${sectorOptions}</select></label><label>Voie<select name="map_route_id" id="map-route-select"><option value="">Aucune voie liée</option>${initialRouteOptions}</select></label></div><p class="meta">La liste des voies ne se charge qu’après avoir choisi un secteur. Si la voie n’existe pas, <a id="map-route-create-link" href="climbing/index.html?view=mapping${requestedSectorId?'&sector_id='+encodeURIComponent(requestedSectorId)+'&new_route=1':''}">ajoutez-la à la cartographie commune</a>, puis revenez ici.</p></div>
 <label>Visibilité de cette ascension<select name="visibility"><option value="private" selected>Garder privée</option><option value="community">Partager avec la communauté</option></select></label>
 <label>Objectif / projet associé<select name="goal_id"><option value="">Aucun</option>${goalOptions}</select></label>
 <label class="wide">Commentaire partagé avec la communauté<textarea name="public_comment" maxlength="1200" placeholder="Qualité de la voie, conditions, remarques utiles aux autres grimpeurs…"></textarea></label>
 <label class="wide">Notes personnelles (privées)<textarea name="comments" maxlength="4000"></textarea></label></div><p class="form-note">Les nouvelles ascensions restent privées par défaut. Vous choisissez explicitement si vous souhaitez partager une voie avec la communauté. Vos notes personnelles restent toujours privées.</p><p class="meta">Une voie absente de la liste ? <a href="climbing/index.html?view=mapping">Ouvre la cartographie commune pour l’ajouter.</a></p><button class="button auth-button" type="submit">Enregistrer cet essai</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>
 <div class="panel logbook-history-panel"><div class="row logbook-history-heading"><div><h2>Historique des voies</h2><p class="meta">Les 20 premières entrées sont affichées. Chaque voie ouvre sa fiche dans la cartographie commune.</p></div><label>Classer par <select id="logbook-group-by"><option value="date" ${logbookGroupBy==='date'?'selected':''}>Date</option><option value="grade" ${logbookGroupBy==='grade'?'selected':''}>Cotation</option><option value="sector" ${logbookGroupBy==='sector'?'selected':''}>Secteur</option></select></label></div>
 <label>Rechercher <input id="logbook-search" type="search" placeholder="Voie, falaise, secteur ou degré"></label><div id="logbook-history-list">${history||empty('Les essais consignés apparaîtront ici.')}</div>
 ${moreCount?`<div class="logbook-more-wrap"><button type="button" class="button button-primary" id="logbook-show-all"><span>${logbookShowAll?'Afficher moins':'Voir toutes les voies'}</span>${logbookShowAll?'':' (<strong data-no-translate>'+moreCount+'</strong>)'}</button></div>`:''}
 </div>
 ${logbookImportPanel()}`);
}
async function showGoals() {
  const list=await rows('goals',{order:'created_at',ascending:false});
  const active=list.filter(g=>['not_started','in_progress'].includes(g.status));
  const statusOptions=['not_started','in_progress','achieved','paused','abandoned'];
  const categoryLabels={climbing:'Escalade',technique:'Technique',endurance:'Endurance',strength:'Force',consistency:'Régularité',multipitch:'Grande voie',running:'Course',other:'Autre'};
  const disciplineLabels={sport:'Voie sportive',boulder:'Bloc',trad:'Trad',multipitch:'Grande voie',indoor:'Salle',other:'Autre'};
  const cards=list.map(g=>{
    const facts=[g.grade?('Cotation '+esc(g.grade)):null,g.discipline?esc(disciplineLabels[g.discipline]||g.discipline):null,g.location?esc(g.location):null,g.sector?esc(g.sector):null,g.started_on?('Début '+dateText(g.started_on)):null,g.target_date?('Cible '+dateText(g.target_date)):null].filter(Boolean).join(' · ');
    return '<article class="data-row" data-goal-row><div><h3>'+esc(g.title)+'</h3><p>'+esc(categoryLabels[g.category]||g.category||'Autre')+' · '+statusLabel(g.status)+(facts?' · '+facts:'')+'</p>'+(g.description?'<p>'+esc(g.description)+'</p>':'')+(g.progress_note?'<p>'+esc(g.progress_note)+'</p>':'')+'<label>Statut <select data-goal-status="'+g.id+'">'+statusOptions.map(s=>'<option value="'+s+'" '+(s===g.status?'selected':'')+'>'+statusLabel(s)+'</option>').join('')+'</select></label></div><div class="row-actions"><button class="small-button" data-edit="goal" data-id="'+g.id+'">Modifier</button><button class="small-button danger" data-delete="goal" data-id="'+g.id+'">Supprimer</button></div></article>';
  }).join('');
  return shell('Objectifs et projets','Un seul espace pour vos objectifs généraux et vos projets de voies, blocs et grandes voies.',
    '<div class="row-actions"><button class="button button-primary" data-go="goal-new">Créer un objectif / projet</button></div><section class="panel"><h2>En cours · '+active.length+'</h2>'+ (active.length?active.map(g=>'<p>'+esc(g.title)+(g.grade?' · '+esc(g.grade):'')+' · '+statusLabel(g.status)+'</p>').join(''):empty('Aucun objectif ou projet en cours.'))+'</section><div class="data-list">'+(cards||empty('Votre liste est vide. Ajoutez un objectif ou un projet de voie.'))+'</div>');
}
async function showGoalForm(item=null) {
  const all=await rows('goals',{order:'title',ascending:true});
  const val=k=>esc(item?.[k]??'');
  const categories=['climbing','technique','endurance','strength','consistency','multipitch','running','other'];
  const disciplines=['sport','boulder','trad','multipitch','indoor','other'];
  const statuses=['not_started','in_progress','achieved','paused','abandoned'];
  const categoryLabels={climbing:'Escalade',technique:'Technique',endurance:'Endurance',strength:'Force',consistency:'Régularité',multipitch:'Grande voie',running:'Course',other:'Autre'};
  const disciplineLabels={sport:'Voie sportive',boulder:'Bloc',trad:'Trad',multipitch:'Grande voie',indoor:'Salle',other:'Autre'};
  const options=(items,current,labels={})=>items.map(v=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+esc(labels[v]||v)+'</option>').join('');
  const parents=all.filter(g=>g.id!==item?.id);
  const parentOptions=parents.map(g=>'<option value="'+g.id+'" '+(g.id===item?.parent_goal_id?'selected':'')+'>'+esc(g.title)+'</option>').join('');
  const selectedCapacityAxis=CAPACITY_AXES.find(axis=>axis.key===item?.capacity_key);
  const capacityTargetPhysicalHidden=selectedCapacityAxis?.group==='physical'?'':'hidden';
  const capacityTargetRatingHidden=['mental','technique'].includes(selectedCapacityAxis?.group)?'':'hidden';
  const capacityTargetUnit=esc(selectedCapacityAxis?.targetUnit||'valeur');
  const capacityTargetValue=val('target_value');
  const capacityTargetLevelOptions=[1,2,3,4,5].map(level=>'<option value="'+level+'" '+(Number(item?.target_level)===level?'selected':'')+'>'+level+'/5</option>').join('');
  const html='<form class="app-form panel" id="goal-form"><input type="hidden" name="id" value="'+val('id')+'"><div class="form-grid">'+
    '<label>Nom<input name="title" required maxlength="200" value="'+val('title')+'"></label>'+
    '<label>Catégorie<select name="category">'+options(categories,item?.category||'climbing',categoryLabels)+'</select></label>'+
    '<label>Cotation visée<input name="grade" maxlength="40" value="'+val('grade')+'" placeholder="7c+, 8a, 8b…"></label>'+
    '<label>Discipline<select name="discipline"><option value="">—</option>'+options(disciplines,item?.discipline||'',disciplineLabels)+'</select></label>'+
    '<label>Site / lieu<input name="location" maxlength="240" value="'+val('location')+'"></label>'+
    '<label>Secteur<input name="sector" maxlength="160" value="'+val('sector')+'"></label>'+
    '<label>Date de début<input type="date" name="started_on" value="'+val('started_on')+'"></label>'+
    '<label>Date cible<input type="date" name="target_date" value="'+val('target_date')+'"></label>'+
    '<label>Objectif parent<select name="parent_goal_id"><option value="">Aucun</option>'+parentOptions+'</select></label>'+
    '<label>Statut<select name="status">'+options(statuses,item?.status||'not_started',{not_started:'Pas commencé',in_progress:'En cours',achieved:'Atteint',paused:'En pause',abandoned:'Abandonné'})+'</select></label>'+
    '<label class="wide">Capacité à suivre (facultatif)<select name="capacity_key"><option value="">Aucune capacité associée</option>'+CAPACITY_AXES.map(axis=>'<option value="'+axis.key+'" '+(item?.capacity_key===axis.key?'selected':'')+'>'+axis.code+' · '+esc(axis.label)+'</option>').join('')+'</select><small>Lie cet objectif à un axe du radar du grimpeur.</small></label>'+
    '<label class="capacity-target-field" data-capacity-target="physical" '+capacityTargetPhysicalHidden+'>Cible physique <span data-capacity-unit>'+capacityTargetUnit+'</span><input type="number" name="target_value" min="0.1" max="100000" step="0.1" value="'+capacityTargetValue+'" inputmode="decimal"></label>'+
    '<label class="capacity-target-field" data-capacity-target="rating" '+capacityTargetRatingHidden+'>Niveau cible (1 à 5)<select name="target_level"><option value="">Choisir</option>'+capacityTargetLevelOptions+'</select></label>'+
    '<label class="wide">Description<textarea name="description" maxlength="8000">'+val('description')+'</textarea></label>'+
    '<label class="wide">Note de progression<textarea name="progress_note" maxlength="2000">'+val('progress_note')+'</textarea></label>'+
    '<label class="wide">Notes personnelles<textarea name="personal_notes" maxlength="5000">'+val('personal_notes')+'</textarea></label>'+
    '</div><button class="button auth-button" type="submit">Enregistrer</button><button type="button" class="small-button" data-view="goals">Annuler</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>';
  app.innerHTML=shell(item?'Modifier un objectif / projet':'Nouvel objectif / projet','Ajoutez une cotation, un lieu et un secteur pour suivre un projet concret, ou laissez ces champs vides pour un objectif général.',html);
  bindView();
  const goalForm=$('#goal-form'),capacitySelect=$('[name="capacity_key"]',goalForm);
  let previousCapacityKey=capacitySelect.value;
  const updateCapacityFields=()=>{
    if(capacitySelect.value!==previousCapacityKey){
      goalForm.querySelector('[data-capacity-target="physical"] input').value='';
      goalForm.querySelector('[data-capacity-target="rating"] select').value='';
      previousCapacityKey=capacitySelect.value;
    }
    const axis=CAPACITY_AXES.find(candidate=>candidate.key===capacitySelect.value);
    const physical=goalForm.querySelector('[data-capacity-target="physical"]');
    const rating=goalForm.querySelector('[data-capacity-target="rating"]');
    physical.hidden=axis?.group!=='physical';
    rating.hidden=!['mental','technique'].includes(axis?.group);
    physical.querySelector('input').required=axis?.group==='physical';
    rating.querySelector('select').required=['mental','technique'].includes(axis?.group);
    physical.querySelector('[data-capacity-unit]').textContent=axis?.targetUnit||'valeur';
    if(axis?.group!=='physical')physical.querySelector('input').value='';
    if(!['mental','technique'].includes(axis?.group))rating.querySelector('select').value='';
  };
  capacitySelect.addEventListener('change',updateCapacityFields);
  updateCapacityFields();
  goalForm.addEventListener('submit',e=>{
    e.preventDefault();
    authAction(e.currentTarget,async()=>{
      const fd=new FormData(e.currentTarget),id=fd.get('id');
      const data=Object.fromEntries(['title','category','grade','discipline','location','sector','started_on','target_date','parent_goal_id','status','description','progress_note','personal_notes'].map(k=>[k,fd.get(k)||null]));
      const axis=CAPACITY_AXES.find(candidate=>candidate.key===fd.get('capacity_key'));
      data.capacity_key=axis?.key||null;
      data.target_value=axis?.group==='physical'&&fd.get('target_value')!==''?Number(fd.get('target_value')):null;
      data.target_level=['mental','technique'].includes(axis?.group)&&fd.get('target_level')!==''?Number(fd.get('target_level')):null;
      if(axis?.group==='physical'&&(!Number.isFinite(data.target_value)||data.target_value<=0))throw new Error('Saisissez une cible physique supérieure à zéro.');
      if(['mental','technique'].includes(axis?.group)&&(!Number.isInteger(data.target_level)||data.target_level<1||data.target_level>5))throw new Error('Choisissez un niveau cible entre 1 et 5.');
      if(id){const {error}=await supabase.from('goals').update(data).eq('id',id);if(error)throw error;}
      else {const {error}=await supabase.from('goals').insert(data);if(error)throw error;}
      await render('goals');
    });
  });
}
async function showCalendar() {
  const activities=await rows('activities',{order:'activity_date',ascending:true,limit:500});
  const sessionResult=await supabase.from('coaching_sessions').select('id,title,starts_at,ends_at,status').eq('student_id',currentSession.user.id).order('starts_at',{ascending:true});if(sessionResult.error)throw sessionResult.error;
  const calendarItems=[...activities.map(a=>({date:a.activity_date,title:a.title,status:a.status,training_focus:a.training_focus,activity_type:a.activity_type})),...(sessionResult.data||[]).map(s=>({date:s.starts_at,title:`Coaching · ${s.title}`,status:s.status}))];
  const y=calendarMonth.getUTCFullYear(),m=calendarMonth.getUTCMonth();const first=new Date(Date.UTC(y,m,1));const offset=(first.getUTCDay()+6)%7;const days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const weeks=Math.ceil((offset+days)/7);let cells='';
  for(let i=0;i<weeks*7;i++){const day=i-offset+1;if(day<1||day>days){cells+='<div class="calendar-cell" aria-hidden="true"></div>';continue;}const key=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;const todays=calendarItems.filter(a=>{const d=zurichParts(new Date(a.date));return `${d.year}-${d.month}-${d.day}`===key;});cells+=`<div class="calendar-cell"><strong>${day}</strong>${todays.map(a=>`<span class="calendar-event" ${a.training_focus?'data-session-focus="'+esc(a.training_focus)+'"':''} title="${esc(a.title)} · ${statusLabel(a.status)}"><span>${esc(a.title)}</span>${sessionFocusBadge(a.training_focus)}</span>`).join('')}</div>`;}
  const label=new Intl.DateTimeFormat('fr-CH',{month:'long',year:'numeric',timeZone:'Europe/Zurich'}).format(first);
  return shell('Calendrier','Votre agenda personnel · fuseau Europe/Zurich.',`<div class="page-heading"><button class="small-button" id="calendar-prev" aria-label="Mois précédent">←</button><strong>${esc(label)}</strong><button class="small-button" id="calendar-next" aria-label="Mois suivant">→</button><button class="small-button" data-go="activity-new">Planifier</button></div><div class="session-focus-calendar-legend">${SESSION_FOCUS.map(item=>sessionFocusBadge(item.id)).join('')}</div><div class="calendar-grid" role="grid" aria-label="Calendrier du mois"><div class="calendar-cell"><strong>Lun</strong></div><div class="calendar-cell"><strong>Mar</strong></div><div class="calendar-cell"><strong>Mer</strong></div><div class="calendar-cell"><strong>Jeu</strong></div><div class="calendar-cell"><strong>Ven</strong></div><div class="calendar-cell"><strong>Sam</strong></div><div class="calendar-cell"><strong>Dim</strong></div>${cells}</div><section class="panel"><h2>Éléments du mois</h2>${calendarItems.filter(a=>{const d=zurichParts(new Date(a.date));return +d.year===y&&+d.month===m+1;}).map(a=>`<p>${dateText(a.date)} · ${esc(a.title)} · ${statusLabel(a.status)} ${sessionFocusBadge(a.training_focus)}</p>`).join('')||empty('Aucune activité planifiée ce mois.')}</section>`);
}
async function showInvitations() {
  const { data: isAdmin, error: adminError } = await supabase.rpc('is_climbing_beta_admin');
  if (adminError) throw adminError;
  if (!isAdmin) throw new Error('Accès administrateur requis.');
  const { data: requests, error } = await supabase.from('app_access_requests')
    .select('id,display_name,email_normalized,purpose,details,status,created_at')
    .order('created_at', { ascending:false }).limit(100);
  if (error) throw error;
  const purposes = {
    personal_tracking:'Suivi personnel', training:'Entraînement', coaching:'Suivi coaching',
    community:'Communauté Beta Climbing', guide:'Guide, secteurs et voies', other:'Autre'
  };
  const cards = (requests || []).map(item => { const purposeText=String(item.purpose||'').split(',').map(code=>purposes[code]||code).join(', '); return `<article class="data-row" data-access-request="${esc(item.id)}">
    <div><h3>${esc(item.display_name)} · ${esc(item.email_normalized)}</h3>
      <p>${esc(purposeText)} · ${statusLabel(item.status)} · ${dateText(item.created_at)}</p>
      ${item.details ? `<p>${esc(item.details)}</p>` : ''}
    </div><div class="row-actions">${item.status==='pending' ? `<button class="small-button" type="button" data-use-invite data-email="${esc(item.email_normalized)}" data-request-id="${esc(item.id)}">Préparer une invitation</button>` : ''}
    </div></article>`; }).join('');
  return shell('Demandes d’invitation','My Progress et Beta Climbing partagent le même accès sur invitation.',`
    <section class="panel"><h2>Créer une invitation</h2>
      <p>Une invitation est personnelle, liée à une adresse e-mail, utilisable une fois et valable 14 jours.</p>
      <form id="access-invite-form" class="app-form"><input type="hidden" name="request_id">
        <label>Adresse e-mail<input type="email" name="email" required maxlength="254" placeholder="grimpeur@email.com"></label>
        <button class="button auth-button" type="submit">Créer le lien d’invitation</button>
        <div class="form-message" id="invite-result" role="status" aria-live="polite" hidden></div>
      </form>
    </section>
    <section class="panel"><h2>Demandes reçues</h2><p><strong>${(requests||[]).filter(item=>item.status==='pending').length}</strong> en attente</p>
      <div class="data-list">${cards || empty('Aucune demande reçue.')}</div>
    </section>`);
}

async function issueAppInvite(email, requestId = '') {
  const { data: token, error } = await supabase.rpc('create_climbing_beta_invite', { p_email:email.trim() });
  if (error) throw error;
  if (requestId) {
    const { error:updateError } = await supabase.from('app_access_requests').update({
      status:'invited', reviewed_at:new Date().toISOString(), reviewed_by:currentSession.user.id
    }).eq('id',requestId);
    if (updateError) throw updateError;
  }
  const link = new URL('register.html', location.href);
  link.searchParams.set('invite', token);
  const target = $('#invite-result');
  if (target) {
    target.innerHTML = `<strong>Invitation créée · valable 14 jours</strong><p data-no-translate>${esc(link.href)}</p><button class="small-button" type="button" id="copy-app-invite">Copier le lien</button>`;
    target.hidden = false;
    $('#copy-app-invite')?.addEventListener('click', () => navigator.clipboard.writeText(link.href));
  }
  if (requestId) {
    const card = app.querySelector(`[data-access-request="${CSS.escape(requestId)}"]`);
    card?.querySelector('[data-use-invite]')?.remove();
    const status = document.createElement('span'); status.className='status-pill'; status.textContent='Invitation créée';
    card?.querySelector('.row-actions')?.append(status);
  }
}

async function showProfile() {
  const [{data:profile,error:profileError},{data:access,error:accessError}]=await Promise.all([
    supabase.from('profiles').select('*').eq('id',currentSession.user.id).single(),
    supabase.from('coach_access').select('status,share_data,share_consented_at,revoked_at').eq('student_id',currentSession.user.id).maybeSingle(),
  ]);
  if(profileError)throw profileError;if(accessError)throw accessError;
  return shell('Profil & données','Gérez votre profil et vos choix de partage.',`<form class="app-form panel" id="profile-form"><h2>Profil sportif</h2><div class="form-grid"><label>Nom affiché<input name="display_name" maxlength="100" value="${esc(profile.display_name||'')}"></label><label>Prénom préféré<input name="preferred_name" maxlength="100" value="${esc(profile.preferred_name||'')}"></label><label>Années de pratique<input type="number" name="experience_years" min="0" max="100" value="${esc(profile.experience_years??'')}"></label><label>Fréquence d’entraînement<input name="training_frequency" maxlength="200" value="${esc(profile.training_frequency||'')}"></label><label>Niveau max. en voie<input name="grade_rope" maxlength="40" value="${esc(profile.current_levels?.rope||'')}" placeholder="6a, 7b…"></label><label>Niveau max. en bloc<input name="grade_boulder" maxlength="40" value="${esc(profile.current_levels?.boulder||'')}" placeholder="6A, 7B…"></label><label class="wide">Expérience d’escalade<textarea name="climbing_experience" maxlength="4000">${esc(profile.climbing_experience||'')}</textarea></label><label class="wide">Styles appréciés (séparés par des virgules)<input name="preferred_styles" value="${esc((profile.preferred_styles||[]).join(', '))}"></label><label class="wide">Objectifs personnels<textarea name="objectives" maxlength="4000">${esc(profile.objectives||'')}</textarea></label><label class="wide">Points forts<textarea name="strengths" maxlength="4000">${esc(profile.strengths||'')}</textarea></label><label class="wide">À travailler<textarea name="areas_to_improve" maxlength="4000">${esc(profile.areas_to_improve||'')}</textarea></label><label class="wide">Sports préférés (séparés par des virgules)<input name="preferred_sports" value="${esc((profile.preferred_sports||[]).join(', '))}"></label><label class="wide">Notes personnelles<textarea name="personal_notes" maxlength="4000">${esc(profile.personal_notes||'')}</textarea></label></div><button class="button auth-button" type="submit">Enregistrer le profil</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>
    <section class="panel"><h2>Accès coaching</h2>${access?`<p>Statut : <strong>${statusLabel(access.status)}</strong>${access.share_data?` · Partage actif depuis ${dateText(access.share_consented_at)}`:''}</p>${access.status==='active'?`<button class="small-button" id="${access.share_data?'stop-sharing':'start-sharing'}">${access.share_data?'Désactiver le partage':'Autoriser le partage de mes données'}</button>`:''}${access.status==='requested'?'<p>Votre demande attend la réponse du professeur.</p>':''}${access.status==='revoked'?'<button class="small-button" id="request-coach">Demander à nouveau le suivi</button>':''}${access.status!=='revoked'?'<button class="small-button danger" id="revoke-coach">Révoquer l’accès coaching</button>':''}`: '<p>Vous pouvez demander à être relié au coach Vertical Horizons. Le partage des données restera désactivé jusqu’à votre autorisation explicite.</p><button class="small-button" id="request-coach">Demander le suivi coaching</button>'}</section>
    <section class="panel"><h2>Compte et données</h2><p>Email du compte : ${esc(currentSession.user.email||'')}</p><p>Pour changer votre mot de passe, demandez un lien sécurisé envoyé à l’adresse de ce compte. Vous pouvez aussi exporter ou supprimer vos données.</p><div class="row-actions"><a class="small-button" href="reset.html">Changer le mot de passe</a><button class="small-button" id="export-data">Exporter mes données JSON</button><button class="small-button danger" id="delete-account">Demander la suppression du compte</button></div><dialog id="delete-dialog" class="auth-box"><form id="delete-reauth-form" class="auth-form"><h2>Confirmer la suppression</h2><p>Pour confirmer votre identité, saisissez le mot de passe actuel et le texte demandé. Cette action supprime le compte et les données associées.</p><label>Mot de passe actuel<input type="password" name="current_password" autocomplete="current-password" required maxlength="128"></label><label>Saisissez SUPPRIMER MON COMPTE<input name="confirmation" required autocomplete="off"></label><div class="row-actions"><button class="button auth-button" type="submit">Confirmer la suppression</button><button type="button" class="small-button" data-close-delete>Annuler</button></div><div class="form-message" role="status" aria-live="polite" hidden></div></form></dialog><p class="form-message" id="data-message" role="status" aria-live="polite" hidden></p></section>`);
}

async function coachCatalog(){
 const remote=await loadTrainingCatalog(),local=new Map(TESTS.map(test=>[test.id,test]));
 const merged=remote.map(test=>({...test,...(local.get(test.id)||{})})),present=new Set(merged.map(test=>test.id));
 return [...merged,...TESTS.filter(test=>!present.has(test.id))];
}
function coachResultChart(results,catalog){
 const groups=new Map();
 for(const item of results||[]){
  const key=JSON.stringify([item.testId,item.protocolLabel,item.side||'',item.conditions||'',item.equipment||'',item.unit]);
  groups.set(key,[...(groups.get(key)||[]),item]);
 }
 const series=[...groups.values()].filter(items=>items.length>=2).map(items=>items.sort((a,b)=>a.date.localeCompare(b.date)));
 series.sort((a,b)=>b[b.length-1].date.localeCompare(a[a.length-1].date));
 const chosen=series[0];
 if(!chosen)return '<div class="coach-chart-empty">Deux résultats avec le même protocole, le même côté et le même matériel seront nécessaires pour afficher une courbe.</div>';
 const test=catalog.find(item=>item.id===chosen[0].testId);
 let plotted=chosen;
 let unit=chosen[0].unit||'';
 let label=test?.name||'Test physique';
 if(['doigts-isometriques','half-crimp-20mm'].includes(chosen[0].testId)){
  plotted=chosen.filter(item=>Number(item.bodyweight)>0).map(item=>({...item,value:Number(item.value)/Number(item.bodyweight)*100}));
  if(plotted.length<2)return '<div class="coach-chart-empty">Pour afficher la courbe de force relative, il faut au moins deux mesures comparables avec le poids corporel renseigné.</div>';
  unit='% du poids corporel';label+=' · charge relative';
 }
 const min=Math.min(...plotted.map(item=>Number(item.value))),max=Math.max(...plotted.map(item=>Number(item.value))),range=max-min||1;
 const points=plotted.map((item,index)=>(24+index*252/(plotted.length-1))+','+(105-(Number(item.value)-min)*75/range)).join(' ');
 return '<div class="coach-chart"><small>ÉVOLUTION · SÉRIE COMPARABLE</small><strong>'+esc(label)+'</strong><svg viewBox="0 0 300 125" role="img" aria-label="Évolution de '+esc(label)+'"><path d="M24 12V105H282" fill="none" stroke="#cbd4cc"/><polyline points="'+points+'" fill="none" stroke="#d58c55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'+plotted.map((item,index)=>'<circle cx="'+(24+index*252/(plotted.length-1))+'" cy="'+(105-(Number(item.value)-min)*75/range)+'" r="4" fill="#203c35"><title>'+dateText(item.date)+': '+esc(item.value)+' '+esc(unit)+'</title></circle>').join('')+'</svg><p>'+plotted.length+' mesures · '+esc(unit)+' · configuration identique requise</p></div>';
}
function coachTrainingResultForm(studentId,catalog){
 if(!catalog.length)return '<p class="empty-state">Aucun test disponible.</p>';
 const choices=(test,key)=>test[key]||[key==='conditionsOptions'?'Protocole de référence':'Matériel de référence','Autre variante (préciser en remarque)'];
 return '<form class="app-form coach-quick-form" id="coach-training-result-form"><input type="hidden" name="student_id" value="'+studentId+'"><p class="coach-form-kicker">AJOUT RAPIDE · ÉVALUATION PHYSIQUE</p><label>Test<select id="coach-training-test" name="test_id" required>'+catalog.map((test,index)=>'<option value="'+esc(test.id)+'" data-unit="'+esc(test.unit)+'" data-side="'+(test.sideMode?'true':'false')+'" data-bodyweight="'+(test.trackBodyweight?'true':'false')+'" data-bodyweight-required="'+(test.bodyweightRequired?'true':'false')+'" data-conditions="'+esc(JSON.stringify(choices(test,'conditionsOptions')))+'" data-equipment="'+esc(JSON.stringify(choices(test,'equipmentOptions')))+'" '+(index===0?'selected':'')+'>'+esc(test.name)+'</option>').join('')+'</select></label><div class="form-grid"><label>Résultat · <span id="coach-training-unit">'+esc(catalog[0].unit)+'</span><input type="number" name="value" min="0" step="any" required inputmode="decimal"></label><label>Date<input type="date" name="date" value="'+zurichDateInput()+'" required></label><label id="coach-training-side-field">Côté évalué<select name="side"><option value="">Choisir un côté</option><option value="Gauche">Gauche</option><option value="Droit">Droit</option></select></label><label id="coach-training-weight-field">Poids corporel (kg)<input type="number" name="bodyweight" min="20" max="300" step="0.1" inputmode="decimal"></label></div><label>Configuration réalisée<select id="coach-training-conditions" name="conditions" required>'+choices(catalog[0],'conditionsOptions').map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('')+'</select></label><label>Matériel utilisé<select id="coach-training-equipment" name="equipment">'+choices(catalog[0],'equipmentOptions').map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('')+'</select></label><details class="coach-optional-fields"><summary>Précision ou remarque (facultatif)</summary><label>Note<textarea name="notes" maxlength="600" placeholder="Variante, hauteur de cible, assistance ou observation utile"></textarea></label></details><button class="button auth-button" type="submit">Enregistrer le résultat</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>';
}
function coachTrainingPanel(studentId,shared,catalog){
  if(!shared)return '<section class="panel"><h3>Entraînement</h3><p class="empty-state">Aucune autorisation de partage pour les données de suivi.</p></section>';
  const tests=shared.consent.share_test_results?'<section class="coach-training-results"><div class="coach-section-heading"><div><p class="coach-form-kicker">PHYSICAL · MESURES PARTAGÉES</p><h3>Résultats de tests</h3></div><strong>'+shared.results.length+'</strong></div>'+coachResultChart(shared.results,catalog)+shared.results.map(r=>'<article class="data-row"><div><strong>'+esc(catalog.find(t=>t.id===r.testId)?.name||r.testId)+'</strong><p>'+dateText(r.date)+' · '+esc(r.value)+' '+esc(r.unit)+' · '+esc(r.protocolLabel)+'</p><small>Saisi par '+(r.enteredBySelf?'le client':'le professeur')+' · '+esc(r.conditions)+'</small></div></article>').join('')+coachTrainingResultForm(studentId,catalog)+'</section>':'<p class="empty-state">Les résultats de tests restent privés. Le client n’a pas activé le partage de cette catégorie.</p>';
  const reflections=shared.consent.share_self_assessments?'<h4>Auto-évaluations partagées</h4>'+shared.reflections.map(r=>'<article class="data-row"><div><strong>'+dateText(r.date)+' · '+esc(r.questionnaireVersion)+'</strong><p>'+Object.entries(r.scores||{}).map(([key,value])=>esc(key)+': '+esc(value)+'/5').join(' · ')+'</p>'+(r.strength?'<small>Point d’appui : '+esc(r.strength)+'</small>':'')+'</div></article>').join('')||'<p>Aucune auto-évaluation partagée.</p>':'<p class="empty-state">Les auto-évaluations restent privées. Le client n’a pas activé leur partage.</p>';
  const observations=shared.observations.map(item=>'<article class="data-row"><div><strong>'+dateText(item.date)+' · '+esc(item.domain)+'</strong><p>'+esc(item.observation)+'</p>'+(item.nextFocus?'<small>Prochain point : '+esc(item.nextFocus)+'</small>':'')+'</div></article>').join('')||'<p>Aucune observation pédagogique consignée.</p>';
  const observationForm=shared.consent.allow_coach_observations?'<form class="app-form" id="coach-training-observation-form"><input type="hidden" name="student_id" value="'+studentId+'"><div class="form-grid"><label>Date<input type="date" name="date" value="'+zurichDateInput()+'" required></label><label>Domaine<select name="domain"><option value="physical">Physique</option><option value="mental">Mental</option><option value="motivation">Motivation</option><option value="technique">Technique</option><option value="tactics">Tactique</option><option value="autonomy">Autonomie</option></select></label></div><label>Observation<textarea name="observation" required maxlength="3000"></textarea></label><label>Prochain axe de travail<textarea name="next_focus" maxlength="1000"></textarea></label><button class="small-button" type="submit">Enregistrer une observation</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>':'<p class="empty-state">Le client n’a pas autorisé les observations du professeur.</p>';
  const permitted=shared.consent.allow_coach_observations?(shared.safetyPermissions||[]).filter(item=>item.allowCoachObservation&&(!item.expiresAt||Date.parse(item.expiresAt)>Date.now())):[];
  const allowedSkills=SAFETY_GROUPS.flatMap(group=>group.skills.map(([id,label])=>({contextId:group.id,contextLabel:group.title,competencyId:id,label}))).filter(skill=>permitted.some(item=>item.contextId===skill.contextId&&item.competencyId===skill.competencyId));
  const safetyHistory=(shared.safetyObservations||[]).map(item=>{
    const skill=SAFETY_GROUPS.flatMap(group=>group.skills.map(([id,label])=>({contextId:group.id,contextLabel:group.title,competencyId:id,label}))).find(row=>row.contextId===item.contextId&&row.competencyId===item.competencyId);
    const observed=item.evidenceStatus==='observed';
    return '<article class="data-row coach-safety-observation"><div><small>'+esc(skill?.contextLabel||item.contextId)+' · '+dateText(item.date)+'</small><strong>'+esc(skill?.label||item.competencyId)+'</strong><p>'+(observed?'Niveau observé · '+item.observedLevel+'/4':'Éléments insuffisants')+(item.setting?' · '+esc(item.setting):'')+'</p><p>'+esc(item.observation)+'</p>'+(item.nextFocus?'<small>Prochain point de travail · '+esc(item.nextFocus)+'</small>':'')+'</div></article>';
  }).join('')||'<p class="empty-state">Aucune observation enregistrée pour les compétences actuellement autorisées.</p>';
  const safetyForm=allowedSkills.length?'<form class="app-form" id="coach-safety-observation-form"><input type="hidden" name="student_id" value="'+studentId+'"><label>Compétence autorisée<select name="competency" required><option value="">Choisir une compétence</option>'+allowedSkills.map(item=>'<option value="'+esc(item.contextId+':'+item.competencyId)+'">'+esc(item.contextLabel)+' · '+esc(item.label)+'</option>').join('')+'</select></label><div class="form-grid"><label>Date de l’observation<input type="date" name="date" value="'+zurichDateInput()+'" required></label><label>Éléments recueillis<select name="evidence_status" id="coach-safety-evidence-status"><option value="observed">Tâche observée</option><option value="insufficient_evidence">Éléments insuffisants</option></select></label></div><label id="coach-safety-level-field">Niveau observé<select name="observed_level" required><option value="">Choisir</option><option value="1">1 · Principes connus</option><option value="2">2 · Réalisé avec supervision</option><option value="3">3 · Autonomie en situation habituelle</option><option value="4">4 · Adaptation à des situations complexes</option></select></label><label>Contexte / environnement<textarea name="setting" maxlength="500" placeholder="Lieu, matériel, conditions ou situation précise"></textarea></label><label>Observation factuelle<textarea name="observation" required maxlength="3000" placeholder="Décrire les actions effectivement observées, sans extrapoler au-delà de la situation."></textarea></label><label>Prochain point de travail<textarea name="next_focus" maxlength="1000"></textarea></label><p class="empty-state">Une observation est un relevé contextuel, pas une certification. « Éléments insuffisants » n’est pas une note négative.</p><button class="small-button" type="submit">Enregistrer l’observation Safety</button><div class="form-message" role="status" aria-live="polite" hidden></div></form>':'<p class="empty-state">'+(shared.consent.allow_coach_observations?'Aucune compétence n’est actuellement autorisée pour une observation. Le client peut gérer ses autorisations par compétence dans My Progress.':'Le client n’a pas activé le consentement général aux observations du professeur.')+'</p>';
  return '<section class="panel"><h3>Entraînement · autorisations indépendantes</h3><p class="empty-state">Les données ci-dessous sont affichées selon les consentements dédiés et les policies RLS. Retirer « Partage du carnet » ne remplace pas ces permissions d’entraînement.</p>'+tests+reflections+'<h4>Observations pédagogiques générales</h4>'+observations+observationForm+'<div class="coach-safety-section"><h4>Technical & Safety · compétences autorisées</h4><p class="empty-state">Seules les compétences autorisées, non expirées et couvertes par le consentement général sont proposées. Les règles RLS contrôlent chaque lecture et écriture.</p>'+safetyHistory+safetyForm+'</div></section>';
}
function updateCoachSessionPreview(form){
 if(!form)return;const date=form.elements.session_date?.value,time=form.elements.start_time?.value,duration=form.elements.duration_minutes?.value,node=form.querySelector('#coach-session-preview');
 if(!node||!date||!time||!duration)return;node.textContent='Fin prévue : '+zurichEndLocal(date,time,duration).time+' · durée '+duration+' min';
}
function coachSessionForm(studentId,shareData=true){
 const times=Array.from({length:33},(_,index)=>{const minutes=360+index*30;return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}),durations=[45,60,90,120,150,180];
 return '<section class="coach-scheduler"><div class="coach-scheduler-heading"><div><p class="coach-form-kicker">ORGANISATION</p><h3>Planifier une séance</h3><p>Choisissez le jour, l’heure de départ et la durée. La fin est calculée automatiquement.</p></div><span class="coach-scheduler-icon">↗</span></div><form class="app-form" id="coach-session-form"><input type="hidden" name="student_id" value="'+studentId+'"><label>Titre<input name="title" required maxlength="200" value="Séance de coaching"></label><div class="coach-time-grid"><label>Date<input type="date" name="session_date" value="'+zurichDateInput()+'" required></label><label>Heure de début<select name="start_time" required>'+times.map(time=>'<option value="'+time+'" '+(time==='18:00'?'selected':'')+'>'+time+'</option>').join('')+'</select></label><label>Durée<select name="duration_minutes" required>'+durations.map(minutes=>'<option value="'+minutes+'" '+(minutes===120?'selected':'')+'>'+minutes+' min · '+(minutes/60)+' h</option>').join('')+'</select></label></div><p class="coach-session-preview" id="coach-session-preview">Fin prévue : 20:00 · durée 120 min</p><details class="coach-optional-fields"><summary>Lieu et informations complémentaires (facultatifs)</summary><label>Lieu<input name="location" maxlength="240" placeholder="Salle, falaise ou rendez-vous"></label><label>'+(shareData?'Informations visibles par l’élève':'Informations pour l’élève')+'<textarea name="student_details" maxlength="3000" placeholder="Matériel à prévoir, point de rendez-vous, objectif de la séance…"></textarea></label></details><button class="button auth-button" type="submit">Confirmer la séance</button><div class="form-message" role="status" aria-live="polite" hidden></div></form></section>';
}
function bindCoachTrainingForm(){
 const form=$('#coach-training-result-form'),select=$('#coach-training-test');if(!form||!select)return;
 const apply=()=>{const option=select.selectedOptions[0];if(!option)return;const update=(selector,key)=>{const node=form.querySelector(selector);if(!node)return;let values=[];try{values=JSON.parse(option.dataset[key]||'[]');}catch{}node.innerHTML=values.map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('');};
 update('#coach-training-conditions','conditions');update('#coach-training-equipment','equipment');
 const unit=form.querySelector('#coach-training-unit');if(unit)unit.textContent=option.dataset.unit||'';
 const sideField=form.querySelector('#coach-training-side-field'),side=sideField?.querySelector('select'),weightField=form.querySelector('#coach-training-weight-field'),weight=weightField?.querySelector('input');
 const needsSide=option.dataset.side==='true',needsWeight=option.dataset.bodyweight==='true';
 if(sideField)sideField.hidden=!needsSide;if(side){side.disabled=!needsSide;side.required=needsSide;if(!needsSide)side.value='';}
 if(weightField)weightField.hidden=!needsWeight;if(weight){weight.disabled=!needsWeight;weight.required=needsWeight&&option.dataset.bodyweightRequired==='true';if(!needsWeight)weight.value='';}
 };
 select.addEventListener('change',apply);apply();
}
async function showCoach() {
  const {data:isCoach,error}=await supabase.rpc('is_coach');if(error)throw error;if(!isCoach)throw new Error('Accès coach requis.');
  const relations=await rows('coach_access',{order:'requested_at'});
  const entries=await Promise.all(relations.filter(r=>r.status!=='revoked').map(async r=>{
    const {data:profile}=r.share_data?await supabase.from('profiles').select('display_name,preferred_name,objectives').eq('id',r.student_id).maybeSingle():{data:null};
    return {r,profile};
  }));
  const requestedStudent=new URLSearchParams(location.search).get('student');
  const selected=requestedStudent&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedStudent)?requestedStudent:null;
  let detail='';
  if(selected){const rel=relations.find(r=>r.student_id===selected&&r.status==='active');if(rel){let trainingPanel='',sharedTestCount=0;try{const [shared,catalog]=await Promise.all([loadCoachTraining([rel]),coachCatalog()]);sharedTestCount=shared[0]?.results?.length||0;trainingPanel=coachTrainingPanel(selected,shared[0],catalog);}catch(error){trainingPanel=`<section class="panel"><h3>Entraînement</h3><p class="form-message error">${esc(trainingErrorMessage(error))}</p></section>`;}
    if(rel.share_data){const [profile,activities,goals,ascents,training,notes]=await Promise.all([
      supabase.from('profiles').select('display_name,preferred_name,objectives,current_levels').eq('id',selected).maybeSingle(),
      rows('activities',{eq:{user_id:selected},order:'activity_date',limit:30}),rows('goals',{eq:{user_id:selected}}),rows('ascents',{eq:{user_id:selected},order:'climbed_on',limit:30}),rows('training_exercises',{eq:{user_id:selected}}),rows('coach_notes',{eq:{student_id:selected,coach_id:currentSession.user.id},order:'noted_at'}),
    ]);
      const {data:sessions,error:sessionsError}=await supabase.from('coaching_sessions').select('*').eq('student_id',selected).order('starts_at',{ascending:true});if(sessionsError)throw sessionsError;
      detail=`<section class="panel"><div class="coach-student-identity"><p class="coach-form-kicker">FICHE DU GRIMPEUR</p><h2>${esc(profile.data?.display_name||profile.data?.preferred_name||'Nom non renseigné')}</h2><span>Profil partagé par le client</span></div><div class="coach-metric-grid"><article><span>Activités partagées</span><strong>${activities.length}</strong><small>Dans le carnet</small></article><article><span>Tests physiques</span><strong>${trainingPanel?sharedTestCount:0}</strong><small>Autorisés ci-dessus</small></article><article><span>Exercices consignés</span><strong>${training.length}</strong><small>Blocs d’entraînement</small></article><article><span>Essais de voies / blocs</span><strong>${ascents.length}</strong><small>Historique disponible</small></article></div>${trainingPanel}<p>Objectifs : ${esc(profile.data?.objectives||'—')}</p><h3>Séances récentes</h3>${activities.map(a=>`<article class="data-row coach-timeline-row"><div><strong>${esc(a.title)}</strong><p>${dateText(a.activity_date)} · ${humanType(a.activity_type)}</p></div></article>`).join('')||empty('Pas encore de séance partagée.')}<h3>Entraînement · ${training.length} exercices</h3>${training.slice(0,10).map(e=>`<article class="data-row coach-timeline-row"><div><strong>${esc(e.exercise_name)}</strong><p>${e.sets??'—'} séries · ${e.repetitions??'—'} répétitions</p></div></article>`).join('')||'<p>Aucun exercice consigné.</p>'}<h3>Essais récents</h3>${ascents.map(a=>`<article class="data-row coach-timeline-row"><div><strong>${esc(a.route_name)}${a.grade?` · ${esc(a.grade)}`:''}</strong><p>${dateText(a.climbed_on)} · ${statusLabel(a.status)}</p></div></article>`).join('')||'<p>Aucun essai consigné.</p>'}<h3>Objectifs et projets · ${goals.length}</h3>${goals.map(g=>`<p>${esc(g.title)}${g.grade?` · ${esc(g.grade)}`:''}${g.location?` · ${esc(g.location)}`:''} · ${statusLabel(g.status)}</p>`).join('')}<h3>Planifier une séance</h3>${coachSessionForm(selected,true)}<h3>Séances de coaching</h3>${sessions.map(s=>`<article class="data-row"><div><strong>${esc(s.title)}</strong><p>${dateText(s.starts_at)} · ${statusLabel(s.status)}${s.location?` · ${esc(s.location)}`:''}</p></div><button class="small-button" data-session-complete="${s.id}">${s.status==='completed'?'Terminée':'Marquer terminée'}</button></article>`).join('')||'<p>Aucune séance planifiée.</p>'}<h3>Notes privées du coach</h3>${notes.map(n=>`<article class="data-row"><p>${dateText(n.noted_at)} · ${esc(n.note)}</p><button class="small-button danger" data-delete="coach-note" data-id="${n.id}">Supprimer</button></article>`).join('')||'<p>Aucune note privée.</p>'}<form class="app-form" id="coach-note-form"><input type="hidden" name="student_id" value="${selected}"><label>Note visible uniquement par le coach<textarea required maxlength="8000" name="note"></textarea></label><button class="button auth-button" type="submit">Enregistrer la note</button><div class="form-message" role="status" aria-live="polite" hidden></div></form></section>`;
    } else {
      const [sessions,notes]=await Promise.all([
        supabase.from('coaching_sessions').select('*').eq('student_id',selected).order('starts_at',{ascending:true}),
        rows('coach_notes',{eq:{student_id:selected,coach_id:currentSession.user.id},order:'noted_at'}),
      ]);if(sessions.error)throw sessions.error;
      detail=`<section class="panel"><div class="coach-student-identity coach-identity-private"><p class="coach-form-kicker">FICHE DE SUIVI</p><h2>Identité non partagée</h2><span>Référence : ${selected.slice(0,8)} · Le client peut autoriser « Partage du carnet » pour partager son nom et son profil.</span></div>${trainingPanel}<p class="empty-state">L’élève n’a pas activé le partage de son carnet. Ses données personnelles restent masquées. Vous pouvez toutefois planifier les rendez-vous liés à la relation de coaching approuvée.</p>${coachSessionForm(selected,false)}<h3>Séances planifiées</h3>${(sessions.data||[]).map(s=>`<p>${dateText(s.starts_at)} · ${esc(s.title)} · ${statusLabel(s.status)}</p>`).join('')||'<p>Aucune séance planifiée.</p>'}<h3>Notes privées du coach</h3>${notes.map(n=>`<article class="data-row"><p>${dateText(n.noted_at)} · ${esc(n.note)}</p><button class="small-button danger" data-delete="coach-note" data-id="${n.id}">Supprimer</button></article>`).join('')||'<p>Aucune note privée.</p>'}<form class="app-form" id="coach-note-form"><input type="hidden" name="student_id" value="${selected}"><label>Note visible uniquement par le coach<textarea required maxlength="8000" name="note"></textarea></label><button class="button auth-button" type="submit">Enregistrer la note</button><div class="form-message" role="status" aria-live="polite" hidden></div></form></section>`;
    }
  }}
  return shell('Suivi coaching','Demandes, élèves ayant autorisé le partage et notes privées.',`<label>Rechercher un élève <input id="coach-search" type="search" placeholder="Nom ou identifiant"></label><div class="data-list">${entries.map(({r,profile})=>`<article class="data-row" data-coach-student data-search="${esc(`${profile?.display_name||profile?.preferred_name||'identité non partagée '+r.student_id}`.toLowerCase())}"><div><h3>${esc(profile?.display_name||profile?.preferred_name||'Identité non partagée')}</h3><p>${statusLabel(r.status)} · ${r.share_data?'Partage autorisé':'Partage désactivé'} · demande ${dateText(r.requested_at)}</p></div><div class="row-actions">${r.status==='requested'?`<button class="small-button" data-approve="${r.student_id}" data-value="true">Accepter</button><button class="small-button danger" data-approve="${r.student_id}" data-value="false">Refuser</button>`:''}${r.status==='active'?`<a class="small-button" href="?student=${r.student_id}">Consulter</a>`:''}</div></article>`).join('')||empty('Aucune demande de suivi.')}</div>${detail}`);
}
async function render(view=currentView) {
  currentView=view;const activeView=view==='training-coach'?'training-coach':view==='training-library'?'training-library':(view.startsWith('training-')?'training':view);$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===activeView));
  photoObjectUrls.forEach(url=>URL.revokeObjectURL(url));photoObjectUrls=[];
  try {
    if(view==='training-coach') { app.innerHTML=await renderTrainingCoach(currentSession?.user?.id);bindTrainingCoach(app,{userId:currentSession?.user?.id,onSaved:()=>render('training-coach')}); }
    else if(view.startsWith('training')) { app.innerHTML=await renderTraining(view,{userId:currentSession?.user?.id,mode:currentTrainingMode});bindTraining(app,navigate,{userId:currentSession?.user?.id,mode:currentTrainingMode,onModeChange:(mode)=>{currentTrainingMode=mode;render(currentView);},onPlan:(plan)=>showActivityForm(plan)}); }
    else { const output=({home:showHome,activities:showActivities,logbook:showLogbook,goals:showGoals,calendar:showCalendar,profile:showProfile,coach:showCoach,invitations:showInvitations}[view]||showHome);app.innerHTML=await output();bindView(); }
  } catch(error) { app.innerHTML=`<h1>Impossible de charger cette page</h1><p class="form-message error">${esc(friendly(error))}</p><button class="small-button" data-view="home">Retour à l’accueil</button>`;bindView(); }
}
function navigate(view) { if(view==='beta'){location.href='climbing/index.html';return;} if(view==='activity-new'){showActivityForm();return;} if(view==='logbook-new'){render('logbook').then(()=>$('#logbook-toggle-ascent')?.click());return;} if(view==='goal-new'){showGoalForm();return;} if(view==='project-new'){showGoalForm();return;} render(view); }
function bindView() {
  $$('[data-view]',app).forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
  $$('[data-go]',app).forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
  $('#calendar-prev')?.addEventListener('click',()=>{calendarMonth=new Date(Date.UTC(calendarMonth.getUTCFullYear(),calendarMonth.getUTCMonth()-1,1));render('calendar');});
  $('#calendar-next')?.addEventListener('click',()=>{calendarMonth=new Date(Date.UTC(calendarMonth.getUTCFullYear(),calendarMonth.getUTCMonth()+1,1));render('calendar');});
  const af=$('#activity-form');if(af){const type=$('[name="activity_type"]',af);type.addEventListener('change',()=>{$('#exercise-fieldset',af).hidden=!['climbing_training','strength_training'].includes(type.value);});$('#add-exercise',af)?.addEventListener('click',()=>addExercise());}
  $('#activity-search')?.addEventListener('input',filterActivities);$('#activity-filter')?.addEventListener('change',filterActivities);
  $('#coach-search')?.addEventListener('input',()=>{const value=$('#coach-search').value.trim().toLowerCase();$$('[data-coach-student]',app).forEach(row=>{row.hidden=!row.dataset.search.includes(value);});});
  const updateLogbookVisibility=()=>{
    const value=($('#logbook-search')?.value||'').trim().toLowerCase();
    $('[data-ascent-row]',app).forEach(row=>{const matches=!value||row.dataset.search.includes(value);row.hidden=!matches||(row.dataset.logbookExtra==='true'&&!logbookShowAll&&!value);});
    $('[data-logbook-group]',app).forEach(group=>{group.hidden=!$('[data-ascent-row]:not([hidden])',group).length;});
  };
  const routeCountry=$('#map-route-country'),routeZone=$('#map-route-zone'),routeSector=$('#map-route-sector'),routeSelect=$('#map-route-select'),routeCreate=$('#map-route-create-link');
  const fillSelect=(node,placeholder,items,selected='')=>{if(!node)return;node.innerHTML='<option value="">'+placeholder+'</option>'+items.map(item=>'<option value="'+esc(item.value)+'" '+(item.value===selected?'selected':'')+'>'+esc(item.label)+'</option>').join('');};
  const sectorsForSiteIds=ids=>mapSectors.filter(sector=>ids.includes(sector.site_id));
  routeCountry?.addEventListener('change',()=>{const country=routeCountry.value;const zones=[...new Set(sitesForCountry(country).map(zoneForSite))].sort((a,b)=>a.localeCompare(b,'fr')).map(value=>({value,label:value}));fillSelect(routeZone,'Choisir une zone',zones);fillSelect(routeSector,'Choisir un secteur',[]);fillSelect(routeSelect,'Aucune voie liée',[]);if(routeCreate)routeCreate.href='climbing/index.html?view=mapping';});
  routeZone?.addEventListener('change',()=>{const country=routeCountry.value,zone=routeZone.value,sites=sitesForCountry(country).filter(site=>zoneForSite(site)===zone),ids=sites.map(site=>site.id);const sectors=sectorsForSiteIds(ids).sort((a,b)=>a.sector_name.localeCompare(b.sector_name,'fr')).map(sector=>({value:sector.id,label:sector.sector_name+' · '+(sites.find(site=>site.id===sector.site_id)?.site_name||'')}));fillSelect(routeSector,'Choisir un secteur',sectors);fillSelect(routeSelect,'Aucune voie liée',[]);if(routeCreate)routeCreate.href='climbing/index.html?view=mapping';});
  routeSector?.addEventListener('change',async()=>{const sectorId=routeSector.value;fillSelect(routeSelect,'Chargement…',[]);if(routeCreate)routeCreate.href=sectorId?'climbing/index.html?view=mapping&sector_id='+encodeURIComponent(sectorId)+'&new_route=1':'climbing/index.html?view=mapping';if(!sectorId){fillSelect(routeSelect,'Aucune voie liée',[]);return;}try{const {data,error}=await supabase.from('climb_map_routes').select('id,route_name,grade').eq('sector_id',sectorId).order('route_name',{ascending:true}).limit(1000);if(error)throw error;fillSelect(routeSelect,'Aucune voie liée',(data||[]).map(route=>({value:route.id,label:route.route_name+(route.grade?' · '+route.grade:'')})),requestedRouteId);}catch(error){fillSelect(routeSelect,'Impossible de charger les voies',[]);message($('#ascent-form'),'Impossible de charger les voies de ce secteur : '+friendly(error),true);}});
  $('#logbook-search')?.addEventListener('input',updateLogbookVisibility);
  $('#logbook-group-by')?.addEventListener('change',event=>{logbookGroupBy=event.currentTarget.value;render('logbook');});
  $('#logbook-show-all')?.addEventListener('click',event=>{logbookShowAll=!logbookShowAll;event.currentTarget.textContent=logbookShowAll?'Afficher moins':'Voir toutes les voies ('+$('[data-ascent-row]',app).length+')';updateLogbookVisibility();});
  const ascentToggle=$('#logbook-toggle-ascent');
  ascentToggle?.addEventListener('click',()=>{
    const form=$('#ascent-form');
    if(!form)return;
    const opening=form.hidden;
    form.hidden=!opening;
    ascentToggle.setAttribute('aria-expanded',String(opening));
    ascentToggle.textContent=opening?'Fermer le formulaire':'＋ Enregistrer une nouvelle ascension';
    if(opening){form.scrollIntoView({behavior:'smooth',block:'start'});$('input[name="route_name"]',form)?.focus({preventScroll:true});}
  });
  const importForm=$('#logbook-import-form');
  importForm?.addEventListener('submit',event=>{
    event.preventDefault();
    authAction(importForm,async()=>{
      $('#logbook-import-preview').hidden=true;
      await analyseLogbookImport(importForm);
      message(importForm,'Vérifiez les lignes détectées et confirmez uniquement les ascensions à importer.',false);
    });
  });
  const accessInviteForm=$('#access-invite-form');
  accessInviteForm?.addEventListener('submit',event=>{event.preventDefault();authAction(accessInviteForm,()=>issueAppInvite(new FormData(accessInviteForm).get('email'),new FormData(accessInviteForm).get('request_id')));});
  $$('[data-use-invite]').forEach(button=>button.addEventListener('click',async()=>{
    button.disabled=true;
    try{await issueAppInvite(button.dataset.email,button.dataset.requestId);}
    catch(error){const target=$('#invite-result');if(target){target.textContent=friendly(error);target.hidden=false;target.classList.add('error');}}
    finally{button.disabled=false;}
  }));
  const forms={
    'ascent-form':async(form)=>{const fd=new FormData(form);const data=Object.fromEntries(fd);for(const k of ['attempt_count'])data[k]=Number(data[k]);for(const k of ['goal_id','map_route_id','style','grade','crag','sector','region','comments','public_comment'])if(!data[k])data[k]=null;data.visibility=data.visibility||'private';const {error}=await supabase.from('ascents').insert(data);if(error)throw error;await render('logbook');},
    'profile-form':async(form)=>{const fd=new FormData(form);const data={display_name:fd.get('display_name').trim()||null,preferred_name:fd.get('preferred_name').trim()||null,experience_years:fd.get('experience_years')?Number(fd.get('experience_years')):null,training_frequency:fd.get('training_frequency').trim()||null,current_levels:{rope:fd.get('grade_rope').trim(),boulder:fd.get('grade_boulder').trim()},climbing_experience:fd.get('climbing_experience').trim()||null,preferred_styles:fd.get('preferred_styles').split(',').map(s=>s.trim()).filter(Boolean),objectives:fd.get('objectives').trim()||null,strengths:fd.get('strengths').trim()||null,areas_to_improve:fd.get('areas_to_improve').trim()||null,preferred_sports:fd.get('preferred_sports').split(',').map(s=>s.trim()).filter(Boolean),personal_notes:fd.get('personal_notes').trim()||null};const {error}=await supabase.from('profiles').update(data).eq('id',currentSession.user.id);if(error)throw error;await render('profile');},
    'coach-note-form':async(form)=>{const fd=new FormData(form);const {error}=await supabase.from('coach_notes').insert({student_id:fd.get('student_id'),note:fd.get('note').trim()});if(error)throw error;await render('coach');},
    'coach-session-form':async(form)=>{const fd=new FormData(form),startLocal=fd.get('session_date')+'T'+fd.get('start_time'),endLocal=zurichEndLocal(fd.get('session_date'),fd.get('start_time'),fd.get('duration_minutes')).local;const data={student_id:fd.get('student_id'),coach_id:currentSession.user.id,title:fd.get('title').trim()||'Séance de coaching',starts_at:toZurichIso(startLocal),ends_at:toZurichIso(endLocal),location:fd.get('location')?.trim()||null,student_details:fd.get('student_details')?.trim()||null};const {error}=await supabase.from('coaching_sessions').insert(data);if(error)throw error;await render('coach');},
    'coach-training-result-form':async(form)=>{const fd=new FormData(form),catalog=await coachCatalog(),test=catalog.find(item=>item.id===fd.get('test_id'));if(!test)throw new Error('Test introuvable dans le catalogue actif.');await insertTrainingResult(fd.get('student_id'),currentSession.user.id,{testId:test.id,protocolLabel:test.version,unit:test.unit,value:fd.get('value'),date:fd.get('date'),side:fd.get('side')||null,attempt:1,bodyweight:fd.get('bodyweight')||null,conditions:fd.get('conditions'),equipment:fd.get('equipment'),notes:fd.get('notes')||''});await render('coach');},
    'coach-training-observation-form':async(form)=>{const fd=new FormData(form);await insertCoachObservation(fd.get('student_id'),currentSession.user.id,{date:fd.get('date'),domain:fd.get('domain'),observation:fd.get('observation'),nextFocus:fd.get('next_focus')});await render('coach');},
    'coach-safety-observation-form':async(form)=>{const fd=new FormData(form),parts=String(fd.get('competency')||'').split(':');if(parts.length!==2)throw new Error('Choisissez une compétence autorisée.');const observed=fd.get('evidence_status')==='observed';await insertSafetyCompetencyObservation(fd.get('student_id'),currentSession.user.id,{contextId:parts[0],competencyId:parts[1],date:fd.get('date'),evidenceStatus:fd.get('evidence_status'),observedLevel:observed?fd.get('observed_level'):null,setting:fd.get('setting'),observation:fd.get('observation'),nextFocus:fd.get('next_focus')});await render('coach');},
  };
  for(const [id,fn]of Object.entries(forms)){const form=$(`#${id}`);if(form)form.addEventListener('submit',(e)=>{e.preventDefault();authAction(form,()=>fn(form));});}
  const sessionForm=$('#coach-session-form');sessionForm?.addEventListener('change',event=>{if(['session_date','start_time','duration_minutes'].includes(event.target.name))updateCoachSessionPreview(sessionForm);});updateCoachSessionPreview(sessionForm);bindCoachTrainingForm();
  $('#coach-safety-evidence-status')?.addEventListener('change',e=>{const field=$('#coach-safety-level-field'),select=field?.querySelector('select'),observed=e.currentTarget.value==='observed';if(field)field.hidden=!observed;if(select){select.disabled=!observed;select.required=observed;if(!observed)select.value='';}});
  $$('[data-goal-status]').forEach(select=>select.addEventListener('change',async()=>{const {error}=await supabase.from('goals').update({status:select.value}).eq('id',select.dataset.goalStatus);if(error)alert(friendly(error));else render('goals');}));
  $$('[data-session-complete]').forEach(button=>button.addEventListener('click',async()=>{const {error}=await supabase.from('coaching_sessions').update({status:'completed'}).eq('id',button.dataset.sessionComplete);if(error)alert(friendly(error));else render('coach');}));
  $$('[data-delete]').forEach(button=>button.addEventListener('click',async()=>{if(!confirm('Supprimer cet élément ? Cette action est définitive.'))return;let error=null;if(button.dataset.delete==='activity'){const result=await supabase.functions.invoke('delete-activity',{body:{activity_id:button.dataset.id}});error=result.error;}else{const table=({'ascent':'ascents','goal':'goals','coach-note':'coach_notes'})[button.dataset.delete];error=(await supabase.from(table).delete().eq('id',button.dataset.id)).error;}if(error){alert(friendly(error));return;}render(currentView);}));
  $$('[data-edit="activity"]').forEach(button=>button.addEventListener('click',async()=>{const {data,error}=await supabase.from('activities').select('*').eq('id',button.dataset.id).single();if(error){alert(friendly(error));return;}await showActivityForm(data);}));
  $$('[data-edit="goal"]').forEach(button=>button.addEventListener('click',async()=>{const {data,error}=await supabase.from('goals').select('*').eq('id',button.dataset.id).single();if(error){alert(friendly(error));return;}await showGoalForm(data);}));
  $$('[data-edit="ascent"]').forEach(button=>button.addEventListener('click',async()=>{const {data,error}=await supabase.from('ascents').select('*').eq('id',button.dataset.id).single();if(error){alert(friendly(error));return;}const goals=await rows('goals',{order:'title',ascending:true});const mapRoutesResult=await supabase.from('climb_map_routes').select('id,route_name,grade').order('route_name').limit(3000);const mapRouteOptions=(mapRoutesResult.error?[]:(mapRoutesResult.data||[])).map(r=>'<option value="'+r.id+'" '+(r.id===data.map_route_id?'selected':'')+'>'+esc(r.route_name)+(r.grade?' · '+esc(r.grade):'')+'</option>').join('');const options=(items,value)=>items.map(([v,label])=>`<option value="${v}" ${v===value?'selected':''}>${label}</option>`).join('');const select=(name,items,value)=>`<label>${name}<select name="${name}">${options(items,value)}</select></label>`;app.insertAdjacentHTML('beforeend',`<dialog id="edit-ascent-dialog" class="auth-box"><form id="edit-ascent-form" class="app-form"><h2>Modifier l’essai</h2><div class="form-grid"><label>Nom<input name="route_name" required maxlength="200" value="${esc(data.route_name)}"></label><label>Date<input type="date" name="climbed_on" required value="${esc(data.climbed_on)}"></label><label>Lieu<input name="crag" maxlength="200" value="${esc(data.crag||'')}"></label><label>Secteur<input name="sector" maxlength="160" value="${esc(data.sector||'')}"></label><label>Région<input name="region" maxlength="160" value="${esc(data.region||'')}"></label>${select('discipline',[['sport','Sport'],['boulder','Bloc'],['trad','Trad'],['multipitch','Grande voie'],['indoor','Salle'],['other','Autre']],data.discipline)}<label>Degré<input name="grade" maxlength="40" value="${esc(data.grade||'')}"></label><label>Nombre d’essais<input name="attempt_count" type="number" min="1" max="999" value="${esc(data.attempt_count)}"></label>${select('status',[['project','Projet'],['attempted','Tentée'],['completed','Enchaînée'],['repeated','Répétée']],data.status)}${select('style',[['','—'],['onsight','À vue'],['flash','Flash'],['redpoint','Après travail'],['top_rope','Moulinette'],['lead','En tête'],['boulder','Bloc'],['other','Autre']],data.style||'')}<label>Objectif / projet<select name="goal_id"><option value="">Aucun</option>${goals.map(g=>`<option value="${g.id}" ${g.id===data.goal_id?'selected':''}>${esc(g.title)}${g.grade?` · ${esc(g.grade)}`:''}</option>`).join('')}</select></label><label class="wide">Commentaires personnels (privés)<textarea name="comments" maxlength="4000">${esc(data.comments||'')}</textarea></label><label>Voie commune<select name="map_route_id"><option value="">Aucune voie liée</option>${mapRouteOptions}</select></label><label>Visibilité<select name="visibility"><option value="private" ${data.visibility==='private'?'selected':''}>Privée</option><option value="community" ${data.visibility==='community'?'selected':''}>Communautaire</option></select></label><label class="wide">Commentaire partagé<textarea name="public_comment" maxlength="1200">${esc(data.public_comment||'')}</textarea></label></div><button class="button auth-button" type="submit">Enregistrer</button><button class="small-button" type="button" data-close-ascent>Annuler</button><div class="form-message" role="status" aria-live="polite" hidden></div></form></dialog>`);const dialog=$('#edit-ascent-dialog');dialog.showModal();$('#edit-ascent-form').addEventListener('submit',e=>{e.preventDefault();authAction(e.currentTarget,async()=>{const fd=new FormData(e.currentTarget);const payload={};for(const k of ['route_name','climbed_on','crag','sector','region','discipline','grade','attempt_count','status','style','goal_id','map_route_id','visibility','public_comment','comments'])payload[k]=fd.get(k)||null;payload.attempt_count=Number(payload.attempt_count);const {error}=await supabase.from('ascents').update(payload).eq('id',data.id);if(error)throw error;dialog.close();dialog.remove();await render('logbook');});});$('[data-close-ascent]',dialog).addEventListener('click',()=>{dialog.close();dialog.remove();});}));
  $$('[data-approve]').forEach(button=>button.addEventListener('click',async()=>{const {error}=await supabase.rpc('decide_coach_access',{student:button.dataset.approve,approved:button.dataset.value==='true'});if(error)alert(friendly(error));else render('coach');}));
  $('#request-coach')?.addEventListener('click',()=>coachAction('request_coach_access',{},'Demande envoyée au coach.'));
  $('#start-sharing')?.addEventListener('click',()=>{if(confirm('Autoriser le coach Vertical Horizons à consulter votre profil et les données de votre carnet ?'))coachAction('set_coach_data_sharing',{enabled:true},'Partage activé.');});
  $('#stop-sharing')?.addEventListener('click',()=>coachAction('set_coach_data_sharing',{enabled:false},'Partage désactivé.'));
  $('#revoke-coach')?.addEventListener('click',()=>{if(confirm('Révoquer l’accès coaching ? Le partage sera immédiatement coupé.'))coachAction('revoke_coach_access',{},'Accès révoqué.');});
  $('#export-data')?.addEventListener('click',exportWithMessage);
  $('#delete-account')?.addEventListener('click',()=>$('#delete-dialog').showModal());
  $('[data-close-delete]')?.addEventListener('click',()=>$('#delete-dialog').close());
  $('#delete-reauth-form')?.addEventListener('submit',e=>{e.preventDefault();authAction(e.currentTarget,()=>deleteAccount(e.currentTarget));});
}
function filterActivities(){const text=$('#activity-search')?.value.trim().toLowerCase()||'';const type=$('#activity-filter')?.value||'';$$('[data-activity-row]',app).forEach(row=>{row.hidden=(!row.dataset.text.includes(text))||(type&&row.dataset.type!==type);});}
async function coachAction(name,args,success){const {error}=await supabase.rpc(name,args);if(error){const target=$('#data-message');if(target){target.textContent=friendly(error);target.hidden=false;target.classList.add('error');}else alert(friendly(error));return;}await render('profile');const target=$('#data-message');if(target){target.textContent=success;target.hidden=false;target.classList.remove('error');}}
async function fetchExportTable(table,ownerColumn,ownerId,orderColumns){
  const pageSize=100;const collected=[];let offset=0;let expectedCount=null;
  while(true){let query=supabase.from(table).select('*',{count:'exact'}).eq(ownerColumn,ownerId);for(const column of orderColumns)query=query.order(column,{ascending:true});const {data,error,count}=await query.range(offset,offset+pageSize-1);if(error)throw error;if(!Number.isInteger(count))throw new Error('Le service ne fournit pas le décompte nécessaire. L’exportation a été annulée.');if(expectedCount===null)expectedCount=count;else if(count!==expectedCount)throw new Error('Les données ont changé pendant l’export. Relancez une exportation complète.');const page=data||[];if(page.length===0&&offset<count)throw new Error('Une page de données est manquante. L’exportation a été annulée.');collected.push(...page);offset+=page.length;if(offset>=count)break;if(page.length===0)throw new Error('Une page de données est incomplète. L’exportation a été annulée.');}
  if(collected.length!==expectedCount)throw new Error('Le nombre de lignes exportées ne correspond pas au total annoncé. L’exportation a été annulée.');const key=row=>table==='activity_goals'?`${row.activity_id}:${row.goal_id}`:row.id;if(new Set(collected.map(key)).size!==collected.length)throw new Error('Des lignes répétées ont été détectées. L’exportation a été annulée.');return collected;
}
function exportUserMetadata(value){if(Array.isArray(value))return value.map(exportUserMetadata);if(!value||typeof value!=='object')return value;return Object.fromEntries(Object.entries(value).filter(([key])=>!/(token|secret|password|credential|api.?key)/i.test(key)).map(([key,item])=>[key,exportUserMetadata(item)]));}
async function exportData(){
  const user=currentSession.user;const tables=[['profiles','id',['id']],['legal_acceptances','id',['id']],['activities','user_id',['id']],['training_exercises','user_id',['id']],['training_data_consents','user_id',['user_id']],['training_test_results','user_id',['id']],['training_self_assessments','user_id',['id']],['training_coach_observations','user_id',['id']],['ascents','user_id',['id']],['goals','user_id',['id']],['activity_goals','user_id',['activity_id','goal_id']],['activity_attachments','user_id',['id']],['coach_access','student_id',['student_id']],['coaching_sessions','student_id',['id']]];
  const result={format:'vertical-horizons-my-progress-export-v2',exported_at:new Date().toISOString(),account:{id:user.id,email:user.email||null,phone:user.phone||null,created_at:user.created_at||null,email_confirmed_at:user.email_confirmed_at||null,last_sign_in_at:user.last_sign_in_at||null,user_metadata:exportUserMetadata(user.user_metadata||{})},notice:'Photo files are included as base64 with SHA-256 checksums. Authentication credentials and coach private notes are excluded. Tables were read twice and compared; this is not a single PostgreSQL snapshot.'};
  result.unavailable_tables=[];for(const [table,ownerColumn,orderColumns] of tables){try{const first=await fetchExportTable(table,ownerColumn,user.id,orderColumns);const verification=await fetchExportTable(table,ownerColumn,user.id,orderColumns);if(JSON.stringify(first)!==JSON.stringify(verification))throw new Error('Les données ont changé pendant la vérification. Aucune exportation n’a été téléchargée. Relancez-la lorsque les modifications sont terminées.');result[table]=table==='activity_attachments'?await exportPhotoFiles(supabase,first):first;}catch(error){if(['training_data_consents','training_test_results','training_self_assessments','training_coach_observations'].includes(table)&&(['PGRST205','42P01'].includes(error?.code)||/relation .* does not exist|could not find the table/i.test(error?.message||''))){result.unavailable_tables.push(table);continue;}throw error;}}
  const blob=new Blob([JSON.stringify(result,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`my-progress-${zurichDateInput()}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function exportWithMessage(){const button=$('#export-data');if(button)button.disabled=true;const target=$('#data-message');try{await exportData();if(target){target.textContent='Exportation complète téléchargée.';target.hidden=false;target.classList.remove('error');}}catch(error){if(target){target.textContent=friendly(error);target.hidden=false;target.classList.add('error');}}finally{if(button)button.disabled=false;}}
function clearLocalAuth(){const userId=currentSession?.user?.id;currentSession=null;try{const cleanupUserId=userId||localStorage.getItem('vh.account-deletion-user-id');if(cleanupUserId)localStorage.removeItem(`vh.my-progress.training-demo.v1.${String(cleanupUserId).replace(/[^a-zA-Z0-9-]/g,'').slice(0,80)}`);localStorage.removeItem('vh.account-deletion-user-id');for(const key of Object.keys(localStorage)){if(key===supabaseAuthStorageKey||key===`${supabaseAuthStorageKey}-user`||key===`${supabaseAuthStorageKey}-code-verifier`||key===`${supabaseAuthStorageKey}-flows-code-verifier`||(key.startsWith(`${supabaseAuthStorageKey}-flow-`)&&key.endsWith('-code-verifier')))localStorage.removeItem(key);}}catch{}}
async function deleteAccount(form){const fd=new FormData(form);if(fd.get('confirmation')!=='SUPPRIMER MON COMPTE')throw new Error('Saisissez exactement SUPPRIMER MON COMPTE pour confirmer.');const {data:reauth,error:authError}=await supabase.auth.signInWithPassword({email:currentSession.user.email,password:fd.get('current_password')});if(authError)throw authError;currentSession=reauth.session;const bytes=crypto.getRandomValues(new Uint8Array(32));const recoveryToken=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('vh.account-deletion-recovery-token',recoveryToken);localStorage.setItem('vh.account-deletion-user-id',currentSession.user.id);let invokeFailed=false;try{const {error}=await supabase.functions.invoke('delete-account',{body:{confirmation:'SUPPRIMER MON COMPTE',recovery_token:recoveryToken}});invokeFailed=!!error;}catch{invokeFailed=true;}if(invokeFailed){location.replace('deletion-pending.html');return;}try{localStorage.removeItem('vh.account-deletion-recovery-token');}catch{}try{await supabase.auth.signOut();}finally{clearLocalAuth();location.replace('../index.html');}}
async function enforceCurrentLegalAcceptance(){const {data:pending,error}=await supabase.rpc('get_pending_legal_documents');if(error)throw error;if(!pending?.length)return false;const links=pending.map(doc=>{const url=doc.document_type==='conditions'?'../conditions.html':'../confidentialite.html';return `<li><a href="${url}" target="_blank" rel="noopener">${doc.document_type==='conditions'?'Conditions':'Politique de confidentialité'} · ${esc(doc.version)}</a></li>`;}).join('');app.innerHTML=`<section class="auth-box"><h1>Documents mis à jour</h1><p>Veuillez consulter et accepter les documents requis pour continuer à utiliser votre espace.</p><ul>${links}</ul><form id="legal-renewal-form" class="auth-form"><label class="check-label"><input type="checkbox" name="accept" required><span>J’accepte les versions indiquées ci-dessus.</span></label><button type="submit" class="button auth-button">Accepter et continuer</button><p class="form-message" role="status" aria-live="polite" hidden></p></form><button id="legal-logout" class="small-button">Se déconnecter</button></section>`;$('#legal-renewal-form').addEventListener('submit',e=>{e.preventDefault();authAction(e.currentTarget,async()=>{const {error:acceptError}=await supabase.rpc('accept_current_legal_documents');if(acceptError)throw acceptError;location.reload();});});$('#legal-logout').addEventListener('click',async()=>{await supabase.auth.signOut();location.replace('login.html');});return true;}
function initDeletionPending(){const button=$('#retry-deletion');if(!button)return;const status=$('#deletion-status');button.addEventListener('click',async()=>{let token='';try{token=localStorage.getItem('vh.account-deletion-recovery-token')||'';}catch{}if(!token){status.textContent='Aucun jeton de reprise n’est disponible dans ce navigateur. Contactez Vertical Horizons pour terminer la suppression.';return;}button.disabled=true;status.textContent='Suppression en cours…';let invokeFailed=false;try{const {error}=await supabase.functions.invoke('delete-account',{body:{recovery_token:token}});invokeFailed=!!error;}catch{invokeFailed=true;}if(invokeFailed){status.textContent='La suppression n’est pas encore terminée. Vous pouvez réessayer depuis cette page.';button.disabled=false;return;}try{localStorage.removeItem('vh.account-deletion-recovery-token');}catch{}clearLocalAuth();location.replace('../index.html');});}

async function initApp() {
  if(!app)return;
  try {currentSession=await requireSession();}catch(error){app.innerHTML=`<h1>Connexion requise</h1><p>${esc(friendly(error))}</p><a class="button button-primary" href="login.html">Se connecter</a>`;return;}
  if(!currentSession){location.replace('login.html');return;}
  try{if(await enforceCurrentLegalAcceptance())return;}catch(error){app.innerHTML=`<h1>Vérification requise</h1><p class="form-message error">${esc(friendly(error))}</p>`;return;}
  const {data:hasAppAccess,error:accessError}=await supabase.rpc('is_climbing_beta_member');
  if(accessError){app.innerHTML=`<h1>Vérification de l’accès impossible</h1><p class="form-message error">${esc(friendly(accessError))}</p>`;return;}
  if(!hasAppAccess){
    const inviteToken=new URLSearchParams(location.search).get('invite')||'';
    if(inviteToken&&/^[a-f0-9]{64}$/i.test(inviteToken)){
      const {error:inviteError}=await supabase.rpc('redeem_climbing_beta_invite',{p_token:inviteToken});
      if(!inviteError){location.replace('app.html');return;}
    }
    app.innerHTML=`<section class="auth-box"><p class="eyebrow">MY PROGRESS · ACCÈS SUR INVITATION</p><h1>Votre invitation est nécessaire</h1><p>My Progress et Beta Climbing utilisent le même accès. Une demande ne crée pas automatiquement un compte : attendez votre invitation personnelle pour continuer.</p><div class="row-actions"><a class="button auth-button" href="index.html#request-access-dialog">Demander une invitation</a><button class="small-button" id="access-logout">Se déconnecter</button></div></section>`;
    $('#access-logout')?.addEventListener('click',async()=>{await supabase.auth.signOut();location.replace('login.html');});
    return;
  }
  $$('.private-sidebar [data-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
  let coachLookupError=false;try{const {data:isCoach,error}=await supabase.rpc('is_coach');coachLookupError=!!error;if(!error&&isCoach)$('#coach-nav').hidden=false;}catch{coachLookupError=true;}
  $('#logout').addEventListener('click',async()=>{const {error}=await supabase.auth.signOut();if(error){alert(friendly(error));return;}location.replace('index.html');});
  supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||!session)location.replace('login.html');else if(session.user?.id!==currentSession?.user?.id)location.reload();});
  const {data:isBetaAdmin,error:betaAdminError}=await supabase.rpc('is_climbing_beta_admin');
  if(!betaAdminError&&isBetaAdmin)$('#access-nav').hidden=false;
  const requestedView=new URLSearchParams(location.search).get('view');const initialView=['home','activities','logbook','goals','calendar','profile','training-library','training-tests','training-technique','training-reflection','training-safety','training-progress','invitations'].includes(requestedView)?requestedView:'home';await render(initialView);if(coachLookupError){const warning=document.createElement('p');warning.className='form-message error';warning.setAttribute('role','status');warning.textContent='La verification des acces coach est temporairement indisponible.';app.prepend(warning);}
}
initAuthPages();initApp();initDeletionPending();
