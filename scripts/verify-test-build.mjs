import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const testUrl = 'https://rstclmqbwvyezlmyhqxb.supabase.co';
const productionRef = 'khrzxyvkxhqagwxqxnqp';
const testRef = 'rstclmqbwvyezlmyhqxb';
const bundles = [
  {
    name: 'My Progress',
    path: new URL('../my-progress/assets/app.test.js', import.meta.url),
    markers: [
      'Comprendre sa progression',
      'doigts-isometriques',
      'training_test_protocol_versions',
      'training_test_results',
      'training_self_assessments',
      'vh-mental-checkin-1.0',
      'vh-safety-self-assessment-1.0',
    ],
    assertEnvironmentConstant: true,
  },
  {
    name: 'Beta Climbing',
    path: new URL('../my-progress/climbing/assets/app.test.js', import.meta.url),
    markers: [
      'climb_map_sites',
      'climb_map_sectors',
      'climb_map_routes',
      'climb_meetups',
      'climb_conversations',
      'climb_notifications',
    ],
    // The community entry point does not consume the build-environment
    // constant. The pinned URL and project ref are the authoritative check.
    assertEnvironmentConstant: false,
  },
];

for (const item of bundles) {
  const bundle = await readFile(item.path, 'utf8');
  const file = await stat(item.path);
  assert.ok(bundle.includes(testUrl), item.name + ': TEST Supabase URL missing');
  assert.ok(bundle.includes(testRef), item.name + ': TEST project reference missing');
  assert.ok(!bundle.includes(productionRef), item.name + ': PRODUCTION project reference found in TEST bundle');
  for (const marker of item.markers) {
    assert.ok(bundle.includes(marker), item.name + ': expected marker missing: ' + marker);
  }
  if (item.assertEnvironmentConstant) {
    assert.match(bundle, /var\s+\w+="test"/, item.name + ': bundle must be compiled for TEST');
  }
  assert.doesNotMatch(bundle, /sb_secret_[A-Za-z0-9_-]{20,}/, item.name + ': secret-key pattern found');
  assert.doesNotMatch(bundle, /service_role/, item.name + ': service-role credential found');
  assert.ok(file.size > 100_000, item.name + ': bundle unexpectedly small');
  console.log('Verified TEST-only ' + item.name + ' bundle (' + file.size + ' bytes).');
}
