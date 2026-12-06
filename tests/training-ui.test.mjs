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
globalThis.__SUPABASE_URL__ = 'https://rstclmqbwvyezlmyhqxb.supabase.co';
globalThis.__SUPABASE_PUBLISHABLE_KEY__ = 'sb_publishable_unit_test_key';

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

const { renderTraining, SAFETY_GROUPS } = await import('../src/my-progress/training.js');

test('overview keeps Physical, Mental and Technical & Safety distinct', async () => {
  const html = await renderTraining('training', { mode:'demo', userId });
  assert.match(html, /Comprendre sa progression/);
  assert.match(html, />Physical</);
  assert.match(html, />Mental</);
  assert.match(html, /Technical &amp; Safety/);
  assert.match(html, /Aucun score global/);
});

test('Physical catalogue renders three initial test protocols and clear limitations', async () => {
  const html = await renderTraining('training-tests', { mode:'demo', userId });
  assert.match(html, /Force isométrique des doigts/);
  assert.match(html, /Tractions strictes/);
  assert.match(html, /Fente genou-au-mur/);
  assert.match(html, /Aucun barème ni score de performance/);
  assert.match(html, /ne les réalisez pas et demandez conseil à un professionnel/);
});

test('Mental page renders five distinct, non-clinical personal check-in items', async () => {
  const html = await renderTraining('training-reflection', { mode:'demo', userId });
  for (const id of ['confidence','focus','apprehension','pressure','recovery']) {
    assert.match(html, new RegExp(`name="mental-${id}"`));
  }
  assert.match(html, /non validé psychométriquement/);
  assert.match(html, /Radar de perception personnelle/);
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
});

test('Safety permission sharing is clearly unavailable in local demonstration mode', async () => {
  const html = await renderTraining('training-safety', { mode:'demo', userId });
  assert.match(html, /Autorisations par compétence/);
  assert.match(html, /nécessite un compte My Progress connecté à Supabase TEST/);
  assert.doesNotMatch(html, /data-tr-safety-permission=/);
  assert.equal(SAFETY_GROUPS.length, 5);
  assert.equal(SAFETY_GROUPS.reduce((count, group) => count + group.skills.length, 0), 26);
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
