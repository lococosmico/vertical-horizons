import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [moduleSource,mainSource,progressSource,css,progressCss,migration,coordinatesMigration,i18n,contributionsMigration,seedMigration,logbookMigration,inviteMigration,categoryMigration] = await Promise.all([
  readFile(new URL('../src/climbing/community-mapping.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/climbing/main.js', import.meta.url), 'utf8'), readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../my-progress/climbing/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../my-progress/my-progress.css', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261216135104_climbing_community_mapping.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261216135401_climbing_map_sector_coordinates.sql', import.meta.url), 'utf8'),
  readFile(new URL('../my-progress/assets/i18n.js', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261216165725_climbing_map_contributions.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261216170201_seed_initial_climbing_map_contributions.sql', import.meta.url), 'utf8'), readFile(new URL('../supabase/migrations/20261221000100_unified_climbing_logbook.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261222030000_invite_only_app_access.sql', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261231000100_climbing_sector_map_category.sql', import.meta.url), 'utf8')
]);

test('community mapping module parses and is registered as a dedicated navigation section', () => {
  assert.doesNotThrow(() => new Function(moduleSource.replace(/\bexport\s+/g, '')));
  assert.match(mainSource, /communityMappingView, bindCommunityMapping/);
  assert.match(mainSource, /mapping:\['⌖','Cartographie'\]/);
  assert.match(mainSource, /if\(view==='mapping'\)bindCommunityMapping/);
});

test('Beta exposes one shared cartography workspace and a return link to My Progress', () => {
  assert.doesNotMatch(mainSource, /map:\['◎','Mi mapa'\]/);
  assert.match(mainSource, /mapping:\['⌖','Cartographie'\]/);
  assert.match(mainSource, /if\(view==='map'\)view='mapping'/);
  assert.match(mainSource, /sidebar-my-progress/);
  assert.match(moduleSource, /<h1>Cartographie<\/h1>/);
  assert.match(moduleSource, /Base de données commune/);
});

test('site, sector and route records expose the requested community facts', () => {
  for (const field of [
    'parking_description','access_description','access_restrictions','recommendations',
    'orientation','sun_hours_summer','sun_hours_winter','bolts_count','anchor_type',
    'equipped_by','opened_year','rebolted_year','rebolted_by'
  ]) {
    assert.ok(migration.includes(field), 'missing mapping field: ' + field);
  }
  assert.match(moduleSource, /Parking/);
  assert.match(moduleSource, /Ensoleillement en été/);
  assert.match(moduleSource, /Nombre de points/);
  assert.match(moduleSource, /rebolted_by:/);
});

test('community feedback supports confirmation and dispute; comments default to public with private opt-out', () => {
  assert.match(migration, /vote in \('confirm','revoke'\)/);
  assert.match(migration, /visibility text not null default 'private' check \(visibility in \('private','community'\)\)/);
  assert.match(migration, /visibility='community' or user_id=\(select auth\.uid\(\)\)/);
  assert.match(moduleSource, /Contester \/ révoquer/);
  assert.match(moduleSource, /Privé · moi seul/);
  assert.match(moduleSource, /Partager avec la communauté bêta/); assert.match(logbookMigration, /alter column visibility set default 'community'/); assert.match(inviteMigration, /alter table public\.ascents alter column visibility set default 'private'/); assert.ok(progressSource.includes('option value="private" selected'));
});

test('unified logbook bridges public ascents to map routes and protects existing data',()=>{ assert.ok(logbookMigration.includes('add column if not exists map_route_id')); assert.ok(logbookMigration.includes("set visibility = 'private'")); assert.ok(logbookMigration.includes('public_comment text')); assert.ok(logbookMigration.includes("visibility = 'community'")); assert.ok(moduleSource.includes('data.ascents.filter(ascent => ascent.map_route_id === route.id)')); assert.ok(moduleSource.includes('map_route_id=')); assert.ok(progressSource.includes('name="map_route_id"')); assert.ok(progressSource.includes('name="public_comment"')); assert.ok(progressSource.includes('name="visibility"')); });
test('all mapping tables enable RLS and block anonymous/public access', () => {
  for (const table of ['climb_map_sites','climb_map_sectors','climb_map_routes','climb_map_sources','climb_map_feedback','climb_map_comments']) {
    assert.match(migration, new RegExp('alter table public\\.' + table + ' enable row level security'));
  }
  assert.match(migration,/from anon,public/);
  assert.match(migration,/public\.is_climbing_beta_member\(\)/);
  assert.match(coordinatesMigration,/latitude double precision/);
  assert.match(coordinatesMigration,/longitude double precision/);
});

test('mapping interface is responsive and includes map-based geolocation', () => {
  assert.match(moduleSource,/community-map-leaflet/);
  assert.match(moduleSource,/map-site-picker/);
  assert.match(moduleSource,/map-sector-picker/);
  assert.match(moduleSource,/map-parking-picker/);
  assert.match(moduleSource,/parking-current-location/);
  assert.match(moduleSource,/_pickerSetters\[nodeId\]/);
  assert.match(moduleSource,/_pickerSetters\?\.\[pickerId\]/);
  assert.match(moduleSource,/_pickerMaps\.push\(picker\)/);
  assert.match(moduleSource,/source_name/);
  assert.match(moduleSource,/sourceDateLabel\(row\)/);
  assert.match(moduleSource,/navigator\.geolocation\.getCurrentPosition/);
  assert.match(css,/\.community-map-grid/);
  assert.match(css,/@media\(max-width:980px\)/);
  assert.match(css,/@media\(max-width:700px\)/);
});

test('mapping interface strings have French, English and Spanish entries', () => {
  const rowsStart = i18n.indexOf('const rows=') + 'const rows='.length;
  const rowsEnd = i18n.indexOf('\n];', rowsStart);
  const rows = new Function('return (' + i18n.slice(rowsStart, rowsEnd + 2) + ')')();
  const sources = new Map(rows.map(row => [row[0], row]));
  assert.deepEqual(sources.get('Cartographie'), ['Cartographie','Mapping','Cartografía']);
  for (const key of [
    'Cartographie des sites',
    'Plus d’informations sur la cartographie',
    'Chaque site rassemble son parking, ses secteurs et ses voies. Les membres de la bêta peuvent compléter les coordonnées, les accès, l’orientation et les informations sur les voies.',
    'Légende de la carte',
    'Couenne équipée',
    'Trad / autoprotection',
    'Mixte',
    'Type de secteur',
    'Type de secteur sur la carte',
    '👍 Vérifier',
    'Confirmer les informations de cette voie',
    'ascension partagée',
    'ascensions partagées',
    'confirmation',
    'confirmations',
    'contestation',
    'contestations',
    'GPS approximatif hérité du centre du secteur ; il ne correspond pas à la position exacte de la voie. À vérifier et corriger.',
    'Aucune ascension partagée',
    'Enregistrer une ascension',
    '＋ Enregistrer une nouvelle ascension',
    'Fermer le formulaire',
    'Nouvelle ascension',
    '＋ Ajouter un site',
    'Heures de soleil en été',
    'Nombre de points',
    'Contester / révoquer',
    'Votre observation peut rester privée ou être partagée avec les membres de la beta.',
    'Position du parking sur la carte',
    'Nom de la source',
    'Consulté le',
    'À vérifier',
    'Enregistrer le site',
    'Touchez la carte ou utilisez le GPS. Les coordonnées du parking se saisissent séparément ci-dessous.',
    'Ensoleillement été',
    'Communauté',
    'Cotation à confirmer',
    'position à renseigner',
    "Cartographie commune",
    "＋ Ajouter une étiquette GPS",
    "Étiquettes et contributions",
    "＋ Ajouter ici",
    "Aucune étiquette complémentaire pour ce site.",
    "Parking GPS",
    "Donnée issue d’une source",
    "Information rapportée par un membre",
    "Origine de l’information",
    "Topo / source consultée",
    "Observation personnelle sur place",
    "Site associé (facultatif)",
    "Secteur associé (facultatif)",
    "Voie associée (facultatif)",
    "Position GPS de l’étiquette",
    "Information à partager *",
    "Ajouter l’étiquette à la carte",
  ]) {
    const row = sources.get(key);
    assert.ok(row, 'missing translation row: ' + key);
    assert.ok(row[1].trim() && row[2].trim(), 'missing English or Spanish translation: ' + key);
  }
});


test('coordinate validation rejects missing values instead of turning null into GPS 0,0', () => {
  assert.match(moduleSource,/lat !== null && lat !== undefined && String\(lat\)\.trim\(\) !== ''/);
  assert.match(moduleSource,/lng !== null && lng !== undefined && String\(lng\)\.trim\(\) !== ''/);
  assert.match(mainSource,/lat!==null&&lat!==undefined&&String\(lat\)\.trim\(\)!==''/);
});

test('community map pins use parking first and expose sectors and routes from the pin', () => {
  assert.match(moduleSource,/parking_latitude,site\.parking_longitude/);
  assert.match(moduleSource,/window\.L\.divIcon/);
  assert.match(moduleSource,/const markerLabel=group\.find\(point=>point\.type==='sector'\)/);
  assert.match(moduleSource,/sitePopup = \(site,positionKind=/);
  assert.match(moduleSource,/data-map-popup-select='sector'/);
  assert.match(moduleSource,/data-map-popup-select='route'/);
  assert.match(moduleSource,/community-map-sector-" \+ sector\.id/);
  assert.match(moduleSource,/community-map-route-" \+ route\.id/);
});

test('community geotags are secured for beta members and seed data is source-attributed', () => {
  assert.match(contributionsMigration,/create table if not exists public\.climb_map_contributions/);
  assert.match(contributionsMigration,/entry_basis in \('source_research','personal_observation','member_report'\)/);
  assert.match(contributionsMigration,/visibility = 'community' or created_by = \(select auth\.uid\(\)\)/);
  assert.match(contributionsMigration,/enable row level security/);
  assert.match(contributionsMigration,/grant select, insert, update, delete on public\.climb_map_contributions to authenticated/);
  assert.match(seedMigration,/marker_type,'source_research','community'/);
  assert.match(seedMigration,/site_id,sector_id,route_id/);
  assert.match(seedMigration,/parking non confirmé/);
});

test('map shows category-coded pins and reveals sector labels only when zoomed in', () => {
  assert.match(moduleSource,/window\.L\.divIcon/);
  assert.match(moduleSource,/community-map-pin-host/);
  assert.match(moduleSource,/marker\.bindTooltip\(esc\(markerLabel\)/);
  assert.doesNotMatch(moduleSource,/name:'(?:Parking|Falaise|Secteur|Repère) · '/);
  assert.match(moduleSource,/supabase\.from\('climb_map_contributions'\)/);
  assert.match(moduleSource,/data-map-action='add-contribution'/);
  assert.match(moduleSource,/map-contribution-picker/);
  assert.match(moduleSource,/data-map-popup-select='contribution'/);
  assert.match(moduleSource,/sitePopup\(site,point\.positionKind\)/);
  assert.match(css,/\.community-map-pin\.is-parking\{background:#475569\}/);
  assert.match(css,/\.community-map-pin\.is-boulder\{background:#2676c9\}/);
  assert.match(css,/\.community-map-pin\.is-multipitch\{background:#e2b52c/);
  assert.match(css,/\.community-map-pin\.is-trad\{background:#27834c\}/);
  assert.match(css,/\.community-map-leaflet:not\(\.show-sector-labels\).*display:none/);
  assert.match(moduleSource,/getZoom\(\) >= 14/);
  assert.match(moduleSource,/mapCategoryPinClasses\[sectorCategory\]/);
  assert.match(moduleSource,/data-map-action='vote'/);
  assert.match(moduleSource,/👍 Vérifier/);
  assert.match(css,/\.community-map-pin\.is-crag\{background:#c62828\}/);
  assert.match(css,/\.community-map-contribution/);
  assert.match(moduleSource,/<details class='community-map-info'>/);
  assert.doesNotMatch(moduleSource,/Les fiches de départ sont compilées/);
  assert.match(moduleSource,/ascentCountLabel/);
});


test('sector category is constrained and the review function applies proposed categories',()=>{
  assert.match(categoryMigration,/add column if not exists map_category text not null default 'unknown'/);
  assert.match(categoryMigration,/map_category in \('unknown','sport','boulder','multipitch','trad','mixed'\)/);
  assert.match(categoryMigration,/map_category=v_sector\.map_category/);
  assert.match(moduleSource,/name='map_category'/);
  assert.match(moduleSource,/map_category:String\(fd\.get\('map_category'\)\|\|'unknown'\)/);
  assert.match(moduleSource,/map_category','orientation/);
  assert.match(moduleSource,/normalizeGpsCentreApproxNote/);
  assert.match(moduleSource,/isGpsCentreApproxNote\(notes\)/);
});

test('community members can suggest record edits, while publication is reserved to the administrator',async()=>{
  const [moduleText,migrationText]=await Promise.all([
    readFile(new URL('../src/climbing/community-mapping.js',import.meta.url),'utf8'),
    readFile(new URL('../supabase/migrations/20261230000200_climbing_map_edit_proposals.sql',import.meta.url),'utf8')
  ]);
  assert.match(moduleText,/data-map-action='propose-sector'/);
  assert.match(moduleText,/data-map-action='propose-route'/);
  assert.match(moduleText,/data-map-action='propose-site'/);
  assert.match(moduleText,/from\('climb_map_edit_proposals'\)\.insert/);
  assert.match(moduleText,/review_climb_map_edit_proposal/);
  assert.match(moduleText,/target_updated_at:item\.updated_at/);
  assert.match(migrationText,/enable row level security/i);
  assert.match(migrationText,/is_climbing_beta_admin\(\)/);
  assert.match(migrationText,/security definer/i);
  assert.match(migrationText,/jsonb_object_keys/);
  assert.match(migrationText,/target_updated_at/);
  assert.match(migrationText,/is distinct from v_proposal\.target_updated_at/);
  assert.match(migrationText,/p_action is null or p_action not in/);
  assert.match(migrationText,/grant execute on function public\.review_climb_map_edit_proposal/);
});

test('logbook uses one ascent button, deep-links open the form, and import sits after history',()=>{
  const start=progressSource.indexOf('async function showLogbook() {');
  const end=progressSource.indexOf('\nasync function showGoals() {',start);
  assert.ok(start>=0&&end>start,'showLogbook section should exist');
  const view=progressSource.slice(start,end);
  assert.match(view,/id="logbook-toggle-ascent"/);
  assert.match(view,/id="ascent-form" \$\{ascentFormOpen \? '' : 'hidden'\}/);
  assert.ok(view.indexOf('id="logbook-history-list"')<view.lastIndexOf('${logbookImportPanel()}'));
  assert.match(progressSource,/ascentToggle\?\.addEventListener\('click'/);
  assert.match(progressSource,/form\.scrollIntoView\(\{behavior:'smooth',block:'start'\}\)/);
  assert.match(moduleSource,/&new_ascent=1/);
  assert.match(moduleSource,/Aucune ascension partagée/);
  assert.match(progressCss,/\.logbook-entry-trigger/);
  assert.match(progressCss,/\.logbook-import-panel\{margin-top:24px;margin-bottom:0\}/);
});
