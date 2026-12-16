import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const [html,css,sql,v2,source,manifest,sw,auth,deletion,openbeta,push,build]=await Promise.all([
 readFile(new URL('../my-progress/climbing/index.html',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../supabase/migrations/202612160001_climbing_community_beta.sql',import.meta.url),'utf8'),readFile(new URL('../supabase/migrations/202612160002_climbing_community_v2.sql',import.meta.url),'utf8'),readFile(new URL('../src/climbing/main.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/manifest.webmanifest',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/sw.js',import.meta.url),'utf8'),readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/delete-account/index.ts',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/openbeta-catalog/index.ts',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/send-climbing-push/index.ts',import.meta.url),'utf8'),readFile(new URL('../scripts/build-climbing.mjs',import.meta.url),'utf8')]);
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

test('Community v2 creates private chat, notifications, push subscriptions and a public guide cache with RLS',()=>{
 for(const t of ['climb_conversations','climb_conversation_members','climb_messages','climb_notifications','climb_push_subscriptions','climb_guide_areas','climb_guide_routes','climb_guide_bookmarks','climb_offline_packs']){
  assert.match(v2,new RegExp('alter table public\.'+t+' enable row level security'));
 }
 assert.match(v2,/is_climb_conversation_member/);
 assert.match(v2,/create_climbing_dm/);
 assert.match(v2,/climb_meetup_create_conversation/);
 assert.match(v2,/climb_message_notify/);
});
test('Chat UI uses membership-scoped realtime and notifications',()=>{
 assert.match(source,/function messagesView/);
 assert.match(source,/function openChat/);
 assert.match(source,/postgres_changes/);
 assert.match(source,/function notificationsView/);
});
test('OpenBeta importer authenticates beta members and imports CC0 catalogue data without photos',()=>{
 assert.match(openbeta,/is_climbing_beta_member/);
 assert.match(openbeta,/api\.openbeta\.io/);
 assert.match(openbeta,/climb_guide_areas/);
 assert.match(openbeta,/climb_guide_routes/);
 assert.match(openbeta,/children \\{/);
 assert.doesNotMatch(openbeta,/mediaPagination/);
});
test('Web Push requires server-side VAPID secrets and verifies message sender',()=>{
 assert.match(push,/VAPID_PRIVATE_KEY/);
 assert.match(push,/message\.sender_id !== user\.id/);
 assert.match(push,/webpush\.sendNotification/);
 assert.match(push,/meetupId/);
 assert.match(source,/body:\{meetupId:id\}/);
 assert.match(source,/function enablePush/);
 assert.match(sw,/addEventListener\('push'/);
 assert.match(sw,/notificationclick/);
 assert.match(build,/VAPID_PUBLIC_KEY/);
});
test('Offline packs use local IndexedDB and OpenStreetMap feature data, not bulk tile downloads',()=>{
 assert.match(source,/function openOfflineDb/);
 assert.match(source,/function saveOfflineArea/);
 assert.match(source,/api\.openstreetmap\.org|overpass-api\.de/);
 assert.match(source,/FeatureCollection/);
 assert.doesNotMatch(source,/tile\.openstreetmap\.org.*offline/i);
});
