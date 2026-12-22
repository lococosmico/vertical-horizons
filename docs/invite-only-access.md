# My Progress + Beta Climbing: invite-only access

Both products use the same `public.climb_beta_members` membership. A member can use My Progress and Beta Climbing; a login alone does not grant access.

## Flow

1. A visitor selects **Demander une invitation** on the My Progress landing page.
2. The request form collects name, email, intended use and optional details. It does not create an account.
3. The request is stored in `public.app_access_requests`. Only a Beta administrator can read or review these rows.
4. The administrator opens **Demandes d’invitation** in My Progress, creates a one-time invitation for the requested email and shares the generated link.
5. The invitee creates an account using that link, or signs into an existing account. The invitation is email-bound, single-use and expires after 14 days.
6. A database trigger rejects new Auth users unless a matching, unexpired invitation token is presented. A successful signup consumes the token and adds the account to `climb_beta_members`.
7. Existing accounts without membership can sign in but cannot access either app until they redeem an invitation.

Trusted direct SQL provisioning (for example, isolated database fixtures or administrator-managed account creation) can create an Auth identity without a membership. That path never grants app access; only a valid invitation or an explicit administrator membership grant does. Public Auth API sign-ups remain invitation-gated.

## Request notification email

The Edge Function `request-app-access` stores requests even if email delivery is not configured. To send the notification automatically to `contact@verticalhorizons.ch`, configure these Supabase Edge Function secrets:

- `RESEND_API_KEY`: a Resend API key with permission to send mail.
- `VH_EMAIL_FROM`: a sender address on a domain verified in Resend, for example `Vertical Horizons <contact@verticalhorizons.ch>`.
- `ACCESS_REQUEST_RATE_SALT`: a long random value used to hash requester IP addresses for rate limiting.

Set them in the Supabase Dashboard under **Project Settings → Edge Functions → Secrets**, or with the Supabase CLI `supabase secrets set`. Never commit these values or paste them into chat.

Until `RESEND_API_KEY` and `VH_EMAIL_FROM` are configured, the form clearly reports that the request was stored but automatic email notification is unavailable. The administrator can still review stored requests in the app.

## Deployment order

1. Apply migration `20261222030000_invite_only_app_access.sql`.
2. Deploy the `request-app-access` Edge Function with JWT verification disabled as declared in `supabase/config.toml`; it performs its own validation, CORS and rate limiting.
3. Configure the three secrets above and submit a test request.
4. Verify that the request appears in the admin screen and that an email reaches `contact@verticalhorizons.ch`.
5. Test a fresh account using an invitation link and confirm that both My Progress and Beta Climbing open; test an existing account without membership and confirm that both remain blocked.

## Privacy and access

- Request submissions are not readable by anonymous users or ordinary members.
- Restrictive RLS policies require active app membership for personal My Progress tables, Beta Climbing tables and both private photo buckets; hiding the UI is not the only access control.
- Legal documents and a user's own legal acceptance events remain available before membership so an existing invited account can accept updated terms before redeeming its invitation.
- The request endpoint limits repeated submissions by email and hashed IP.
- Invitation tokens are stored as SHA-256 hashes, bound to a normalized email, single-use and time-limited.
- The signup trigger removes the raw token from user metadata after successful consumption.
- New climbing ascents default to private. Sharing requires an explicit choice.
