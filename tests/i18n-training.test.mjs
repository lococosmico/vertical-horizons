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
  assert.ok(app.includes('environment-loader.js?v=20261222-multi-purpose'));
  assert.ok(!app.includes('assets/i18n.js'),'My Progress app must load localization only once through environment-loader.');
  assert.ok(loader.includes('assets/i18n.js?v=20261222-multi-purpose'));
  assert.ok(loader.includes('assets/app.js?v=20261222-library-copy-3'));
  assert.ok(loader.includes('assets/app.test.js'));
  assert.ok(landing.includes('assets/environment-loader.js?v=20261222-multi-purpose'));
  assert.ok(climbingHtml.includes('assets/i18n.js?v=20261222-user-language-push'));
  assert.ok(sw.includes('vh-climbing-shell-v18-user-language'));
  assert.ok(sw.includes('../assets/i18n.js?v=20261222-user-language-push'));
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
    'Réglette 20 mm · demi-arquée (half-crimp) · pouce désengagé · unilatéral · 5 s',
    'Réglette 20 mm · préhension ouverte (open-hand) · pouce désengagé · unilatéral · 5 s',
    'Réglette 30 mm · panneau 120° · open crimp · bilatéral · 8 s / 4 s · assistance mesurée (VH)',
    'Réglette de départ 25 mm · traction explosive · une main dominante · côté enregistré',
    'Réglette 25 mm + panneau gradué + tapis',
    'Suspendre les deux mains à la réglette de départ de 25 mm, bras tendus. Réaliser une traction explosive sans élan ni balancement.',
    'Structure stable avec réglette de départ de 25 mm (référence IRCRA), panneau gradué vertical, tapis et supervision.',
    'Poulie / contrepoids',
    'Assistance / support · méthode et charge, si applicable',
    'Ex. Poulie / contrepoids : -10 kg',
    'Autre profondeur ou position · hors protocole MIFS (préciser en remarque)',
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

test('Corrected grip, intermittent and ROCT protocol copy is translated in all three languages',()=>{
  const map=new Map(dictionary(i18n).map(row=>[row[0],row]));
  const keys=[
    'Charge totale maximale soutenue pendant 5 secondes',
    'Protocole MIFS étudié · prise choisie parmi deux positions autorisées, sans pouce',
    'Fiabilité et transfert non établis pour cette variante VH',
    'Fixer une réglette de 20 mm de profondeur. Placer les doigts en demi-arquée (PIP environ 90°, articulation distale neutre ou légèrement étendue); le pouce reste relâché et désengagé, sans venir envelopper l’index.',
    'Fixer une réglette de 20 mm de profondeur. Utiliser une préhension open-hand : articulation PIP presque étendue (environ 160–180°), doigts fléchis naturellement sur le bord et pouce désengagé.',
    'Proposition VH · adaptation lestée d’une mesure de pince',
    'Consigner la charge de pince effectivement soutenue. Le poids corporel peut être noté comme contexte, mais aucune normalisation par le poids corporel n’est validée pour cette variante. Réaliser jusqu'à 3 essais avec une récupération complète; retenir la meilleure tentative valide.',
    'La revue Langer et al. (2023) recense des tests de pince réalisés au dynamomètre chez des grimpeurs. La présente fiche utilise un dispositif lesté différent : les résultats de ces tests ne valident pas cette variante VH. Le maintien cible de 5 secondes et la limite de trois tentatives sont des choix de standardisation VH, pas un protocole publié validé. Fiabilité et transfert non établis; aucune normalisation par poids corporel n’est revendiquée. Utiliser uniquement comme suivi personnel avec un dispositif et une prise constants.',
    'Proposition VH · mesure exploratoire dépendante de la géométrie',
    'Réglette 30 mm · panneau 120° · open crimp · bilatéral · 8 s / 4 s · assistance mesurée (VH)',
    'Distance entre la main de départ et la main haute, rapportée à la taille corporelle',
    '% taille corporelle',
    'ratio descriptif',
    'Langer et al. (2023) décrit le protocole Medernach comme bilatéral, sur 30 mm, en open crimp, avec un panneau à 120° et un ratio 8:4 s chez des grimpeurs de bloc avancés. La variante VH avec assistance mesurée diffère du protocole publié; sa fiabilité propre n’est pas établie et ses résultats ne sont pas directement comparables.',
    'Étude multicentrique IRCRA · 2021',
    'Test spécifique étudié · fiabilité élevée et différenciation de niveaux rapportées; protocole à standardiser',
    'Revue systématique des tests de performance en escalade · 2023',
    'Revue systématique des tests fonctionnels en escalade · 2025',
    'Draper et al. (2021) ont inclus le Power Slap dans la batterie IRCRA multicentrique (132 grimpeurs, 7 pays) et rapporté une différenciation des niveaux. La fiabilité élevée est étayée par les études antérieures et par la revue de Langer et al. (2023), qui rapporte une fiabilité inter- et intra-session très élevée pour plusieurs variantes. Cette fiche standardise la variante à une main dominante; les trois tentatives sont un choix VH, pas une règle universelle. Interpréter la hauteur comme une mesure spécifique de puissance, pas comme un score global.',
    'Mesurer la distance entre la main de départ et la prise haute atteinte en centimètres, puis mesurer la taille corporelle. Calculer distance ÷ taille × 100 et saisir le résultat en pourcentage; noter les deux mesures brutes dans les remarques.',
    'Accorder au corps un temps de récupération adapté après chaque séance. Éviter d’enchaîner deux séances intenses sollicitant fortement les doigts; ajuster l’intervalle à la récupération individuelle et à la charge totale. Accorder une récupération complète entre les tentatives maximales.',
    'Cette série regroupe uniquement les entrées dont le côté, l’unité, le protocole, les conditions, le matériel et l’assistance consignés sont identiques. Vérifiez que la configuration réelle l’est aussi.',
    'Test historique · absent de la batterie active. Les résultats sont conservés pour consultation; la modification n’est pas disponible.'
  ];
  for(const key of keys){
    const row=map.get(key);
    assert.ok(row,'missing corrected training translation: '+key);
    assert.ok(row[1]?.trim()&&row[2]?.trim(),'incomplete corrected training translation: '+key);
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
