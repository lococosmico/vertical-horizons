import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const bundlePath = new URL('../my-progress/assets/app.test.js', import.meta.url);
const bundle = await readFile(bundlePath, 'utf8');
const file = await stat(bundlePath);
const required = [
  'https://rstclmqbwvyezlmyhqxb.supabase.co',
  'Comprendre sa progression',
  'doigts-isometriques',
  'training_test_protocol_versions',
  'training_test_results',
  'training_self_assessments',
  'vh-mental-checkin-1.0',
  'vh-safety-self-assessment-1.0',
];
for (const marker of required) assert.ok(bundle.includes(marker), `TEST bundle is missing marker: ${marker}`);
assert.match(bundle, /var\s+\w+="test"/, 'The bundle must be compiled with VH_ENV=test.');
assert.doesNotMatch(bundle, /sb_secret_[A-Za-z0-9_-]{20,}/, 'A Supabase secret key must never be embedded in the browser bundle.');
assert.doesNotMatch(bundle, /service_role/, 'A service-role credential must never be embedded in the browser bundle.');
assert.ok(file.size > 100_000, 'The TEST bundle is unexpectedly small; check the build output.');
console.log(`Verified TEST-only My Progress bundle (${file.size} bytes); no secret-key patterns detected.`);
