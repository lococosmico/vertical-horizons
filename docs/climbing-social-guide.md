# Climbing social, push, offline maps and public guide

## Chat and in-app notifications
- One-to-one chats are private to their two beta members.
- New messages create an in-app notification for the recipient.
- Realtime uses the `supabase_realtime` publication and RLS-filtered Postgres Changes.
- No public chat rooms, attachments, read receipts or moderation console are included yet.

## Web Push setup (one-time administrator action)
1. On a trusted computer with Node.js 18+, run `node scripts/generate-vapid.mjs`.
2. Copy `VAPID_PUBLIC_KEY` into Climbing Beta → Notificaciones → Clave pública VAPID.
3. In Supabase Dashboard → Project → Edge Functions → Secrets, add:
   - `VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` (mailto address)
4. The Edge Function `send-climbing-push` is deployed with JWT validation. It checks that a chat message belongs to the sender or that a meetup join was performed by the caller, then sends only to the intended recipient's registered devices. It removes expired subscriptions.
5. Each user must activate notifications on each device/browser and grant browser permission.

The private VAPID key must never be entered in the app, committed to Git, or shared in chat. Push delivery cannot work until the three secrets above are configured. In-app notifications work without them.

## Offline maps
The service worker caches only OpenStreetMap tiles that the user actually views while online. It honours `Cache-Control` / `ETag` / `Last-Modified`, uses a seven-day fallback where headers are unavailable, and can return a previously viewed tile if the device is offline. There is deliberately no bulk tile prefetch or region-download feature: `tile.openstreetmap.org` prohibits offline prefetch and bulk downloads. The app shell, last loaded climbing sessions/routes/GPS pins and imported guide text, plus the already-viewed map area, are available offline on that device. Chat messages, notification content and push subscriptions are not copied into the offline cache. Signing out clears the user's local climbing cache. Map areas never viewed online cannot be displayed offline.

For a future explicit "download region" feature, use a self-hosted or licensed tile provider that expressly permits offline packages; do not use the public OSM tile endpoint for that.

## Public climbing guide
- OpenBeta GraphQL API: `https://api.openbeta.io`.
- Imported route/area text data is marked CC0 and retains the source attribution.
- Photos and topo images are not copied.
- Imports are explicit, performed by a beta administrator, and stored locally so the guide can be consulted offline after a successful sync.
- Data can be incomplete or stale; always verify route access, closures, grades, local restrictions and current conditions before climbing.
