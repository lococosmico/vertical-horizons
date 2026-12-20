# Vertical Horizons Climbing Beta

A private invitation-only community for climbing outings, a collaborative crag and route guide, map contributions and finding compatible climbing partners. Training plans, tests and personal progression remain in My Progress.

## What is in this first beta

- Private-by-default climbing outings with date, area, discipline, conditions and notes.
- A separate My Progress space for training, assessment, goals and performance history, using the same account.
- Separate GPS pins for parking, access and crag sectors. Each exact point has its own explicit sharing switch.
- Route logbook per outing: route, grade, style, attempts, outcome and notes.
- Private photo/topo uploads, with per-image sharing control.
- A personal map with outing markers and Google Maps navigation links.
- Opt-in climber profiles with self-declared indoor/outdoor, lead/second and belaying experience.
- Invite-only meetups with approximate area, date/time, discipline, grade range, sun/shade, session focus and belay expectations.
- One-time, email-bound invitation tokens that expire after 14 days.
- Private direct messages and automatic group chats for meetups, with membership-based access and real-time updates.
- An in-app notification centre for messages and meetup joins.
- Optional Web Push infrastructure, with per-device subscriptions and server-side VAPID delivery.
- Search/import of public area and route data from OpenBeta. Climbing catalogue text data is CC0; photos are not copied.
- Device-local offline area packs: OpenBeta route data plus simplified OpenStreetMap paths, land use and water features.

## Access

The beta is a separate PWA mounted under `/my-progress/climbing/`. It reuses the existing My Progress authentication session; the two spaces have distinct navigation and purposes.

An existing My Progress account that is present in `public.coach_admins` is provisioned as a beta administrator when the migration runs. That administrator can invite friends from the beta home screen. The invite link is bound to the recipient email and may be redeemed only once. Invitees who do not yet have a My Progress account must register, confirm their email, and reopen the invite link.

## Database

The migration is additive. It creates new `climb_*` tables and a private `climbing-beta-media` Storage bucket. It does not alter existing My Progress training data.

All new tables have Row Level Security enabled. Anonymous access is revoked. Exact GPS points default to private, as do climber profiles and outing logs. A beta-visible outing does not make its exact locations or media visible unless those items are also explicitly shared.

## Maps and offline packs

Online maps use Leaflet and OpenStreetMap tiles with visible attribution. Offline packs are created only when a member explicitly selects an OpenBeta area. They store the OpenBeta route data and a small OpenStreetMap vector-feature extract (roads/paths, land use, water, mapped crags and peaks) in the browser's IndexedDB. They do not download or cache OSM raster tiles, and they do not include aerial imagery or a full topographic basemap. Packs are local to the device and are not synced to other devices.

OpenStreetMap data is © OpenStreetMap contributors and available under the ODbL. The public `tile.openstreetmap.org` tile service prohibits bulk downloading and offline tile use, so this implementation deliberately downloads OSM feature data from Overpass instead of prefetching raster tiles. OpenBeta climbing data (excluding photos) is CC0.

## Web Push setup

Web Push is optional. The code is deployed with VAPID support, but delivery stays inactive until the owner configures it:

1. Run `node scripts/generate-vapid.mjs` locally. Keep the private key out of Git.
2. Add all three values (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`) to Supabase Edge Function Secrets for the production project.
3. Add `VAPID_PUBLIC_KEY` as a GitHub Actions repository variable under Settings → Secrets and variables → Actions → Variables. The production build workflow reads this variable; run that workflow manually after changing it, or let the next production build compile it into the public bundle.
4. Members can then enable notifications in the Avisos screen. The browser also needs notification permission.

The public VAPID key is compiled into the browser bundle; the private key must remain a server-side secret. In-app notifications and chat do not depend on VAPID.

## Test suite

- `npm test`: JS source/security checks.
- `npx supabase test db`: local PostgreSQL/pgTAP RLS tests, including the new climbing beta cases.
- Production bundles are built by `scripts/build-climbing.mjs`; the script only accepts the explicitly selected TEST or PRODUCTION Supabase URL and public publishable key. No service-role secret is included in the frontend.

## Still deferred

Full raster/vector topographic basemaps offline, multi-device offline-pack sync, public-guide photo hosting, push alerts for every event type (current push events are new messages and meetup joins), moderation/reporting tools, verified certification badges, and native app store packaging are not included yet.
