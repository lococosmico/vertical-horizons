import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const projectUrl = 'https://khrzxyvkxhqagwxqxnqp.supabase.co';
const testUrl = 'https://vh-test-preview.invalid';
const testRef = 'vh-test-preview';
const bundles = [
  ['My Progress', new URL('../my-progress/assets/app.js', import.meta.url)],
  ['Beta Climbing', new URL('../my-progress/climbing/assets/app.js', import.meta.url)],
];
for (const [name, path] of bundles) {
  const bundle = await readFile(path, 'utf8');
  const file = await stat(path);
  assert.ok(bundle.includes(projectUrl), name + ': production Supabase URL missing');
  assert.ok(!bundle.includes(testRef), name + ': TEST project reference found in production bundle');
  assert.ok(!bundle.includes(testUrl), name + ': TEST mock endpoint found in production bundle');
  assert.ok(bundle.includes('sb_publishable_'), name + ': public publishable key missing');
  assert.doesNotMatch(bundle, /sb_secret_[A-Za-z0-9_-]{24,}/, name + ': secret API key value found');
  assert.doesNotMatch(bundle, /service_role/, name + ': service-role credential found');
  assert.ok(file.size > 100_000, name + ': production bundle unexpectedly small');
  console.log('Verified ' + name + ' production bundle (' + file.size + ' bytes).');
}
