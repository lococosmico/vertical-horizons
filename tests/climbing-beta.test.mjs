import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const [html,css,sql,source,manifest,sw,auth,deletion,socialSql,push,vapid,guideDocs,mapTileFn]=await Promise.all([
 readFile(new URL('../my-progress/climbing/index.html',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../supabase/migrations/202612160001_climbing_community_beta.sql',import.meta.url),'utf8'),readFile(new URL('../src/climbing/main.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/manifest.webmanifest',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/sw.js',import.meta.url),'utf8'),readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/delete-account/index.ts',import.meta.url),'utf8'),readFile(new URL('../supabase/migrations/202612160002_climbing_social_guide.sql',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/send-climbing-push/index.ts',import.meta.url),'utf8'),readFile(new URL('../scripts/generate-vapid.mjs',import.meta.url),'utf8'),readFile(new URL('../docs/climbing-social-guide.md',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/climbing-map-tile/index.ts',import.meta.url),'utf8')]);
test('Beta page is no-index, responsive and uses pinned Leaflet assets',()=>{assert.match(html,/noindex,nofollow/);assert.match(html,/assets\/app\.js/);assert.match(html,/leaflet@1\.9\.4/);assert.match(html,/maplibre-gl@6\.22\.0/);assert.match(html,/maplibre-gl-leaflet@0\.1\.4/);assert.match(css,/\.bottom-nav/);});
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


test('Private one-to-one chat and notifications are RLS protected',()=>{
 for(const table of ['climb_chat_threads','climb_chat_messages','climb_notifications','climb_push_subscriptions']){
  assert.ok(socialSql.includes('alter table public.'+table+' enable row level security'),table+' has RLS enabled');
 }
 assert.match(socialSql,/open_climbing_chat/);assert.match(socialSql,/profile_visible\)/);
 assert.match(socialSql,/participants read chat messages/);
 assert.match(socialSql,/sender_id=\(select auth\.uid\(\)\)/);
 assert.match(socialSql,/on_climb_chat_message/);
 assert.match(socialSql,/members read own notifications/);
 assert.match(socialSql,/grant select,update\(read_at\) on public\.climb_notifications/);
});
test('Chat realtime publication and private guide catalogue are installed',()=>{
 assert.match(socialSql,/alter publication supabase_realtime add table public\.climb_chat_messages/);
 assert.match(socialSql,/create table public\.climb_guide_areas/);
 assert.match(socialSql,/create table public\.climb_guide_routes/);
 assert.match(socialSql,/source_license text not null default 'CC0'/);
 assert.match(source,/https:\/\/api\.openbeta\.io/);
 assert.match(source,/SearchAreas/);
 assert.match(source,/source_license:'CC0'/);
});
test('Web Push validates the sender and never exposes VAPID private keys',()=>{
 assert.match(push,/auth\.getUser\(token\)/);
 assert.match(push,/message\.sender_id!==user\.id/);
 assert.match(push,/VAPID_PRIVATE_KEY/);assert.match(push,/senderMember/);assert.match(push,/push_sent_at/);
 assert.match(push,/sendNotification/);assert.match(mapTileFn,/reserve_climbing_offline_map_tile/);
 assert.match(source,/pushManager\.subscribe/);
 assert.match(source,/send-climbing-push/);assert.doesNotMatch(source,/VAPID_PRIVATE_KEY\\s*=/);
 assert.match(vapid,/generateKeyPairSync\('ec'/);
 assert.match(guideDocs,/VAPID_PRIVATE_KEY/);
});
test('OpenFreeMap offline downloads enforce provider limits and cache vector tiles by pack',()=>{
 assert.match(sw,/tiles\.openfreemap\.org/);
 assert.match(sw,/vh-ofm-pack-/);
 assert.match(sw,/ofmResponse\(request\)/);
 assert.match(source,/create_climbing_offline_map_pack/);assert.match(source,/offline-pack-meta\.json/);assert.match(source,/vh-climbing-offline-pack-meta-/);assert.doesNotMatch(socialSql,/center_latitude|center_longitude/);assert.match(source,/renderOfflineFromCache/);assert.match(source,/vh-climbing-offline-grant-/);assert.match(source,/Sin conexión: modo de solo lectura/);
 assert.match(source,/length>3000/);
 assert.match(source,/length:4/);
 assert.match(source,/climbing-map-tile/);
 assert.match(mapTileFn,/User-Agent/);
 assert.match(mapTileFn,/reserve_climbing_offline_map_tile/);
 assert.match(guideDocs,/3,000 vector tiles or 50 MB/);
 assert.match(guideDocs,/four simultaneous requests/);assert.match(guideDocs,/integrating the service for the organization must be at least 18/);
 assert.doesNotMatch(sw,/tile\.openstreetmap\.org/);assert.match(sw,/cached only inside a user-initiated offline pack/);assert.match(sw,/targetUrl\.origin!==self\.location\.origin/);assert.match(socialSql,/downloaded_bytes\+p_byte_count<=52428800/);assert.match(socialSql,/sum\(active\.reserved_tiles\)/);assert.match(socialSql,/active\.status='downloading'\)\s*<4/);
});
test('OpenBeta import uses public CC0 text data and excludes copyrighted photos',()=>{
 assert.match(guideDocs,/CC0/);
 assert.match(guideDocs,/Photos and topo images are not copied|Photos and topo images/);
 assert.match(source,/content\?\.description/);
 assert.match(source,/metadata\?\.parent_lnglat/);
 assert.doesNotMatch(source,/image_url|photo_url|media_url/);
});
