import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const [html,css,sql,source,manifest,sw,auth,deletion]=await Promise.all([
 readFile(new URL('../my-progress/climbing/index.html',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../supabase/migrations/202612160001_climbing_community_beta.sql',import.meta.url),'utf8'),readFile(new URL('../src/climbing/main.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/manifest.webmanifest',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/sw.js',import.meta.url),'utf8'),readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/delete-account/index.ts',import.meta.url),'utf8')]);
test('Beta page is no-index, responsive and uses pinned Leaflet assets',()=>{assert.match(html,/noindex,nofollow/);assert.match(html,/assets\/app\.js/);assert.match(html,/leaflet@1\.9\.4/);assert.match(css,/\.bottom-nav/);});
test('Invites are one-time, email-bound and expire after 14 days',()=>{assert.match(sql,/token_hash bytea not null unique/);assert.match(sql,/redeem_climbing_beta_invite/);assert.match(sql,/email_normalized=target_email/);assert.match(sql,/expires_at>now\(\)/);assert.match(sql,/interval '14 days'/);});
test('Exact GPS is stored apart and private unless explicitly shared',()=>{assert.match(sql,/create table public\.climb_session_locations/);assert.match(sql,/share_with_beta boolean not null default false/);assert.match(sql,/owners and explicitly shared members read GPS points/);});
test('All new personal and community tables enable RLS and revoke anonymous grants',()=>{for(const t of ['climb_beta_members','climb_profiles','climb_sessions','climb_session_locations','climb_routes','climb_media','climb_meetups','climb_meetup_attendees']){assert.match(sql,new RegExp('alter table public\\.'+t+' enable row level security'));assert.match(sql,new RegExp('revoke all on public\\.'+t+' from public, ?anon'));}});
test('Safety competencies are self-declared, not certification',()=>{assert.match(source,/autodeclaradas/);assert.match(source,/no constituyen certificaciones/);assert.match(source,/profile_visible/);});
test('The shared map has direct Google Maps navigation and route details',()=>{assert.match(source,/google\.com\/maps\/dir/);assert.match(source,/Vías:/);});

test('PWA manifest and service worker cache only static shell, not private Supabase data',()=>{
 const parsed=JSON.parse(manifest);
 assert.equal(parsed.display,'standalone');
 assert.equal(parsed.start_url,'./index.html');
 assert.ok(sw.includes('auth|rest|storage|functions'));
 assert.ok(sw.includes('SHELL='));
});
test('Login only redirects back into the internal climbing beta route',()=>{
 assert.ok(auth.includes('const safeNext = requestedNext'));
 assert.ok(auth.includes('^climbing\\/index\\.html(?:\\?invite='));
 assert.ok(auth.includes('invite=[a-f0-9]{64}'));
});

test('Account deletion cleans private media from both My Progress and Climbing Beta buckets',()=>{
 assert.match(deletion,/const buckets=\['progress-photos','climbing-beta-media'\]/);
 assert.match(deletion,/walk\(bucket,userId\)/);
 assert.match(deletion,/admin\.storage\.from\(bucket\)\.remove/);
});
