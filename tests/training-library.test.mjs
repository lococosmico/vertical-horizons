import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { TRAINING_PROPOSALS, renderTrainingLibrary, trainingPlanDraft } from '../src/my-progress/training-library.js';

test('training ideas library renders as a read-only educational page', () => {
  const html = renderTrainingLibrary();
  assert.match(html, /Des idées pour progresser/);
  assert.match(html, /6 thèmes/);
  assert.match(html, /Beta Climbing/);
  assert.doesNotMatch(html, /JANVIER 2027|13–14|quedada|Salidas, Quedadas/);
  assert.match(html, /Ouvrir Beta Climbing/);
  assert.match(html, /distincts du carnet personnel et accessibles uniquement sur invitation/);
  assert.match(html, /ÉTAT DES CONNAISSANCES/);
  assert.match(html, /Ces propositions ne remplacent pas une évaluation personnalisée/);
  assert.equal((html.match(/Illustration, pas une démonstration technique/g)||[]).length, 6);
  assert.equal((html.match(/href="https:\/\/www\.pexels\.com\/photo\//g)||[]).length, 6);
  assert.doesNotMatch(html, /Connexion Entraînement indisponible/);
  assert.doesNotMatch(html, /data-tr-mode/);
});

test('library provides six separate capacity topics with evidence and explicit limitations', () => {
  assert.equal(TRAINING_PROPOSALS.length, 6);
  assert.deepEqual(TRAINING_PROPOSALS.map(item => item.id), [
    'aerobic-endurance',
    'power-endurance',
    'general-strength',
    'core-control',
    'finger-strength',
    'mobility-recovery'
  ]);
  for (const proposal of TRAINING_PROPOSALS) {
    assert.ok(proposal.objective.length > 30);
    assert.ok(proposal.format.length >= 3);
    assert.ok(proposal.cues.length > 20);
    assert.ok(proposal.recovery.length > 20);
    assert.ok(proposal.limits.length > 30);
    assert.match(proposal.source, /^https:\/\//);
    assert.ok(proposal.evidence.length > 40);
  }
  const fingers = TRAINING_PROPOSALS.find(item => item.id === 'finger-strength');
  const mobility = TRAINING_PROPOSALS.find(item => item.id === 'mobility-recovery');
  assert.equal(fingers.plan, undefined, 'finger training must not be offered as a one-click beginner workout');
  assert.match(fingers.limits, /Aucune charge personnalisée/);
  assert.match(fingers.limits, /campus/);
  assert.equal(fingers.source, 'https://pubmed.ncbi.nlm.nih.gov/39560837/');
  assert.equal(TRAINING_PROPOSALS.find(item => item.id === 'aerobic-endurance').source, 'https://pubmed.ncbi.nlm.nih.gov/39216626/');
  assert.equal(TRAINING_PROPOSALS.find(item => item.id === 'power-endurance').source, 'https://pubmed.ncbi.nlm.nih.gov/39216626/');
  assert.equal(TRAINING_PROPOSALS.find(item => item.id === 'general-strength').source, 'https://pubmed.ncbi.nlm.nih.gov/38162697/');
  assert.equal(mobility.source, 'https://pubmed.ncbi.nlm.nih.gov/38162697/');
  assert.match(mobility.recovery, /Éviter d’enchaîner deux séances intenses/);
  assert.doesNotMatch(mobility.recovery, /48 heures/);
});

test('only introductory, lower-risk session examples can be added as drafts', () => {
  const planned = TRAINING_PROPOSALS.filter(item => item.plan);
  assert.equal(planned.length, 4);
  for (const item of planned) {
    const draft = trainingPlanDraft(item.id);
    assert.equal(draft.status, 'planned');
    assert.equal(draft.activity_type, item.plan.activity_type);
    assert.equal(draft.title, item.plan.title);
    assert.ok(draft.duration_minutes > 0);
    assert.ok(draft._exercises.length >= 3);
    assert.equal(draft._exercises.some(exercise => !exercise.exercise_name), false);
  }
  assert.equal(trainingPlanDraft('finger-strength'), null);
  assert.equal(trainingPlanDraft('unknown'), null);
});

test('planned session draft supports the current interface language', () => {
  const draft = trainingPlanDraft('aerobic-endurance', value => 'EN: ' + value);
  assert.match(draft.title, /^EN: /);
  assert.match(draft.description, /^EN: /);
  assert.ok(draft._exercises.every(exercise => exercise.exercise_name.startsWith('EN: ')));
});

test('My Progress exposes a dedicated link, stylesheet and route for the training library', async () => {
  const [appHtml, main, training, css, i18n] = await Promise.all([
    readFile(new URL('../my-progress/app.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8'),
    readFile(new URL('../my-progress/training-library.css', import.meta.url), 'utf8'),
    readFile(new URL('../my-progress/assets/i18n.js', import.meta.url), 'utf8')
  ]);
  assert.match(appHtml, /data-view="training-library"/);
  assert.match(appHtml, /training-library\.css/);
  assert.match(main, /view==='training-library'/);
  assert.match(main, /onPlan:\(plan\)=>showActivityForm\(plan\)/);
  assert.match(training, /if\(view==='training-library'\) return moduleFrame/);
  assert.ok(css.length > 1500);
  const start = i18n.indexOf('const rows=');
  const end = i18n.indexOf('\n];', start);
  const rows = new Function('return (' + i18n.slice(start + 'const rows='.length, end + 2) + ')')();
  const dictionary = new Map(rows.map(row => [row[0], row]));
  for (const key of ['Idées & séances','Des idées pour progresser, ','Préparer cette séance dans mon agenda ↗','Ouvrir Beta Climbing ↗',"APRÈS L'EFFORT",'Repos et récupération','SÉCURITÉ & LIMITES','ÉTAT DES CONNAISSANCES','Illustration, pas une démonstration technique.']) {
    const row = dictionary.get(key);
    assert.ok(row, 'missing library translation: ' + key);
    assert.ok(row[1]?.trim() && row[2]?.trim(), 'incomplete library translation: ' + key);
  }
});
