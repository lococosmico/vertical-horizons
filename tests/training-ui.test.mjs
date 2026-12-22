import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, String(value)); },
  removeItem(key) { store.delete(key); },
  clear() { store.clear(); },
};

globalThis.__VH_ENV__ = 'test';
globalThis.__SUPABASE_URL__ = 'https://vh-test-preview.invalid';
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
    { id:'r1', testId:'doigts-isometriques', value:42, unit:'kg', date:'2026-12-01', side:'Gauche', attempt:1, bodyweight:70, conditions:'Réglette 20 mm · demi-arquée · unilatéral · maintien 5 s', equipment:'Réglette 20 mm', protocolLabel:'VH battery 1.0', enteredBySelf:true },
    { id:'r2', testId:'doigts-isometriques', value:44, unit:'kg', date:'2026-12-03', side:'Gauche', attempt:1, bodyweight:70, conditions:'Réglette 20 mm · demi-arquée · unilatéral · maintien 5 s', equipment:'Poutre 20 mm instrumentée', protocolLabel:'VH battery 1.0', enteredBySelf:true },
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

test('overview keeps Physical, Technique, Mental and Safety as distinct domains', async () => {
  const html = await renderTraining('training', { mode:'demo', userId });
  assert.match(html, /Comprendre sa progression/);
  assert.match(html, />Physique</);
  assert.match(html, />Mental</);
  assert.match(html, /Technique du mouvement/);
  assert.match(html, /Sécurité &amp; autonomie/);
  assert.match(html, /Aucun score global/);
});

test('Physical catalogue renders the fifteen-test battery, evidence labels and low-friction forms', async () => {
  const html = await renderTraining('training-tests', { mode:'demo', userId });
  assert.equal(TESTS.length, 15);
  assert.equal(new Set(TESTS.map(item => item.id)).size, 15);
  for (const name of ['Force isométrique des doigts','Half-crimp 20 mm','Open-hand 20 mm','Pince lestée','Sloper incliné','Tractions strictes','Pompes strictes','Squat unilatéral vers une cible','Gainage ventral','Gainage latéral','Fente genou-au-mur','Endurance intermittente des doigts','Puissance de traction · Power slap','Endurance spécifique · circuit à cadence constante','Rock-over climbing test · ROCT']) {
    assert.ok(html.includes(name), `Missing physical test: ${name}`);
  }
  assert.equal((html.match(/data-tr-action="test-detail"/g)||[]).length, 15);
  assert.match(html, /PROPOSITION VH/);
  assert.match(html, /mesures exploratoires dont la fiabilité ou le transfert ne sont pas établis/i);
  assert.ok(TESTS.every(item => Array.isArray(item.protocol) && item.protocol.length >= 3));
  assert.ok(TESTS.every(item => Array.isArray(item.conditionsOptions) && item.conditionsOptions.length > 0));
  assert.ok(TESTS.every(item => Array.isArray(item.equipmentOptions) && item.equipmentOptions.length > 0));
  assert.equal(TESTS.find(item => item.id === 'doigts-isometriques')?.bodyweightRequired, true);
  assert.match(TESTS.find(item => item.id === 'doigts-endurance-intermittente')?.status || '', /protocole publié/i);
  assert.equal(TESTS.find(item => item.id === 'doigts-endurance-intermittente')?.trackBodyweight, true);
  assert.equal(TESTS.find(item => item.id === 'doigts-endurance-intermittente')?.bodyweightRequired, true);
  assert.match(TESTS.find(item => item.id === 'puissance-traction-slap')?.transfer || '', /fiabilité/i);
  assert.match(TESTS.find(item => item.id === 'endurance-escalade-circuit')?.status || '', /standardisation/i);
  assert.match(TESTS.find(item => item.id === 'roct-flexibilite-escalade')?.transfer || '', /validité modérée/i);
  assert.match(html, /Arrêtez si douleur, vertige ou perte de contrôle/);
});

test('grip protocols use correct positions and never add an unsupported thumb wrap', () => {
  const mifs = TESTS.find(item => item.id === 'doigts-isometriques');
  const half = TESTS.find(item => item.id === 'half-crimp-20mm');
  const open = TESTS.find(item => item.id === 'open-hand-20mm');
  const pinch = TESTS.find(item => item.id === 'weighted-pinch');
  const sloper = TESTS.find(item => item.id === 'inclined-sloper');
  assert.match(mifs.protocol.join(' '), /PIP environ 90°.*PIP environ 160–180°.*pouce reste désengagé/);
  assert.doesNotMatch(mifs.protocol.join(' '), /pouce enveloppant/);
  assert.match(half.protocol.join(' '), /PIP environ 90°/);
  assert.match(half.protocol.join(' '), /pouce reste relâché et désengagé/);
  assert.doesNotMatch(half.protocol.join(' '), /doigt moyen et annulaire en crochet|pouce enveloppant/);
  assert.match(open.protocol.join(' '), /PIP presque étendue \(environ 160–180°\)/);
  assert.match(open.protocol.join(' '), /pouce désengagé/);
  assert.equal(half.version, 'VH battery 1.1');
  assert.equal(open.version, 'VH battery 1.1');
  assert.equal(half.source, 'https://pubmed.ncbi.nlm.nih.gov/32149883/');
  assert.equal(open.source, 'https://pubmed.ncbi.nlm.nih.gov/32149883/');
  assert.equal(pinch.source, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/');
  assert.match(pinch.level, /variante VH n’est pas validée/);
  assert.match(pinch.transfer, /maintien cible de 5 secondes.*trois tentatives.*pas un protocole publié validé/);
  assert.equal(sloper.source, null);
  assert.match(sloper.level, /non établis/);
  assert.equal(pinch.sideMode, true);
  assert.equal(pinch.bodyweightRequired, false);
  assert.notEqual(pinch.relativeLoad, true);
  assert.equal(mifs.relativeLoad, true);
  assert.equal(half.relativeLoad, true);
  assert.equal(open.relativeLoad, true);
  assert.equal(mifs.sideMode, true);
  assert.ok(mifs.conditionsOptions.every(option => !/bilatéral/i.test(option)));
  const intermittent = TESTS.find(item => item.id === 'doigts-endurance-intermittente');
  assert.match(intermittent.conditionsOptions.join(' '), /panneau 120°.*open crimp.*bilatéral/);
  assert.doesNotMatch(intermittent.protocol.join(' '), /pouce désengagé|pouce enveloppant/);
  assert.match(intermittent.status, /non validée et non comparable au protocole publié/);
  assert.equal(intermittent.assistanceMode, true);
  const slap = TESTS.find(item => item.id === 'puissance-traction-slap');
  assert.equal(slap.sideMode, true);
  assert.match(slap.status, /fiabilité élevée et différenciation de niveaux rapportées/);
  assert.equal(slap.source, 'https://pubmed.ncbi.nlm.nih.gov/33652414/');
  assert.equal(slap.secondarySource, 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/');
  assert.equal(slap.conditionsOptions.length, 1);
  assert.match(slap.conditionsOptions.join(' '), /Réglette de départ 25 mm/);
  assert.match(slap.protocol.join(' '), /réglette de départ de 25 mm/);
  assert.match(slap.equipment, /25 mm/);
  assert.match(slap.transfer, /trois tentatives sont un choix VH/);
  const roct = TESTS.find(item => item.id === 'roct-flexibilite-escalade');
  assert.equal(roct.unit, '% taille corporelle');
  assert.match(roct.protocol.join(' '), /distance ÷ taille × 100/);
  assert.match(roct.transfer, /rapportée à la taille corporelle/);
});

test('account mode uses the current local 15-test catalogue and ignores legacy remote CMJ rows', async () => {
  accountFixture = {
    training_test_protocol_versions: [{
      id:'legacy-cmj', test_id:'saut-contre-mouvement', protocol_version:'VH battery 1.0',
      name:'Saut vertical avec contre-mouvement', is_current:true, captured_at:'2026-10-01T12:00:00.000Z', category:'haut',
      capacity:'Hauteur de saut', unit:'cm', protocol_steps:['Ancien protocole']
    },{
      id:'legacy-cmj-old', test_id:'saut-contre-mouvement', protocol_version:'VH battery 0.9',
      name:'Ancien saut vertical', is_current:false, captured_at:'2026-11-01T12:00:00.000Z', category:'haut',
      capacity:'Hauteur de saut', unit:'cm', protocol_steps:['Version précédente']
    }],
    training_test_results: [{
      id:'legacy-cmj-result', user_id:userId, test_id:'saut-contre-mouvement',
      protocol_version:'VH battery 1.0', result_value:38, result_unit:'cm',
      assessed_on:'2026-12-01', side:'not_applicable', attempt_number:1,
      bodyweight_kg:70, conditions:'Plateforme standard', equipment:'Plateforme de saut',
      assistance:null, notes:'Mesure historique synthétique', entered_by:userId,
      created_at:'2026-12-01T12:00:00.000Z'
    }],
    training_self_assessments: [],
    training_coach_observations: [],
    training_data_consents: [],
    training_safety_competency_permissions: [],
    training_safety_competency_observations: []
  };
  try {
    const html = await renderTraining('training-tests', { mode:'account', userId });
    assert.equal((html.match(/data-tr-action="test-detail"/g)||[]).length, 15);
    assert.doesNotMatch(html, /Saut vertical avec contre-mouvement/);
    assert.match(html, /15 tests/);
    const progress = await renderTraining('training-progress', { mode:'account', userId });
    assert.match(progress, /Saut vertical avec contre-mouvement/);
    assert.match(progress, /Test historique · absent de la batterie active/);
    assert.doesNotMatch(progress, /Ancien saut vertical/);
    const overview = await renderTraining('training', { mode:'account', userId });
    assert.match(overview, /aria-valuenow="0" aria-valuemin="0" aria-valuemax="15"/);
  } finally {
    accountFixture = null;
  }
});

test('dashboard highlights the fifteen-test battery and only plots comparable real measurements', async () => {
  const html = await renderTraining('training', { mode:'demo', userId });
  assert.match(html, /15 tests pour explorer les capacités physiques/);
  assert.match(html, /Ouvrir les 15 tests/);
  assert.match(html, /Deux mesures strictement comparables/);
  assert.match(html, /aria-valuemax="15"/);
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

test('Safety permission sharing is clearly unavailable in local demonstration mode', async () => {
  const html = await renderTraining('training-safety', { mode:'demo', userId });
  assert.match(html, /Autorisations par compétence/);
  assert.match(html, /nécessite une connexion à votre compte My Progress/);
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
  assert.doesNotMatch(html, /Assistance : Corde/);
  assert.match(html, /0,60 × poids corporel/);
  assert.match(html, /ratio descriptif/);
});

test('progress history does not merge results with different assistance loads', async () => {
  const original=localStorage.getItem(storageKey);
  const data=JSON.parse(original);
  const common={
    testId:'doigts-endurance-intermittente', unit:'cycles', date:'2026-12-05',
    side:'', bodyweight:70,
    conditions:'Réglette 30 mm · panneau 120° · open crimp · bilatéral · 8 s / 4 s · assistance mesurée (VH)',
    equipment:'Réglette 30 mm · panneau 120°',
    protocolLabel:'VH 8:4 assisté 1.0', enteredBySelf:true
  };
  data.results.push(
    {id:'assist-pulley-8',value:5,assistance:'Poulie / contrepoids : -8 kg',...common},
    {id:'assist-pulley-12',value:5,assistance:'Poulie / contrepoids : -12 kg',...common}
  );
  localStorage.setItem(storageKey,JSON.stringify(data));
  try {
    const progress=await renderTraining('training-progress',{mode:'demo',userId});
    assert.equal((progress.match(/<h3>Endurance intermittente des doigts · Configuration/g)||[]).length,2);
    assert.match(progress,/Assistance : Poulie \/ contrepoids : -8 kg/);
    assert.match(progress,/Assistance : Poulie \/ contrepoids : -12 kg/);
    const overview=await renderTraining('training',{mode:'demo',userId});
    assert.match(overview,/0 série\(s\) comparable\(s\)/);
  } finally {
    localStorage.setItem(storageKey,original);
  }
});

test('privacy controls expose three independent sharing permissions, initially disabled', async () => {
  const html = await renderTraining('training-privacy', { mode:'demo', userId });
  assert.match(html, /Partager mes résultats de tests/);
  assert.match(html, /Partager mes auto-évaluations/);
  assert.match(html, /Autoriser les observations du professeur/);
  assert.equal((html.match(/type="checkbox"/g)||[]).length, 3);
  assert.equal((html.match(/type="checkbox"[^>]*checked/g)||[]).length, 0);
});

test('assistance input is limited to tests that explicitly require it', async () => {
  const training = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
  const squat = TESTS.find(item => item.id === 'squat-une-jambe');
  assert.equal(squat?.assistanceMode, true);
  assert.equal(TESTS.find(item => item.id === 'doigts-endurance-intermittente')?.assistanceMode, true);
  assert.match(training, /value="Poulie \/ contrepoids"/);
  assert.match(training, /type="text" name="assistance"/);
  assert.match(training, /list="tr-assistance-options"/);
  assert.match(training, /placeholder="Ex\. Poulie \/ contrepoids : -10 kg"/);
  assert.match(training, /datalist id="tr-assistance-options"/);
  for (const id of ['doigts-isometriques','half-crimp-20mm','open-hand-20mm','weighted-pinch','puissance-traction-slap','roct-flexibilite-escalade']) {
    assert.notEqual(TESTS.find(item => item.id === id)?.assistanceMode, true, id + ' must not show a generic support selector');
  }
  assert.match(training, /const assistance=t\.assistanceMode\?/);
  assert.match(training, /name="assistance"/);
});

test('assistance persisted via persistResult for squat test', async () => {
  const training = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
  // persistResult should include assistance in the row
  assert.match(training, /assistance:fd\.get\('assistance'\)/);
  // Only tests declaring assistanceMode should show the assistance selector.
  assert.match(training, /t\.assistanceMode/);
});

test('assistance method and load remain editable in resultDialog', async () => {
  const training = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
  assert.match(training, /value="\'+esc\(existing\?\.assistance\|\|\'\'\)\+'"/);
  assert.match(training, /list="tr-assistance-options"/);
  assert.match(training, /option value="Poulie \/ contrepoids"/);
});

test('physical test cards use six licensed photos and training library uses six licensed photos', async () => {
  const training = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
  const library = await readFile(new URL('../src/my-progress/training-library.js', import.meta.url), 'utf8');
  const testAssets = ['half-crimp-20mm','open-hand-20mm','weighted-pinch','inclined-sloper','squat-une-jambe'];
  const photoIds = ['5384637','5383758','3837439','4945275','5384161','5384415'];
  assert.match(training, /const photos =/);
  assert.match(training, /images\.pexels\.com/);
  assert.match(training, /illustration, pas un protocole/);
  for (const id of ['5916185','5384161','6675620','7591314','8729220','15491992']) assert.ok(training.includes(id), 'Missing physical test photo: ' + id);
  assert.match(library, /const photos =/);
  assert.match(library, /images\.pexels\.com/);
  assert.match(library, /TRAINING_LIBRARY_PHOTO_CREDITS/);
  for (const id of photoIds) {
    assert.ok(library.includes(id), 'Missing licensed training photo: ' + id);
  }
  const rendered = (await import('../src/my-progress/training-library.js')).renderTrainingLibrary();
  assert.equal((rendered.match(/class="tl-proposal-photo"/g) || []).length, 6);
  assert.equal((rendered.match(/Pexels<\/a>/g) || []).length, 6);
});