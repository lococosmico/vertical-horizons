import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../my-progress/assets/i18n.js', import.meta.url), 'utf8');
const mainSource = await readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8');
const trainingSource = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
const rowsStart = source.indexOf('const rows=') + 'const rows='.length;
const rowsEnd = source.indexOf('\n];\nconst translations=', rowsStart);

test('the localization script parses and defines all three languages', () => {
  assert.doesNotThrow(() => new Function(source));
  assert.ok(source.includes("languages=['fr','en','es']"));
  assert.ok(rowsStart >= 'const rows='.length && rowsEnd > rowsStart, 'the translation catalogue must be present');
});

test('every French source string has complete English and Spanish translations', () => {
  const rows = new Function('return (' + source.slice(rowsStart, rowsEnd + 2) + ')')();
  assert.ok(rows.length >= 550, 'the catalogue should cover the full My Progress interface');
  for (const [index, row] of rows.entries()) {
    assert.ok(Array.isArray(row), `row ${index} must be an array`);
    assert.equal(row.length, 3, `row ${index} must contain FR, EN and ES`);
    for (const value of row) assert.equal(typeof value, 'string', `row ${index} values must be strings`);
    for (const value of row) assert.ok(value.trim(), `row ${index} values must not be empty`);
  }
  const unique = new Map();
  for (const row of rows) {
    const previous = unique.get(row[0]);
    if (previous) assert.deepEqual(row.slice(1), previous.slice(1), `duplicate source text has conflicting translations: ${row[0]}`);
    else unique.set(row[0], row);
  }
});

test('Climbing GPS, guidebook and training content have curated translations in all languages', () => {
  const rows = new Function('return (' + source.slice(rowsStart, rowsEnd + 2) + ')')();
  const byFrench = new Map(rows.map(row => [row[0], row]));
  for (const key of [
    'Points GPS de cette sortie',
    'Utiliser ma position actuelle',
    'Ajouter ce point',
    'Position sélectionnée sur la carte. Ajoutez-la à la sortie lorsqu’elle est bien placée.',
    'Guide d’escalade',
    'Charge totale maximale soutenue en prise pendant 5 secondes',
    'Fixer une réglette de 20 mm, une préhension demi-arquée et une prise unilatérale. Utiliser une poulie pour ajouter ou retirer de la charge afin de permettre un maintien contrôlé de 5 secondes.',
    'Gainage ventral',
    'La revue Faggian et al. (2025) rapporte que le nombre de tractions peut distinguer certains niveaux de grimpeurs et présente une bonne fiabilité dans plusieurs groupes. Cette variante mesure surtout l’endurance de force de tirage ; elle ne constitue pas une mesure isolée de force maximale.',
    'La revue Faggian et al. (2025) inclut le CMJ dans sa proposition de batterie FSC pour mesurer la puissance spécifique à l’escalade de vitesse. Cela ne valide pas le CMJ comme prédicteur de performance en bloc ou en difficulté. Les conditions et le dispositif doivent rester standardisés.',
    'La littérature rapporte un pouvoir discriminant limité entre les niveaux débutant et intermédiaire, et non une mesure générale du niveau. La variante VH et sa limite de 120 secondes restent à valider. Le critère d’arrêt et la technique influencent fortement le résultat. Arrêter en cas de douleur.',
  ]) {
    const row = byFrench.get(key);
    assert.ok(row, 'missing curated localization source: ' + key);
    assert.ok(row[1].trim() && row[2].trim(), 'missing English or Spanish translation: ' + key);
  }
});

test('the language switcher and browser preference are wired', () => {
  assert.ok(source.includes('data-lang="fr"'));
  assert.ok(source.includes('data-lang="en"'));
  assert.ok(source.includes('data-lang="es"'));
  assert.ok(source.includes('vh.my-progress.language.v1'));
  assert.ok(source.includes('/^[,!:;·( ]/'), 'dynamic text prefixes must accept a following space');
});

test('user-authored text and attributes are excluded from localization', () => {
  assert.ok(source.includes("[data-no-translate]"), 'the translator must support content exclusions');
  assert.ok(source.includes("el.closest('[data-no-translate]')"));
  assert.ok(mainSource.includes('const userText = (value = \'\') => `<span data-no-translate>${esc(value)}</span>`;'));
  assert.ok(mainSource.includes('<option data-no-translate'));
  assert.ok(trainingSource.includes('data-no-translate'));
});
