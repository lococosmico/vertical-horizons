import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CLIMBING_ACTIVITY_TYPES,
  defaultAscentDiscipline,
  buildActivityAscentPayload
} from '../src/my-progress/activity-routes.js';

test('route support is enabled only for climbing activity types', () => {
  for (const type of ['sport_climbing','bouldering','indoor_climbing','outdoor_climbing','multipitch','climbing_training']) {
    assert.equal(CLIMBING_ACTIVITY_TYPES.has(type), true, type);
  }
  assert.equal(CLIMBING_ACTIVITY_TYPES.has('running'), false);
  assert.equal(defaultAscentDiscipline('bouldering'), 'boulder');
  assert.equal(defaultAscentDiscipline('multipitch'), 'multipitch');
  assert.equal(defaultAscentDiscipline('indoor_climbing'), 'indoor');
});

test('activity routes become private logbook payloads linked to the activity date and location', () => {
  const result = buildActivityAscentPayload([
    { route_name:'La Directe', grade:'6b', sector:'Secteur Nord', discipline:'sport', attempt_count:'2', status:'completed', style:'redpoint' },
    { route_name:'Bloc du pin', grade:'7A', sector:'Bloc Nord', discipline:'boulder', attempt_count:'1', status:'completed', style:'flash' }
  ], { climbedOn:'2026-12-24', crag:'Falaise locale' });

  assert.equal(result.length, 2);
  assert.deepEqual(result[0], {
    route_name:'La Directe', climbed_on:'2026-12-24', crag:'Falaise locale',
    sector:'Secteur Nord', discipline:'sport', grade:'6b', attempt_count:2,
    status:'completed', style:'redpoint'
  });
  assert.equal(result[1].discipline,'boulder');
  assert.equal(result[1].crag,'Falaise locale');
});

test('editing keeps the existing ascent id and empty new rows are ignored', () => {
  const result = buildActivityAscentPayload([
    { id:'11111111-1111-4111-8111-111111111111', route_name:'Route conservée', grade:'7a', discipline:'sport', attempt_count:'3', status:'attempted', style:'' },
    { route_name:'', grade:'', sector:'', discipline:'sport', attempt_count:'1', status:'completed', style:'' }
  ], { climbedOn:'2026-12-24', crag:'' });

  assert.equal(result.length, 1);
  assert.equal(result[0].id,'11111111-1111-4111-8111-111111111111');
  assert.equal(result[0].crag,null);
  assert.equal(result[0].style,null);
});

test('invalid route data is rejected instead of silently skipped or truncated', () => {
  const base={ climbedOn:'2026-12-24', crag:'Salle' };
  assert.throws(() => buildActivityAscentPayload([{route_name:'',grade:'6a',discipline:'sport'}],base), /nom de la voie/);
  assert.throws(() => buildActivityAscentPayload([{route_name:'Voie',discipline:'bad'}],base), /discipline valide/);
  assert.throws(() => buildActivityAscentPayload([{route_name:'Voie',discipline:'sport',status:'unknown'}],base), /résultat valide/);
  assert.throws(() => buildActivityAscentPayload([{route_name:'Voie',discipline:'sport',attempt_count:'0'}],base), /nombre d’essais/);
  assert.throws(() => buildActivityAscentPayload([{route_name:'Voie',discipline:'sport'}],{...base,climbedOn:'2026-02-31'}), /date de l’activité/);
  assert.throws(() => buildActivityAscentPayload([{route_name:'Voie',discipline:'sport'}],{...base,crag:'x'.repeat(201)}), /200 caractères/);
});

test('duplicate existing logbook entries cannot be attached twice to one activity', () => {
  const entry={id:'11111111-1111-4111-8111-111111111111',route_name:'Route',discipline:'sport',status:'completed'};
  assert.throws(() => buildActivityAscentPayload([entry,entry],{climbedOn:'2026-12-24'}), /plusieurs fois/);
});

test('activity form loads linked routes and saves them through the atomic logbook RPC', async () => {
  const [main,migration,html,styles,i18n] = await Promise.all([
    readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),
    readFile(new URL('../supabase/migrations/20261224000100_activity_ascent_sync.sql',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/app.html',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/my-progress.css',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/assets/i18n.js',import.meta.url),'utf8')
  ]);
  assert.match(main,/from '\.\/activity-routes\.js'/);
  assert.match(main,/supabase\.from\('ascents'\)\.select\('id,route_name,grade,sector,discipline,attempt_count,status,style,climbed_on'\)\.eq\('activity_id',item\.id\)/);
  assert.match(main,/save_activity_with_ascents/);
  assert.match(main,/p_ascents:ascents/);
  assert.match(main,/data-remove-ascent/);
  assert.match(main,/Voies et blocs réalisés/);
  assert.match(migration,/security invoker/i);
  assert.match(migration,/public\.save_activity\(/);
  assert.match(migration,/visibility\s*\)\s*values/i);
  assert.match(migration,/set activity_id = null/i);
  assert.doesNotMatch(migration,/delete from public\.ascents/i);
  assert.match(html,/my-progress\.css\?v=20261224-activity-routes/);
  assert.match(styles,/\.activity-ascents/);
  assert.match(styles,/\.ascent-form-grid/);
  assert.match(i18n,/Add a route or boulder problem/);
  assert.match(i18n,/Añadir una vía o un bloque/);
});
