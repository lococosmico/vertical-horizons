import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  SESSION_FOCUS,
  SESSION_FOCUS_ACTIVITY_TYPES,
  isSessionFocusApplicable,
  calculateSessionFocusStats,
  getAscentOutcome
} from '../src/my-progress/session-focus.js';

test('the four climbing session focuses have distinct, client-readable guidance', () => {
  assert.deepEqual(SESSION_FOCUS.map(item => item.id), [
    'max_strength','strength_endurance','endurance','continuity'
  ]);
  assert.equal(new Set(SESSION_FOCUS.map(item => item.label)).size, 4);
  for (const item of SESSION_FOCUS) {
    assert.ok(item.short.length > 20);
    assert.ok(item.guidance.length > 80);
  }
  for (const type of ['sport_climbing','bouldering','indoor_climbing','outdoor_climbing','multipitch','climbing_training','strength_training']) {
    assert.equal(isSessionFocusApplicable(type), true, type);
  }
  assert.equal(isSessionFocusApplicable('running'), false);
  assert.equal(SESSION_FOCUS_ACTIVITY_TYPES.has('yoga'), false);
});

test('session focus statistics count sessions, unique active days and completed minutes in Zurich time', () => {
  const stats = calculateSessionFocusStats([
    { status:'completed', training_focus:'max_strength', activity_date:'2026-12-30T08:00:00Z', duration_minutes:80 },
    { status:'completed', training_focus:'max_strength', activity_date:'2026-12-30T18:00:00Z', duration_minutes:40 },
    { status:'completed', training_focus:'continuity', activity_date:'2026-12-29T23:30:00Z', duration_minutes:60 },
    { status:'planned', training_focus:'endurance', activity_date:'2026-12-30T10:00:00Z', duration_minutes:90 },
    { status:'completed', training_focus:'strength_endurance', activity_date:'2026-09-01T10:00:00Z', duration_minutes:60 },
    { status:'completed', training_focus:'unknown', activity_date:'2026-12-30T10:00:00Z', duration_minutes:30 }
  ], { asOf:new Date('2026-12-30T12:00:00Z'), days:90 });

  const byId = Object.fromEntries(stats.map(item => [item.id,item]));
  assert.deepEqual(
    { sessions:byId.max_strength.sessions, days:byId.max_strength.days, minutes:byId.max_strength.minutes },
    { sessions:2, days:1, minutes:120 }
  );
  assert.deepEqual(
    { sessions:byId.continuity.sessions, days:byId.continuity.days, minutes:byId.continuity.minutes },
    { sessions:1, days:1, minutes:60 }
  );
  assert.equal(byId.endurance.sessions,0);
  assert.equal(byId.strength_endurance.sessions,0);
});

test('climbing ascent outcomes map to distinct visual result badges without changing stored status/style values', () => {
  assert.deepEqual(getAscentOutcome('completed','onsight'), {key:'onsight',label:'À vue'});
  assert.deepEqual(getAscentOutcome('completed','flash'), {key:'flash',label:'Flash'});
  assert.deepEqual(getAscentOutcome('completed','redpoint'), {key:'sent',label:'Enchaînée'});
  assert.deepEqual(getAscentOutcome('completed','lead'), {key:'sent',label:'Enchaînée'});
  assert.deepEqual(getAscentOutcome('completed','top_rope'), {key:'sent',label:'Enchaînée'});
  assert.deepEqual(getAscentOutcome('attempted',null), {key:'working',label:'Essai de travail'});
  assert.equal(getAscentOutcome('project',null).key,'project');
  assert.equal(getAscentOutcome('repeated',null).key,'repeated');
});

test('activity form, calendar and dashboard use the shared classification and dashboard guidance', async () => {
  const [main,migration,styles,html,loader,i18n] = await Promise.all([
    readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),
    readFile(new URL('../supabase/migrations/20261230000100_activity_training_focus.sql',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/my-progress.css',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/app.html',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/assets/environment-loader.js',import.meta.url),'utf8'),
    readFile(new URL('../my-progress/assets/i18n.js',import.meta.url),'utf8')
  ]);
  assert.match(main,/from '\.\/session-focus\.js'/);
  assert.match(main,/name="training_focus"/);
  assert.match(main,/isSessionFocusApplicable\(payload\.activity_type\)/);
  assert.match(main,/calculateSessionFocusStats\(activities/);
  assert.match(main,/data-session-focus=/);
  assert.match(main,/ascentOutcomeBadge\(ascent\)/);
  assert.match(main,/Répartition des séances · 90 derniers jours/);
  assert.match(migration,/add column if not exists training_focus/);
  assert.match(migration,/security invoker/i);
  assert.match(migration,/training_focus=nullif\(p_activity->>'training_focus'/);
  assert.match(styles,/\.session-focus-choice/);
  assert.match(styles,/\.ascent-result--onsight/);
  assert.match(html,/my-progress\.css\?v=20261230-assessment-route-sketch-history/);
  assert.match(loader,/app\.js\?v=20261230-assessment-route-sketch-history/);
  for (const text of ['Force maximale','Force-endurance','Continuité (aérobie)','Efforts très courts et très intenses, avec récupération complète.']) {
    assert.ok(i18n.includes(text), 'localization copy missing: ' + text);
  }
});
