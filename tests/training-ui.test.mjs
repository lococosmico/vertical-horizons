import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const store = new Map();
globalThis.localStorage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, String(value)); },
  removeItem(key) { store.delete(key); },
  clear() { store.clear(); },
};

globalThis.__VH_ENV__ = 'test';
globalThis.__SUPABASE_URL__ = 'https://rstclmqbwvyezlmyhqxb.supabase.co';
globalThis.__SUPABASE_PUBLISHABLE_KEY__ = 'sb_publishable_unit_test_key';

let accountFixture = null;
globalThis.fetch = async (input, init={}) => {
  const url = new URL(String(input));
  const table = url.pathname.split('/').at(-1);
  const rows = accountFixture?.[table] || [];
  return new Response(JSON.stringify(rows), { status:200, headers:{'Content-Type':'application/json','Content-Range':'0-'+Math.max(0,rows.length-1)+'/'+rows.length} });
};
const userId = 'ui-render-test';
const storageKey = `vh.my-progress.training-demo.v1.${userId}`;
const seed = {
  results: [
    { id:'r1', testId:'doigts-isometriques', value:42, unit:'kg', date:'2026-12-01', side:'Gauche', attempt:1, bodyweight:70, conditions:'Prise 20 mm, arquée', equipment:'Réglette 20 mm', protocolLabel:'VH exploratoire 1.0', enteredBySelf:true },
    { id:'r2', testId:'doigts-isometriques', value:44, unit:'kg', date:'2026-12-03', side:'Gauche', attempt:1, bodyweight:70, conditions:'Prise 20 mm, arquée', equipment:'Poutre 20 mm instrumentée', protocolLabel:'VH exploratoire 1.0', enteredBySelf:true },
  ],
  reflections: [
    { id:'m1', date:'2026-12-02', questionnaireVersion:'vh-mental-checkin-1.0', scores:{'mental-confidence':4,'mental-focus':3,'mental-apprehension':3,'mental-pressure':4,'mental-recovery':5}, strength:'Récupération après un essai', growth:'Confiance en tête', note:'Après séance', enteredBySelf:true },
    { id:'s1', date:'2026-12-03', questionnaireVersion:'vh-safety-self-assessment-1.0', scores:{'safety-indoor-second':3,'safety-indoor-belay-second':2}, strength:'Contrôle mutuel', growth:'Assurage de premier', note:'Salle uniquement', enteredBySelf:true },
  ],
  coachNotes: [],
  sharing: { results:false, reflections:false, observations:false },
};
store.set(storageKey, JSON.stringify(seed));

const { renderTraining, SAFETY_GROUPS, TESTS } = await import('../src/my-progress/training.js');

test('overview keeps Physique, Mental et Technique et sécurité distinct', async () => {
  const html = await renderTraining('training', { mode:'demo', userId });
  assert.match(html, /Comprendre sa progression/);
  assert.match(html, />Physique</);
  assert.match(html, />Mental</);
  assert.match(html, /Technique et sécurité/);
  assert.match(html, /Aucun score global/);
});

test('Physical catalogue renders the complete eight-test battery, evidence labels and low-friction forms', async () => {
  const html = await renderTraining('training-tests', { mode:'demo', userId });
  assert.equal(TESTS.length, 8);
  assert.equal(new Set(TESTS.map(item => item.id)).size, 8);
  for (const name of ['Force isométrique des doigts','Tractions strictes','Pompes strictes','Squat unilatéral vers une cible','Saut vertical avec contre-mouvement','Gainage ventral','Gainage latéral','Fente genou-au-mur']) {
    assert.ok(html.includes(name), `Missing physical test: ${name}`);
  }
  assert.equal((html.match(/data-tr-action="test-detail"/g)||[]).length, 8);
  assert.match(html, /PROPOSITION VH/);
  assert.match(html, /transfert à la performance en escalade ne sont pas établis/i);
  assert.ok(TESTS.every(item => Array.isArray(item.protocol) && item.protocol.length >= 3));
  assert.ok(TESTS.every(item => Array.isArray(item.conditionsOptions) && item.conditionsOptions.length > 0));
  assert.ok(TESTS.every(item => Array.isArray(item.equipmentOptions) && item.equipmentOptions.length > 0));
  assert.equal(TESTS.find(item => item.id === 'doigts-isometriques')?.bodyweightRequired, true);
  assert.match(TESTS.find(item => item.id === 'saut-contre-mouvement')?.status || '', /FSC 2025/);
  assert.match(TESTS.find(item => item.id === 'gainage-ventral')?.status || '', /adaptation VH à valider/);
  assert.match(html, /Arrêtez si douleur, vertige ou perte de contrôle/);
});

test('dashboard highlights the eight-test battery and only plots comparable real measurements', async () => {
  const html = await renderTraining('training', { mode:'demo', userId });
  assert.match(html, /8 repères pour suivre les capacités physiques/);
  assert.match(html, /Ouvrir les 8 tests/);
  assert.match(html, /Deux mesures strictement comparables/);
  assert.match(html, /aria-valuemax="8"/);
});

test('Mental page renders five distinct, non-clinical personal check-in items', async () => {
  const html = await renderTraining('training-reflection', { mode:'demo', userId });
  for (const id of ['confidence','focus','apprehension','pressure','recovery']) {
    assert.match(html, new RegExp(`name="mental-${id}"`));
  }
  assert.match(html, /non validé psychométriquement/);
  assert.match(html, /Radar de perception personnelle/);
  assert.match(html, /Ajouter des précisions personnelles \(facultatif\)/);
  assert.match(html, /4\/5/);
});

test('Technical & Safety page renders five contexts and all 26 self-positioning skills', async () => {
  const html = await renderTraining('training-safety', { mode:'demo', userId });
  for (const context of ['Escalade en salle','Escalade sportive extérieure','Voies longues / grandes voies','Autoprotection / escalade traditionnelle','Bloc']) {
    assert.ok(html.includes(context), `Missing context: ${context}`);
  }
  assert.equal((html.match(/name="safety-/g)||[]).length, 26);
  assert.match(html, /pas une certification ni une validation de sécurité/);
  assert.match(html, /Un niveau déclaré ne prouve pas une capacité à enseigner ou à encadrer/);
  assert.match(html, /Ajouter mon expérience et des notes \(facultatif\)/);
});

test('PRODUCTION build enables the connected training account in the UI',()=>{
  const script=`globalThis.__VH_ENV__='production';globalThis.__SUPABASE_URL__='https://khrzxyvkxhqagwxqxnqp.supabase.co';globalThis.__SUPABASE_PUBLISHABLE_KEY__='sb_publishable_unit_test_key';globalThis.fetch=async()=>Response.json([],{headers:{'Content-Type':'application/json','Content-Range':'0-0/0'}});const {renderTraining}=await import('./src/my-progress/training.js');const html=await renderTraining('training',{userId:'production-ui-test'});if(!html.includes('Compte Supabase connecté')||!/<option value="account"[^>]*selected(?![^>]*disabled)/.test(html)||html.includes('Connexion Entraînement indisponible'))process.exit(2);console.log('Production training UI passed')`;
  const output=execFileSync(process.execPath,['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON','--input-type=module','-e',script],{cwd:process.cwd(),encoding:'utf8'});
  assert.match(output,/Production training UI passed/);
});

test('Safety permission sharing is clearly unavailable in local demonstration mode', async () => {
  const html = await renderTraining('training-safety', { mode:'demo', userId });
  assert.match(html, /Autorisations par compétence/);
  assert.match(html, /nécessite un compte My Progress connecté/);
  assert.doesNotMatch(html, /data-tr-safety-permission=/);
  assert.equal(SAFETY_GROUPS.length, 5);
  assert.equal(SAFETY_GROUPS.reduce((count, group) => count + group.skills.length, 0), 26);
});

test('account Safety screen renders granular permissions and instructor evidence separately from self-assessment', async () => {
  accountFixture = {
    training_test_protocol_versions: [],
    training_test_results: [],
    training_self_assessments: [{
      id:'safety-self', user_id:userId, assessed_on:'2026-12-03',
      questionnaire_version:'vh-safety-self-assessment-1.0',
      scores:{'safety-indoor-second':3}, strength_note:'Autoévaluation personnelle',
      growth_note:null, personal_note:null, entered_by:userId, created_at:'2026-12-03T10:00:00Z'
    }],
    training_coach_observations: [],
    training_data_consents: [{user_id:userId,share_test_results:false,share_self_assessments:false,allow_coach_observations:true}],
    training_safety_competency_permissions: [
      {user_id:userId,context_id:'indoor',competency_id:'indoor-belay-second',allow_coach_observation:true,expires_at:'2026-12-31T22:59:00Z'},
      {user_id:userId,context_id:'indoor',competency_id:'indoor-lead',allow_coach_observation:true,expires_at:'2026-01-01T00:00:00Z'}
    ],
    training_safety_competency_observations: [{
      id:'safety-observation',user_id:userId,coach_id:'coach-1',context_id:'indoor',
      competency_id:'indoor-belay-second',observed_on:'2026-12-04',
      evidence_status:'observed',observed_level:3,setting:'Salle principale',
      observation:'Contrôle croisé effectué sans rappel.',next_focus:'Fluidifier les échanges',
      created_at:'2026-12-04T10:00:00Z'
    }]
  };
  try {
    const html = await renderTraining('training-safety', { mode:'account', userId });
    assert.equal((html.match(/data-tr-safety-permission=/g)||[]).length,26);
    assert.match(html,/data-tr-safety-permission="indoor:indoor-belay-second" checked/);
    assert.match(html,/Expiré/);
    assert.match(html,/Niveau observé · 3\/4/);
    assert.match(html,/Contrôle croisé effectué sans rappel/);
    assert.match(html,/name="safety-indoor-second"/);
    assert.match(html,/distincts de votre autoévaluation/);
  } finally {
    accountFixture = null;
  }
});

test('progress chart keeps physical results in separate series when actual equipment differs', async () => {
  const html = await renderTraining('training-progress', { mode:'demo', userId });
  assert.match(html, /Configuration 1/);
  assert.match(html, /Configuration 2/);
  assert.match(html, /Réglette 20 mm/);
  assert.match(html, /Poutre 20 mm instrumentée/);
});

test('privacy controls expose three independent sharing permissions, initially disabled', async () => {
  const html = await renderTraining('training-privacy', { mode:'demo', userId });
  assert.match(html, /Partager mes résultats de tests/);
  assert.match(html, /Partager mes auto-évaluations/);
  assert.match(html, /Autoriser les observations du professeur/);
  assert.equal((html.match(/type="checkbox"/g)||[]).length, 3);
  assert.equal((html.match(/type="checkbox"[^>]*checked/g)||[]).length, 0);
});
