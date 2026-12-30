import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const [html,css,sql,v2,source,manifest,sw,auth,deletion,openbeta,push,build,community,mapping,guideMigration,guideTests,training,i18n,appHtml]=await Promise.all([
 readFile(new URL('../my-progress/climbing/index.html',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/styles.css',import.meta.url),'utf8'),
 readFile(new URL('../supabase/migrations/202612160001_climbing_community_beta.sql',import.meta.url),'utf8'),readFile(new URL('../supabase/migrations/202612160002_climbing_community_v2.sql',import.meta.url),'utf8'),readFile(new URL('../src/climbing/main.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/manifest.webmanifest',import.meta.url),'utf8'),readFile(new URL('../my-progress/climbing/sw.js',import.meta.url),'utf8'),readFile(new URL('../src/my-progress/main.js',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/delete-account/index.ts',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/openbeta-catalog/index.ts',import.meta.url),'utf8'),readFile(new URL('../supabase/functions/send-climbing-push/index.ts',import.meta.url),'utf8'),readFile(new URL('../scripts/build-climbing.mjs',import.meta.url),'utf8'),readFile(new URL('../src/climbing/guide-community.js',import.meta.url),'utf8'),readFile(new URL('../src/climbing/community-mapping.js',import.meta.url),'utf8'),readFile(new URL('../supabase/migrations/202612160003_climbing_community_guide.sql',import.meta.url),'utf8'),readFile(new URL('../supabase/tests/climbing_community_guide.test.sql',import.meta.url),'utf8'),readFile(new URL('../src/my-progress/training.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/assets/i18n.js',import.meta.url),'utf8'),readFile(new URL('../my-progress/app.html',import.meta.url),'utf8')]);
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
test('Login preserves only a same-origin Beta invitation after authentication',()=>{
 assert.ok(auth.includes('getPostLoginDestination'));
 assert.ok(auth.includes('location.replace(getPostLoginDestination(location.search, location.href))'));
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
 assert.match(openbeta,/children \{/);
 assert.doesNotMatch(openbeta,/mediaPagination/);
});
test('Web Push requires server-side VAPID secrets and verifies message sender',()=>{
 assert.match(push,/VAPID_PRIVATE_KEY/);
 assert.match(push,/message\.sender_id !== user\.id/);
 assert.match(push,/webpush\.sendNotification/);
 assert.match(push,/admin\.auth\.admin\.getUserById/);
 assert.match(push,/user_metadata\?\.preferred_language/);
 for(const language of ['fr','en','es'])assert.match(push,new RegExp('\\b'+language+': \\{ title:'));
 assert.doesNotMatch(push,/Tienes una nueva actividad|Nuevo mensaje de Vertical Horizons|Nueva persona en tu quedada/);
 assert.match(source,/supabase\.auth\.updateUser\(\{data:\{preferred_language:language\}\}\)/);
 assert.match(source,/window\.VH_I18N\?\.setLanguage\(savedLanguage\)/);
 assert.match(source,/Nouvelle inscription à votre sortie/);
 assert.match(i18n,/New outing participant/);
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


test('Training and progression stay in My Progress, outside the Beta community app',()=>{
 assert.doesNotMatch(source,/renderTraining|bindTraining|data-view="training"/);
 assert.match(training,/export async function renderTraining/);
 assert.match(training,/training-tests/);
 assert.match(training,/training-progress/);
 assert.match(appHtml,/data-view="training"/);
 assert.match(appHtml,/data-view="beta"/);
});
test('Climbing Beta defaults to French and provides a dedicated French-Spanish preference',()=>{
 assert.match(html,/<html lang="fr">/);
 assert.match(html,/\.\.\/assets\/i18n\.js/);
 assert.match(source,/id="climb-language-switch"/);
 assert.match(i18n,/vh\.climbing\.language\.v2/);
 assert.match(i18n,/data-lang="fr"/);
 assert.match(i18n,/data-lang="es"/);
 assert.match(i18n,/return 'fr'/);
});
test('Members can create areas, sectors, route details and a private or shared personal route logbook',()=>{
 for(const selector of ['data-new-community-area','data-add-community-sector','data-add-community-route','data-add-community-log','data-guide-openbeta-log'])assert.ok(community.includes(selector),selector+' action should exist');
 for(const field of ['bolts_count','anchor_type','route_condition','comment','latitude','longitude','visibility'])assert.ok(community.includes(field),field+' form/data field should exist');
 assert.match(community,/climb_community_route_logs/);
 assert.match(community,/function renderMap/);
 assert.ok(community.includes("navigator.geolocation.getCurrentPosition"));
 assert.match(community,/data-no-translate/);
 assert.match(source,/bindCommunityGuide\(root,user\?\.id\)/);
});
test('Community climbing guide tables are protected by beta-member RLS and explicit grants',()=>{
 for(const table of ['climb_community_areas','climb_community_sectors','climb_community_routes','climb_community_route_logs']){
  assert.match(guideMigration,new RegExp('alter table public\\.'+table+' enable row level security'));
 }
 assert.match(guideMigration,/revoke all on public\.climb_community_areas/);
 assert.match(guideMigration,/grant select,insert,update,delete on public\.climb_community_areas/);
 assert.match(guideMigration,/to authenticated;/);
 assert.match(guideMigration,/private_climbing_guide_descendants/);
 assert.doesNotMatch(guideMigration,/\b(drop table|truncate table|delete from)\b/i);
 assert.match(guideTests,/select plan\(19\)/);
 assert.match(guideTests,/anonymous users cannot read personal route logs/);
});
test('OpenBeta guide search explicitly performs partial-name matching and preserves manual fallback',()=>{
 assert.match(openbeta,/match: \$search, exactMatch: false/);
 assert.match(source,/climb_guide_areas/);
 assert.match(source,/Aucune fiche trouvée/);
 assert.match(source,/Créer cette zone manuellement/);
});

test('the refreshed climbing PWA shell caches the bilingual community app without training assets',()=>{
 assert.match(sw,/const CACHE='vh-climbing-shell-v\d+-[^']+'/);
 assert.match(sw,/key=>key!==CACHE/);
 assert.match(sw,/caches\.delete\(key\)/);
 assert.match(sw,/FRESH_ASSETS/);
 assert.doesNotMatch(sw,/training\.css/);
 assert.match(sw,/\.\.\/assets\/i18n\.js/);
 assert.match(sw,/\.\.\/assets\/i18n\.css/);
});

test('My Progress exposes the Climbing beta and guide independently of the catalogue API',()=>{
 assert.match(appHtml,/data-view="beta"/);
 assert.match(auth,/location\.href='climbing\/index\.html'/);
 assert.match(source,/data-new-community-area/);
 assert.match(source,/Créer cette zone manuellement/);
 assert.match(source,/async function loadCachedGuide/);
 assert.match(source,/climb_guide_routes/);
});
test('Community guide keeps manual creation usable if profile lookup or OpenBeta fails',()=>{
 assert.match(community,/profileQuery/);
 assert.match(community,/data-refresh-community-guide/);
 assert.match(community,/return false/);
 assert.match(community,/Fiche enregistrée, mais la liste ne s’est pas actualisée/);
});
test('OpenBeta transient gateway and rate-limit failures are retried once',()=>{
 assert.match(openbeta,/attempt < 2/);
 assert.match(openbeta,/response\.status >= 500/);
 assert.match(openbeta,/response\.status === 429/);
});

test('GPS capture supports map taps, current location, multiple markers and privacy by default',()=>{
 assert.match(source,/Puntos GPS de esta salida/);
 assert.match(source,/data-focus-point/);
 assert.match(source,/position\.coords\.accuracy/);
 assert.match(source,/punto\(s\) GPS/);
 assert.match(source,/share_with_beta:dialog\.querySelector\('#point-share'\)\.checked/);
 assert.match(community,/guide-gps-map/);
 assert.match(community,/data-clear-gps/);
 assert.match(community,/gpsMap\.on\('click'/);
});

test('Climbing Beta has a five-tab mobile navigation with an accessible secondary menu',()=>{
 assert.match(source,/const primaryViews=\['home','sessions','guide','meetups'\]/);
 assert.match(source,/mobile-more-menu/);
 assert.match(source,/data-more-toggle/);
 assert.match(source,/aria-expanded/);
 assert.match(css,/\.mobile-more-menu/);
 assert.match(css,/grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
});
test('Climbing dashboard focuses on outings, route notes and community entry points',()=>{
 for(const marker of ['recentSessions','recentRoutes','recentSends','activeProjects','recentNotes','data-view="guide"','data-view="mapping"'])assert.ok(source.includes(marker),marker+' should be available from the dashboard');
 assert.doesNotMatch(source,/data-view="training"/);
 assert.match(css,/\.home-week-stats/);
 assert.match(css,/\.home-notes/);
});
test('Mobile navigation changes invalidate the cached shell',()=>{
 assert.match(sw,/const CACHE='vh-climbing-shell-v\d+-[^']+'/);
 assert.match(sw,/key=>key!==CACHE/);
 assert.match(sw,/caches\.delete\(key\)/);
});

test('Community mapping defines local discipline labels before rendering route cards',()=>{
 assert.match(mapping,/const disciplineLabels\s*=\s*\{\s*sport:'Sportive',\s*trad:'Trad',\s*boulder:'Bloc',\s*multipitch:'Grande voie',\s*other:'Autre'\s*\}/);
 assert.match(mapping,/disciplineLabels\[route\.discipline\]/);
});
