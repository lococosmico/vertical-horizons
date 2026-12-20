# Autonomous work log — 2026-12-20

## Current state

- Branch: feature/my-progress-beta-split.
- Local repository: C:\Users\guill\Documents\VH 2026 Agosto\vertical-horizons.
- Production database was inspected read-only; no production migrations or data mutations were applied.
- No public deployment was performed.

## Completed in the current working tree

- Integrated the separate Climbing Beta app from the existing beta feature branch into the current My Progress review branch.
- Removed the training module from Beta Climbing navigation and added routes between the two apps.
- Added a safe same-origin post-login redirect that preserves a valid Beta invitation token.
- Added language resources to My Progress and cross-navigation links.
- Added account-deletion cleanup for the Beta media bucket.
- Added separate Beta bundle build scripts and production/TEST project pinning.
- Added CI steps to build and verify both TEST bundles and both production bundles.
- Added local bundle verifiers.

## Verification

- Full Node test suite: 92 passed, 0 failed.
- TEST build completed for both apps.
- TEST bundle verification passed for both apps; no embedded service-role/secret-key pattern detected.
- Production build completed using the explicit production project configuration from the repository workflow.
- Production bundle verification passed for both apps.
- Production and TEST build artifacts are local only; they have not been deployed.
- An existing local .env.production.local points to TEST; production build scripts now reject this mismatch. Production builds must use explicit, verified production variables.

## Production Supabase read-only audit

- Map data currently includes 10 sites, 11 sectors, 21 routes, 38 source records and 10 community contributions.
- Beta community data also includes 2 areas, 4 community sectors and 9 community routes.
- Mapping tables and policies exist in production already; no schema changes were applied.
- Some parking/access details are explicitly marked as needing review. Preserve this distinction and do not treat all records as personally visited or community-confirmed.

## Next actions

1. Review repository diff and run npm test, npm run check:app, both TEST bundle verifiers and production bundle verification again after final edits.
2. Audit Beta Climbing navigation, translations, mobile behaviour, chat, push notifications, offline packs and source-attributed map data.
3. Review production RLS policies and Supabase migrations against the repository without modifying production.
4. Investigate relevant current climbing platforms and research literature; document useful ideas with source URLs and dates.
5. Use browser-based checks where access is available. If a service requires a fresh CAPTCHA/2FA/manual sign-in, ask only for that specific intervention.
6. Keep deployment and production migrations gated on explicit user approval.