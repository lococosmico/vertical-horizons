# Vertical Horizons Climbing Beta

A private invitation-only beta for connecting outdoor climbing, personal training and finding a compatible climbing partner.

## What is in this first beta

- Private-by-default climbing outings with date, area, discipline, conditions and notes.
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

The beta is mounted under `/my-progress/climbing/` and reuses the existing My Progress authentication session.

An existing My Progress account that is present in `public.coach_admins` is provisioned as a beta administrator when the migration runs. That administrator can invite friends from the beta home screen. The invite link is bound to the recipient email and may be redeemed only once. Invitees who do not yet have a My Progress account must register, confirm their email, and reopen the invite link.

## Database

The migration is additive. It creates new `climb_*` tables and a private `climbing-beta-media` Storage bucket. It does not alter existing My Progress training data.

All new tables have Row Level Security enabled. Anonymous access is revoked. Exact GPS points default to private, as do climber profiles and outing logs. A beta-visible outing does not make its exact locations or media visible unless those items are also explicitly shared.

## Maps

The first beta uses Leaflet with OpenStreetMap's standard tile endpoint and attribution. It is intended for a small, low-volume closed beta only. Do not prefetch tiles or assume offline map support. Before public/commercial scale, select a tile provider with suitable terms, capacity and budget.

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

## Not yet included

Messaging/chat, notifications, offline route maps, public guidebook/catalog imports, verified certification badges, and native app store packaging are intentionally deferred.
