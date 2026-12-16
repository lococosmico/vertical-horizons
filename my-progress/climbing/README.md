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

## Access

The beta is mounted under `/my-progress/climbing/` and reuses the existing My Progress authentication session.

An existing My Progress account that is present in `public.coach_admins` is provisioned as a beta administrator when the migration runs. That administrator can invite friends from the beta home screen. The invite link is bound to the recipient email and may be redeemed only once. Invitees who do not yet have a My Progress account must register, confirm their email, and reopen the invite link.

## Database

The migration is additive. It creates new `climb_*` tables and a private `climbing-beta-media` Storage bucket. It does not alter existing My Progress training data.

All new tables have Row Level Security enabled. Anonymous access is revoked. Exact GPS points default to private, as do climber profiles and outing logs. A beta-visible outing does not make its exact locations or media visible unless those items are also explicitly shared.

## Maps

The first beta uses Leaflet with OpenStreetMap's standard tile endpoint and attribution. It is intended for a small, low-volume closed beta only. Do not prefetch tiles or assume offline map support. Before public/commercial scale, select a tile provider with suitable terms, capacity and budget.

## Test suite

- `npm test`: JS source/security checks.
- `npx supabase test db`: local PostgreSQL/pgTAP RLS tests, including the new climbing beta cases.
- Production bundles are built by `scripts/build-climbing.mjs`; the script only accepts the explicitly selected TEST or PRODUCTION Supabase URL and public publishable key. No service-role secret is included in the frontend.

## Not yet included

Messaging/chat, notifications, offline route maps, public guidebook/catalog imports, verified certification badges, and native app store packaging are intentionally deferred.
