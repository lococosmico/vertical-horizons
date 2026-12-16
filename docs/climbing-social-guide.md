# Climbing social, push, offline maps and public guide

## Chat and in-app notifications
- One-to-one chats are private to their two beta members.
- New messages create an in-app notification for the recipient.
- Realtime uses the `supabase_realtime` publication and RLS-filtered Postgres Changes.
- No public chat rooms, attachments, read receipts or moderation console are included yet.

## Web Push setup (one-time administrator action)
1. On a trusted computer with Node.js 18+, run `node scripts/generate-vapid-keys.mjs mailto:admin@your-domain.ch` (replace the address with the administrator's real contact address). The script prints a key pair; do not save the private key in the repository.
2. Copy `VAPID_PUBLIC_KEY` into Climbing Beta → Notificaciones → Clave pública VAPID.
3. In Supabase Dashboard → Project → Edge Functions → Secrets, add:
   - `VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` (mailto address)
4. The Edge Functions `send-climbing-push` and `climbing-map-tile` are deployed with JWT validation. It checks that a chat message belongs to the sender or that a meetup join was performed by the caller, then sends only to the intended recipient's registered devices. It removes expired subscriptions.
5. Each user must activate notifications on each device/browser and grant browser permission.

The private VAPID key must never be entered in the app, committed to Git, or shared in chat. Supabase makes newly saved Edge Function secrets available to deployed functions without a redeploy: https://supabase.com/docs/guides/functions/secrets. Push delivery cannot work until the three secrets above are configured. In-app notifications work without them.

## Offline maps
The map uses MapLibre GL JS with the OpenFreeMap Liberty vector style. A user can explicitly save the visible area for offline use. Each package is limited to 3,000 vector tiles or 50 MB, with at most four simultaneous requests. The Supabase Edge Function `climbing-map-tile` makes upstream requests with an app-identifying User-Agent; database RPCs enforce the tile count, byte cap and four-request concurrency limit as well as pack ownership. Larger areas must be split into separate downloads started by the user.

Map packages, their labels, centers and zoom ranges are stored in the browser Cache API on that device, not in cloud storage. The server stores only a private accounting row (owner, tile/byte counters and status), not the map center or area name. Deleting a package removes its local cache and accounting row. Clearing this site's browser storage removes local packages; signing out clears the user's private session cache but leaves public map packages on that device until they are deleted. The app shell, last loaded climbing sessions/routes/GPS pins and imported guide text are also cached locally. After a successful online membership check, a device-local grant allows read-only startup from this cache when the session cannot be refreshed offline; signing out clears the private session cache, grant, pack labels and saved centers; public vector tiles remain locally cached but are no longer linked to the account. Chat messages, notification content and push subscriptions are not copied into the offline cache.

The OpenFreeMap Terms of Service expressly allow user-initiated offline downloads subject to these limits: https://openfreemap.org/tos/. The person integrating the service for the organization must be at least 18 and authorized to bind it; end users may be any age. Attribution is shown for OpenFreeMap, OpenMapTiles and OpenStreetMap.

## Public climbing guide
- OpenBeta GraphQL API: `https://api.openbeta.io`.
- Imported route/area text data is marked CC0 and retains the source attribution.
- Photos and topo images are not copied.
- Imports are explicit, performed by a beta administrator, and stored locally so the guide can be consulted offline after a successful sync.
- Data can be incomplete or stale; always verify route access, closures, grades, local restrictions and current conditions before climbing.
