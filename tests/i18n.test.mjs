import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../my-progress/assets/i18n.js', import.meta.url), 'utf8');
const mainSource = await readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8');
const climbingMainSource = await readFile(new URL('../src/climbing/main.js', import.meta.url), 'utf8');
const trainingSource = await readFile(new URL('../src/my-progress/training.js', import.meta.url), 'utf8');
const rowsStart = source.indexOf('const rows=') + 'const rows='.length;
const rowsEnd = source.indexOf('\n];', rowsStart);
const baseRows = new Function('return (' + source.slice(rowsStart, rowsEnd + 2) + ')')();
const climbingRowsStart = source.indexOf('const climbingUiRows = [') + 'const climbingUiRows = '.length;
const climbingRowsEnd = source.indexOf('\n];', climbingRowsStart);
const climbingRows = new Function('return (' + source.slice(climbingRowsStart, climbingRowsEnd + 2) + ')')();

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
    'Physique',
    'Technique & sécurité',
    'Suivez des repères Physique, Mental et Technique & sécurité. Chaque dimension garde ses propres méthodes : aucun score global ne résume votre niveau.',
    'Les auto-évaluations de sécurité décrivent votre propre perception ; elles ne constituent pas une certification de sécurité.',
    'Les repères Physique, Mental et Technique & sécurité sont-ils des tests de certification ?',
    'VERTICAL HORIZONS · ACCÈS SUR INVITATION',
    'Indiquez comment vous souhaitez utiliser My Progress. La demande ne crée pas de compte et ne donne pas automatiquement accès à l’application.',
    'Adresse e-mail',
    'Votre expérience, vos attentes ou le projet qui vous amène ici…',
    'Votre demande a bien été envoyée à Vertical Horizons. Nous reviendrons vers vous après examen.',
    "Votre demande est enregistrée. La notification automatique par e-mail n'est pas encore configurée ; vous pouvez aussi écrire à contact@verticalhorizons.ch.",
    'Fermer',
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


test('Climbing Beta has a dedicated reviewed dictionary for all visible sections', () => {
  const start = source.indexOf('const climbingUiRows = [') + 'const climbingUiRows = '.length;
  const end = source.indexOf('\n];', start);
  assert.ok(start >= 'const climbingUiRows = '.length && end > start, 'the climbing-specific dictionary must be present');
  const climbingRows = new Function('return (' + source.slice(start, end + 2) + ')')();
  assert.ok(climbingRows.length >= 300, 'the climbing dictionary should cover the full community interface');
  assert.equal(new Set(climbingRows.map(row => row[2])).size, climbingRows.length, 'Spanish source keys must be unique so each label has one reviewed translation');
  for (const [index, row] of climbingRows.entries()) {
    assert.equal(row.length, 3, `climbing row ${index} must contain FR, EN and ES`);
    for (const value of row) assert.equal(typeof value, 'string', `climbing row ${index} values must be strings`);
    for (const value of row) assert.ok(value.trim(), `climbing row ${index} values must not be empty`);
  }

  const baseStart = source.indexOf('const rows=') + 'const rows='.length;
  const baseEnd = source.indexOf('\n];', baseStart);
  const baseRows = new Function('return (' + source.slice(baseStart, baseEnd + 2) + ')')();
  const spanishToFrench = new Map([...baseRows, ...climbingRows].map(row => [row[2], row[0]]));
  const expected = new Map([
    ['Inicio', 'Début'],
    ['Objetivo', 'Objectif'],
    ['Expectativas de aseguramiento', 'Attentes en matière d’assurage'],
    ['Escalar de primero', 'Escalade en tête'],
    ['Escalar de segundo / top-rope', 'Escalade en second / en moulinette'],
    ['Primero y asegurar', 'Escalade en tête et assurage d’un partenaire en tête'],
    ['Acordar en grupo', 'À convenir avec les participants'],
    ['Mensajes privados y conversaciones de tus quedadas.', 'Messages privés et conversations liées à vos sorties.'],
    ['Solo aparecen los perfiles que han decidido ser visibles.', 'Seuls les profils des membres ayant choisi d’être visibles apparaissent ici.'],
    ['Acceso por invitación', 'Accès sur invitation'],
    ['Solo yo (privada)', 'Privée · visible uniquement par vous'],
    ['De primero', 'En tête'],
    ['Acordar con el grupo', 'À convenir avec les participants'],
    ['☀ Sol', '☀ Soleil'],
    ['Mi escalada', 'Mon escalade'],
  ]);
  for (const [spanish, french] of expected) {
    assert.equal(spanishToFrench.get(spanish), french, `incorrect French translation for: ${spanish}`);
  }
  assert.ok(source.includes("return 'fr';"), 'French must remain the default climbing language');
  assert.ok(source.includes("CLIMB_KEY='vh.climbing.language.v2'"), 'the climbing language preference must remain independent');
});


test('climbing Spanish-to-French conversion respects word boundaries', () => {
  const dictionary = Object.fromEntries(new Map([...baseRows, ...climbingRows].map(row => [row[2], row[0]])));
  const localizationStart = source.indexOf('const climbingUiDictionaryRows=');
  const localizationEnd = source.indexOf('\nlet lang=', localizationStart);
  const frenchFunctionStart = source.indexOf('function climbingFrench(');
  const frenchFunctionEnd = source.indexOf('\nconst originals=', frenchFunctionStart);
  assert.ok(localizationStart >= 0 && localizationEnd > localizationStart && frenchFunctionStart >= 0 && frenchFunctionEnd > frenchFunctionStart);
  const localization = new Function('climbingUiRows','climbingTranslations','climbingSpanishToFrench','translations',
    source.slice(localizationStart, localizationEnd) +
      '\nreturn { climbingSpanishPattern, climbingSpanishToFrenchLookup };'
  )(climbingRows, { en:{}, es:{} }, dictionary, { en:{}, es:{} });
  const convert = new Function('climbingSpanishToFrench','climbingSpanishPattern','climbingSpanishToFrenchLookup',
    source.slice(frenchFunctionStart, frenchFunctionEnd) + '\nreturn climbingFrench;'
  )(dictionary,localization.climbingSpanishPattern,localization.climbingSpanishToFrenchLookup);
  assert.equal(convert('Solo yo (privada)'), 'Privée · visible uniquement par vous');
  assert.equal(convert('☀ Sol'), '☀ Soleil');
  assert.equal(convert('Solamente'), 'Solamente', 'short keys must not alter part of another word');
  assert.equal(convert('Mensajes privados y conversaciones de tus quedadas.'),
    'Messages privés et conversations liées à vos sorties.');
});


test('Climbing Beta translates representative interface copy in French, English and Spanish', () => {
  const base = { en: {}, es: {} }, climbing = { en: {}, es: {} }, spanishToFrench = {};
  for (const row of baseRows) {
    base.en[row[0]] = row[1];
    base.es[row[0]] = row[2];
    if (row[2]) spanishToFrench[row[2]] = row[0];
  }
  for (const row of climbingRows) {
    climbing.en[row[0]] = row[1];
    climbing.es[row[0]] = row[2];
    if (row[2]) spanishToFrench[row[2]] = row[0];
  }
  const frenchStart = source.indexOf('function climbingFrench(');
  const frenchEnd = source.indexOf('\nconst originals=', frenchStart);
  const tStart = source.indexOf('function t(value){');
  const tEnd = source.indexOf('\nfunction skip(', tStart);
  const localizationStart = source.indexOf('const climbingUiDictionaryRows=');
  const localizationEnd = source.indexOf('\nlet lang=', localizationStart);
  const localization = new Function(
    'climbingUiRows','climbingTranslations','climbingSpanishToFrench','translations',
    source.slice(localizationStart, localizationEnd) +
      '\nreturn { climbingSpanishPattern, climbingSpanishToFrenchLookup, climbingTranslationMaps, climbingLocalizedPatterns, climbingTranslationLookups };'
  )(climbingRows, climbing, spanishToFrench, base);
  const { climbingSpanishPattern: spanishPattern, climbingSpanishToFrenchLookup: spanishLookup,
    climbingTranslationMaps: translationMaps, climbingLocalizedPatterns: localizedPatterns,
    climbingTranslationLookups: translationLookups } = localization;
  const build = (language, climbingPage = true) => new Function(
    'translations','climbingTranslations','climbingSpanishToFrench','climbingSpanishPattern',
    'climbingSpanishToFrenchLookup','climbingTranslationMaps','climbingLocalizedPatterns',
    'climbingTranslationLookups','lang','isClimbing',
    source.slice(frenchStart, frenchEnd) + '\n' +
    source.slice(tStart, tEnd) + '\nreturn t;'
  )(base, climbing, spanishToFrench, spanishPattern, spanishLookup, translationMaps,
    localizedPatterns, translationLookups, language, () => climbingPage);
  const fr = build('fr'), en = build('en'), es = build('es');
  assert.equal(fr('Accueil'), 'Accueil', 'the home navigation label must remain Accueil');
  assert.equal(en('Accueil'), 'Home');
  assert.equal(es('Accueil'), 'Inicio');
  assert.equal(fr('Inicio'), 'Début', 'the outing start-time label must not become Accueil');
  assert.equal(en('Inicio'), 'Start');
  assert.equal(es('Inicio'), 'Inicio');
  assert.equal(fr('Objetivo'), 'Objectif');
  assert.equal(en('Objetivo'), 'Goal');
  assert.equal(es('Objetivo'), 'Objetivo');
  assert.equal(fr('Escalar de primero'), 'Escalade en tête');
  assert.equal(en('Escalar de primero'), 'Lead climbing');
  assert.equal(es('Escalar de primero'), 'Escalada de primero');
  assert.equal(fr('Mensajes privados y conversaciones de tus quedadas.'),
    'Messages privés et conversations liées à vos sorties.');
  assert.equal(en('Mensajes privados y conversaciones de tus quedadas.'),
    'Private messages and conversations linked to your outings.');
  assert.equal(es('Mensajes privados y conversaciones de tus quedadas.'),
    'Mensajes privados y conversaciones de tus quedadas.');
  const myProgressEnglish = build('en', false);
  assert.equal(myProgressEnglish('Mensajes privados y conversaciones de tus quedadas.'),
    'Mensajes privados y conversaciones de tus quedadas.');
});

test('Climbing Beta dictionary does not overwrite My Progress dictionaries', () => {
  assert.ok(source.includes('climbingTranslations.en[r[0]]=r[1]'));
  assert.ok(source.includes('climbingTranslations.es[r[0]]=r[2]'));
  assert.ok(!source.includes('climbingUiRows.forEach(r=>{translations.en'));
  assert.ok(source.includes('climbingTranslationMaps[lang]'));
});

test('climbing terminology uses established French lead and top-rope wording', () => {
  assert.ok(source.includes('Grimper en tête'));
  assert.ok(source.includes('Grimper en second / en moulinette'));
  assert.ok(source.includes('J’assure un grimpeur en tête'));
  assert.ok(!source.includes('Vies d’escalade'));
});

test('the language switcher and browser preference are wired', () => {
  assert.ok(source.includes('data-lang="fr"'));
  assert.ok(source.includes('data-lang="en"'));
  assert.ok(source.includes('data-lang="es"'));
  assert.ok(source.includes('vh.my-progress.language.v2'));
  assert.ok(source.includes('/^[,!:;·( ]/'), 'dynamic text prefixes must accept a following space');
});

test('user-authored text and attributes are excluded from localization', () => {
  assert.ok(source.includes("[data-no-translate]"), 'the translator must support content exclusions');
  assert.ok(source.includes("el.closest('[data-no-translate]')"));
  assert.ok(mainSource.includes('const userText = (value ='));
  assert.ok(mainSource.includes('<option data-no-translate'));
  assert.ok(trainingSource.includes('data-no-translate'));
});

test('Climbing profile localizes its empty home-area fallback without translating member-entered text', () => {
  assert.ok(climbingMainSource.includes("<p>${profile?.home_area ? '<span data-no-translate>'+esc(profile.home_area)+'</span>' : 'Zone habituelle non renseignée'}</p>"));
  const row = climbingRows.find(entry => entry[0] === 'Zone habituelle non renseignée');
  assert.deepEqual(row, ['Zone habituelle non renseignée', 'Usual area not specified', 'Zona habitual no indicada']);
});
