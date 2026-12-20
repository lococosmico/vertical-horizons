import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const [main,app,migration,i18n] = await Promise.all([
  readFile(new URL('../src/my-progress/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../my-progress/app.html', import.meta.url), 'utf8'),
  readFile(new URL('../supabase/migrations/20261220201000_unified_objectives_projects.sql', import.meta.url), 'utf8'),
  readFile(new URL('../my-progress/assets/i18n.js', import.meta.url), 'utf8'),
]);

test('My Progress can open the climbing logbook directly from a same-origin view parameter', () => {
  assert.match(main, /new URLSearchParams\(location\.search\)\.get\('view'\)/);
  assert.match(main, /'home','activities','logbook','goals','calendar','profile'/);
  assert.match(main, /await render\(initialView\)/);
});

test('My Progress exposes one objectives-and-projects navigation item', () => {
  assert.match(app, /data-view="goals">Objectifs et projets<\/button>/);
  assert.doesNotMatch(app, /data-view="projects"/);
  assert.match(main, /Objectifs et projets/);
  assert.match(main, /Créer un objectif \/ projet/);
});

test('the personal UI no longer reads or writes a separate projects table', () => {
  assert.doesNotMatch(main, /supabase\.from\(['"]projects['"]\)/);
  assert.doesNotMatch(main, /rows\(['"]projects['"]/);
  assert.doesNotMatch(main, /project_id/);
  assert.match(main, /name="goal_id"/);
  assert.match(main, /Objectif \/ projet associé/);
  assert.match(main, /parent_goal_id/);
});

test('unified objective forms preserve concrete climbing-project metadata', () => {
  for (const field of ['grade','discipline','location','sector','started_on','target_date','parent_goal_id','progress_note','personal_notes']) {
    assert.ok(main.includes("'" + field + "'"), 'missing unified field ' + field);
  }
  assert.match(main, /goal_id/);
  assert.match(main, /À vue/);
  assert.match(main, /Flash/);
});

test('migration maps legacy projects and keeps their ascent relationships before dropping the table', () => {
  const mapping = migration.indexOf('create temporary table unified_project_goal_map');
  const migrate = migration.indexOf('for p in select * from public.projects');
  const relink = migration.indexOf('update public.ascents a');
  const drop = migration.indexOf('drop table public.projects');
  const summary = migration.indexOf('create or replace function public.my_progress_summary()');
  assert.ok(mapping >= 0 && migrate > mapping && relink > migrate && summary > relink && drop > summary);
  assert.match(migration, /p\.goal_id/);
  assert.match(migration, /p\.location,p\.sector,p\.grade,p\.discipline/);
  assert.match(migration, /set goal_id=m\.goal_id/);
  assert.match(migration, /drop column if exists project_id/);
  assert.match(migration, /validate_goal_parent/);
  assert.match(migration, /new\.goal_id/);
  assert.match(migration, /char_length\(description\) <= 8000/);
});

test('the base dictionary translates the unified objective and project UI in all languages', () => {
  const start = i18n.indexOf('const rows=[') + 'const rows=['.length - 1;
  const end = i18n.indexOf('\n];\nconst translations=', start);
  assert.ok(start >= 'const rows=['.length - 1 && end > start);
  const rows = new Function('return (' + i18n.slice(start, end + 2) + ')')();
  const byFrench = new Map(rows.map(row => [row[0], row]));
  for (const french of ['Objectifs et projets','Créer un objectif / projet','Cotation visée','Site / lieu','Objectif parent','Note de progression']) {
    const row = byFrench.get(french);
    assert.ok(row, 'missing translation row: ' + french);
    assert.equal(row.length, 3);
    assert.ok(row[1] && row[2]);
  }
});