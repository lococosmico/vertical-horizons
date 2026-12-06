import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('coach scheduler uses simple date, half-hour start slots and duration choices',async()=>{
  const source=await readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8');
  assert.match(source,/name="session_date"/);
  assert.match(source,/name="start_time"/);
  assert.match(source,/name="duration_minutes"/);
  assert.match(source,/index\*30/);
  assert.match(source,/minutes===180\?'selected':'/);
  assert.match(source,/Fin prévue/);
  assert.match(source,/zurichEndLocal\(fd\.get\('session_date'\)/);
  assert.doesNotMatch(source,/id="coach-session-form"[\s\S]{0,1800}type="datetime-local"/);
});

test('coach scheduling controls have a mobile layout',async()=>{
  const css=await readFile(new URL('../my-progress/my-progress.css',import.meta.url),'utf8');
  assert.match(css,/\.coach-time-grid\{display:grid;grid-template-columns:1fr 1fr 1fr/);
  assert.match(css,/\.coach-time-grid\{grid-template-columns:1fr 1fr\}/);
  assert.match(css,/\.coach-time-grid(?:,\.coach-quick-form \.form-grid)?\{grid-template-columns:1fr\}/);
});

test('public coaching enquiry asks for a broad preferred time window, not minute-by-minute entry',async()=>{
  const page=await readFile(new URL('../actividades/coaching-personnel.html',import.meta.url),'utf8');
  assert.match(page,/id="time_slot" name="time_slot"/);
  for(const option of ['morning','midday','afternoon','evening']) assert.ok(page.includes('value="'+option+'"'));
  assert.match(page,/Flexible \/ Flexible/);
  assert.match(page,/L’heure précise sera convenue ensuite/);
  assert.doesNotMatch(page,/<input[^>]+name="time_slot"[^>]*type="datetime-local"/);
});
