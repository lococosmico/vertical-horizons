import assert from 'node:assert/strict';
import test from 'node:test';
import { parseClimbingLogbookText } from '../src/my-progress/logbook-import.js';

test('imports a CSV exported with common Vertical Life fields',()=>{
  const text='Date,Route,Grade,Crag,Sector,Style,Attempts,Result\n2026-10-13,El verdugo,7b+,Otíñar,Otiñar,Redpoint,3,Sent\n';
  const result=parseClimbingLogbookText(text);
  assert.equal(result.entries.length,1);
  assert.equal(result.entries[0].route_name,'El verdugo');
  assert.equal(result.entries[0].climbed_on,'2026-10-13');
  assert.equal(result.entries[0].crag,'Otíñar');
  assert.equal(result.entries[0].sector,'Otiñar');
  assert.equal(result.entries[0].grade,'7b+');
  assert.equal(result.entries[0].attempt_count,3);
  assert.equal(result.entries[0].style,'redpoint');
  assert.equal(result.entries[0].status,'completed');
});

test('recognises French column names and European dates',()=>{
  const text='Date ascension;Nom de la voie;Cotation;Falaise;Secteur;Style;Essais;Résultat\n13.10.2026;Conde Drácula;8a;Otíñar;Cueva;À vue;1;Enchaînée';
  const result=parseClimbingLogbookText(text);
  assert.equal(result.entries.length,1);
  assert.equal(result.entries[0].climbed_on,'2026-10-13');
  assert.equal(result.entries[0].route_name,'Conde Drácula');
  assert.equal(result.entries[0].style,'onsight');
  assert.equal(result.entries[0].discipline,'sport');
});

test('parses a simple pipe-separated text log and leaves unknown metadata blank',()=>{
  const result=parseClimbingLogbookText('2026-05-02 | La Directe | 7a+ | Vionnaz | Secteur Nord');
  assert.equal(result.entries.length,1);
  assert.equal(result.entries[0].route_name,'La Directe');
  assert.equal(result.entries[0].grade,'7a+');
  assert.equal(result.entries[0].crag,'Vionnaz');
  assert.equal(result.entries[0].sector,'Secteur Nord');
  assert.equal(result.entries[0].region,'');
  assert.equal(result.entries[0].climbed_on,'2026-05-02');
  assert.ok(result.entries[0].warnings.includes('Format non tabulaire : vérifier les champs détectés.'));
});

test('does not invent a date when a source line contains an invalid one',()=>{
  const result=parseClimbingLogbookText('31.02.2026 | Une voie | 6b | Falaise');
  assert.equal(result.entries.length,1);
  assert.equal(result.entries[0].climbed_on,'');
  assert.ok(result.entries[0].warnings.includes('Date non reconnue : à corriger.'));
});

test('unstructured lines without a date are skipped instead of assigned an invented date',()=>{
  const result=parseClimbingLogbookText('134 Routes\n8a+\nEl verdugo 7b+');
  assert.equal(result.entries.length,0);
  assert.ok(result.skipped>=1);
});

test('the import UI is review-first, personal ascents remain private, and map records require review',async()=>{
  const {readFile}=await import('node:fs/promises');
  const [main,migration,gpsMigration,app,styles]=await Promise.all([
    readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),
    readFile(new URL('../supabase/migrations/20261225000100_logbook_import.sql',import.meta.url),'utf8'),
    readFile(new URL('../supabase/migrations/20261225000200_logbook_import_sector_gps_fallback.sql',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/app.html',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/my-progress.css',import.meta.url),'utf8')
  ]);
  assert.match(main,/parseClimbingLogbookText/);
  assert.match(main,/renderLogbookImportPreview/);
  assert.match(main,/duplicates_skipped/);
  assert.match(migration,/security invoker/i);
  assert.match(migration,/'private'/i);
  assert.match(migration,/'needs_review'/i);
  assert.match(migration,/on conflict \(site_name,region\) do nothing/i);
  assert.match(migration,/on conflict \(site_id,sector_name\) do nothing/i);
  assert.match(migration,/on conflict \(sector_id,route_name\) do nothing/i);
  assert.match(gpsMigration,/Coordonnées approximatives reprises du point de la falaise/i);
  assert.match(gpsMigration,/s\.latitude/);
  assert.doesNotMatch(migration,/visibility[^;]*'community'/i);
  assert.match(app,/environment-loader\.js\?v=20261230-assessment-route-sketch-history/);
  assert.match(styles,/\.logbook-import-table/);
});


test('logbook history groups by date, grade or sector, caps the initial list at 20 and links routes to shared cartography',async()=>{
  const {readFile}=await import('node:fs/promises');
  const main=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  assert.match(main,/rows\('ascents',\{order:'climbed_on',limit:5000\}\)/);
  assert.match(main,/logbookGroupBy='date'/);
  assert.match(main,/value="date"/);
  assert.match(main,/value="grade"/);
  assert.match(main,/value="sector"/);
  assert.match(main,/visibleIndex\+\+>=20/);
  assert.match(main,/id="logbook-show-all"/);
  assert.match(main,/data-logbook-extra/);
  assert.match(main,/return 'climbing\/index\.html\?'\+params\.toString\(\)/);
  assert.match(main,/route_id/);
});


test('large logbook and cartography queries paginate beyond the PostgREST row cap', async () => {
  const { readFile } = await import('node:fs/promises');
  const main = await readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8');
  assert.match(main, /const pageSize = 500/);
  assert.match(main, /\.range\(offset, offset \+ pageLimit - 1\)/);
  assert.match(main, /query\.order\('id', \{ ascending: true \}\)/);
  assert.match(main, /rows\('climb_map_routes',[\s\S]*?limit:3000\}\)/);
  assert.match(main, /rows\('ascents',\{order:'climbed_on',limit:5000\}\)/);
});