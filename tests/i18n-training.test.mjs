import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [i18n,training,app,loader,landing,climbingHtml,sw] = await Promise.all([
  readFile(new URL('../my-progress/assets/i18n.js',import.meta.url),'utf8'),
  readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8'),
  readFile(new URL('../my-progress/app.html',import.meta.url),'utf8'),
  readFile(new URL('../my-progress/assets/environment-loader.js',import.meta.url),'utf8'),
  readFile(new URL('../my-progress/index.html',import.meta.url),'utf8'),
  readFile(new URL('../my-progress/climbing/index.html',import.meta.url),'utf8'),
  readFile(new URL('../my-progress/climbing/sw.js',import.meta.url),'utf8')
]);

function dictionary(source){
  const start=source.indexOf('const rows=')+'const rows='.length;
  const end=source.indexOf('\n];',start);
  assert.ok(start>0&&end>start,'translation rows should be present');
  return new Function('return ('+source.slice(start,end+2)+')')();
}

test('French is the first-visit default in both My Progress and Climbing, independently of legacy v1 preferences',()=>{
  assert.match(i18n,/vh\.my-progress\.language\.v2/);
  assert.match(i18n,/vh\.climbing\.language\.v2/);
  assert.match(i18n,/return 'fr'/);
  assert.match(app,/<html lang="fr">/);
  assert.match(landing,/<html lang="fr">/);
  assert.match(climbingHtml,/<html lang="fr">/);
});

test('Language resources are cache-busted on the landing page, app loader and Climbing PWA',()=>{
  assert.ok(app.includes('environment-loader.js?v=20261221-capability-map-v1'));
  assert.ok(!app.includes('assets/i18n.js'),'My Progress app must load localization only once through environment-loader.');
  assert.ok(loader.includes('assets/i18n.js?v=20261221-capability-map-v1'));
  assert.ok(loader.includes('assets/app.js?v=20261221-capability-map-v1'));
  assert.ok(loader.includes('assets/app.test.js'));
  assert.ok(landing.includes('assets/i18n.js?v=20261221-capability-map-v1'));
  assert.ok(climbingHtml.includes('assets/i18n.js?v=20261221-unified-logbook-bridge-v1'));
  assert.ok(sw.includes('vh-climbing-shell-v16-unified-logbook-bridge'));
  assert.ok(sw.includes('../assets/i18n.js?v=20261221-unified-logbook-bridge-v1'));
});
test('Training overview and navigation have complete French, English and Spanish labels',()=>{
  const map=new Map(dictionary(i18n).map(row=>[row[0],row]));
  const keys=[
    'Comprendre sa progression','dans toutes ses dimensions.','Résumé','Physique',
    'Technique du mouvement','Sécurité & autonomie','Profil d’escalade','VERTICAL HORIZONS · PROFIL D’ESCALADE',
    '01 · Physique','02 · Technique','03 · Mental','04 · Sécurité','Progression','tests & mesures',
    'Dernière auto-évaluation','compétences renseignées','Radar de perception personnelle',
    'Données & partage','Vous gardez le contrôle de vos données.',
    'Un instructeur ne voit que les catégories que vous avez explicitement choisi de partager.',
    'Derniers repères','MENTAL · PROFIL PERSONNEL','GARDER LE CAP','PROFIL D’ESCALADE',
    'BATTERIE PHYSIQUE · 01 / 04'
  ];
  for(const key of keys){
    const row=map.get(key);
    assert.ok(row,'missing translation: '+key);
    assert.ok(row[1]?.trim(),'missing English translation: '+key);
    assert.ok(row[2]?.trim(),'missing Spanish translation: '+key);
  }
  assert.match(training,/Comprendre sa progression/);
  assert.match(training,/01 · Physique/);
  assert.match(training,/02 · Technique/);
  assert.match(training,/03 · Mental/);
  assert.match(training,/04 · Sécurité/);
  assert.match(training,/Progression/);
});

test('All climbing test-configuration labels are translated, not just the training overview',()=>{
  const map=new Map(dictionary(i18n).map(row=>[row[0],row]));
  const keys=[
    'Réglette 20 mm · demi-arquée · unilatéral · maintien 5 s',
    'Autre profondeur ou position (hors protocole de référence, à préciser en remarque)',
    'Système de poulie et contrepoids étalonnés','Système de charge / décharge calibré',
    'Autre dispositif (à préciser en remarque)','Pronation · largeur épaules · amplitude complète',
    'Supination · largeur épaules · amplitude complète','Autre prise ou amplitude (préciser)',
    'Barre fixe standard','Barre avec poignées spécifiques','Autre installation',
    'Mains largeur épaules · poitrine au repère fixe','Mains plus larges · poitrine au repère fixe',
    'Pompes inclinées · hauteur d’appui à consigner','Sol et repère de profondeur','Banc / support incliné',
    'Cible fixe · bras devant · 5 répétitions','Cible fixe · mains sur les hanches','Variante adaptée (préciser)',
    'Banc / box stable','Chaise stable avec hauteur mesurée','Autre cible stable',
    'Mains sur les hanches · contre-mouvement','Mains libres · contre-mouvement',
    'Autre protocole (préciser)','Tapis de saut','Plateforme de force','Méthode vidéo documentée',
    'Avant-bras · appui pieds · ligne neutre','Variante genoux au sol','Autre variante (préciser)',
    'Tapis de sol','Sol stable sans tapis','Jambes tendues · pieds empilés',
    'Jambes tendues · pieds décalés','Genoux fléchis · variante adaptée',
    'Pied nu · genou dans l’axe · talon au sol','Chaussures · genou dans l’axe · talon au sol',
    'Mur et règle graduée','Repère au sol / mètre ruban','répétitions'
  ];
  for(const key of keys){
    const row=map.get(key);
    assert.ok(row,'missing configuration translation: '+key);
    assert.ok(row[1]?.trim()&&row[2]?.trim(),'incomplete configuration translation: '+key);
  }
});

test('The translation dictionary has no empty language values',()=>{
  assert.ok(dictionary(i18n).every(row=>row[0]?.trim()&&row[1]?.trim()&&row[2]?.trim()));
});

test('Remaining training overlines use translated canonical labels in French, English and Spanish',()=>{
 const map=new Map(dictionary(i18n).map(row=>[row[0],row]));
 for(const key of ['VERTICAL HORIZONS · MON PROGRÈS','Batterie physique · Vertical Horizons','Évolution physique','Historique','Votre profil','Partage des observations','Couverture du profil','Regard du professeur','Nouveau repère','01 · Physique','02 · Technique','03 · Mental','04 · Sécurité','Derniers repères']){
  const row=map.get(key);
  assert.ok(row,'missing translation: '+key);
  assert.ok(row[1]?.trim()&&row[2]?.trim(),'incomplete translation: '+key);
 }
});
