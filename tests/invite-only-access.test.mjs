import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const [migration, app, landing, register, login, requestFunction, redirects, capability, coach, config] = await Promise.all([
  read('supabase/migrations/20261222030000_invite_only_app_access.sql'),
  read('src/my-progress/main.js'),
  read('my-progress/index.html'),
  read('my-progress/register.html'),
  read('my-progress/login.html'),
  read('supabase/functions/request-app-access/index.ts'),
  read('src/my-progress/auth-redirects.js'),
  read('src/my-progress/capability-map.js'),
  read('src/my-progress/training-coach.js'),
  read('supabase/config.toml')
]);

test('My Progress and Beta Climbing share one invitation membership gate', () => {
  assert.match(app, /supabase\.rpc\('is_climbing_beta_member'\)/);
  assert.match(app, /redeem_climbing_beta_invite/);
  assert.match(migration, /create or replace function public\.handle_new_user\(\)/);
  assert.match(migration, /app_invite_token/);
  assert.match(migration, /session_user='postgres' and current_setting\('request\.jwt\.claim\.role',true\) is null/);
  assert.match(migration, /email_normalized=lower\(trim\(new\.email\)\)/);
  assert.match(migration, /accepted_at is null/);
  assert.match(migration, /expires_at>now\(\)/);
  assert.match(migration, /insert into public\.climb_beta_members/);
  assert.match(migration, /raw_user_meta_data=coalesce\(raw_user_meta_data,'\{\}'::jsonb\)-'app_invite_token'/);
  assert.match(app, /app_invite_token: inviteToken/);
  assert.match(app, /register\.hidden = true/);
  assert.match(register, /id="invite-required"/);
  assert.match(login, /index\.html#request-access-dialog/);
  assert.match(redirects, /app\.html/);
});

test('the invitation boundary is enforced by restrictive RLS and private storage policies', () => {
  assert.match(migration, /create policy %I on public\.%I as restrictive for all to authenticated/);
  for (const table of ['activities','ascents','goals','profiles','training_test_results','training_self_assessments','climb_sessions','climb_notifications','app_access_requests']) {
    assert.ok(migration.includes("'"+table+"'"), 'Missing membership RLS for '+table);
  }
  assert.match(migration, /on storage\.objects as restrictive/);
  assert.match(migration, /bucket_id not in \('progress-photos','climbing-beta-media'\)/);
  assert.ok(!migration.includes("'legal_acceptances'"), 'Users must be able to accept current terms before redeeming an invitation.');
  assert.ok(!migration.includes("'legal_documents'"), 'Users must be able to read current terms before redeeming an invitation.');
});

test('public access requests are validated, rate limited, stored privately and emailed to contact', () => {
  assert.match(migration, /create table public\.app_access_requests/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /app admins read access requests/);
  assert.match(requestFunction, /RESEND_API_KEY/);
  assert.match(requestFunction, /VH_EMAIL_FROM/);
  assert.match(requestFunction, /origin!=='https:\/\/verticalhorizons\.ch'/);
  assert.match(requestFunction, /to:\['contact@verticalhorizons\.ch'\]/);
  assert.match(requestFunction, /emailStatus:'not_configured'/);
  assert.match(requestFunction, /emailStatus:'provider_rejected'/);
  assert.match(requestFunction, /rate limit|recentIp|recentEmail/i);
  assert.match(requestFunction, /app_access_requests/);
  assert.match(config, /\[functions\.request-app-access\][\s\S]*?verify_jwt = false/);
});

test('the request dialog offers clear purpose choices and does not create an account', () => {
  assert.match(landing, /id="request-access-dialog"/);
  assert.match(landing, /data-open-invite-request/);
  for (const purpose of ['personal_tracking','training','coaching','community','guide','other']) assert.match(landing, new RegExp('value="'+purpose+'"'));
  assert.match(landing, /La demande ne crée pas de compte/);
  assert.match(landing, /Plusieurs réponses possibles/);
  assert.match(landing, /type=\"checkbox\" name=\"purpose\"/);
  assert.match(app, /fd\.getAll\('purpose'\)/);
  assert.match(requestFunction, /uniquePurposes\.join\(','\)/);
  assert.match(app, /request-app-access/);
});

test('new climbing logbook entries are private by default in UI and database', () => {
  assert.match(migration, /alter table public\.ascents alter column visibility set default 'private'/);
  assert.match(app, /option value="private" selected/);
  assert.match(app, /data\.visibility=data\.visibility\|\|'private'/);
  assert.match(app, /Les nouvelles ascensions restent privées par défaut/);
});

test('P1 finger strength reads the explicit half-crimp 20 mm protocol', () => {
  assert.match(capability, /code:'P1'[\s\S]*?testId:'half-crimp-20mm'/);
  assert.match(app, /\['doigts-isometriques','half-crimp-20mm'\]/);
  assert.match(coach, /Nombre d’essais sur le projet/);
  assert.doesNotMatch(coach, /Intentos sobre el proyecto/);
});


test('invitation request purposes support multiple validated selections in the database and admin list', async () => {
  const purposeMigration = await read('supabase/migrations/20261222040000_multi_purpose_access_requests.sql');
  assert.match(purposeMigration, /personal_tracking\|training\|coaching\|community\|guide\|other/);
  assert.match(app, /purposeText=String\(item\.purpose\|\|''\)\.split\(','\)/);
});
