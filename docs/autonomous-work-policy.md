# Autonomous work policy — Vertical Horizons

## Product objective

Maintain two clearly separated but account-linked spaces:

1. **My Progress** — climbing assessment, training, goals, sessions, coaching, privacy controls and personal progression.
2. **Beta Climbing** — community guidebook, crag/sector/route information, reviews and source provenance, collaborative mapping, outings, meetups, messaging and notifications.

French is the first-visit language. Spanish and English must remain available with curated, idiomatic translations. User-authored content must never be silently translated or rewritten.

## Default autonomy

Proceed without asking for routine approval when the action is reversible, scoped to the feature branch, and clearly supports the product objective. This includes:
- Inspecting the repository, connected climbing resources and public research.
- Comparing training and climbing platforms and extracting useful, attributable product ideas.
- Editing application code, tests, documentation and local build scripts.
- Running unit, integration, security and browser tests.
- Building isolated TEST bundles and validating build outputs.
- Refactoring navigation, accessibility, mobile layouts and translations.
- Recording conservative decisions and unresolved questions.

Prefer the smallest safe change that preserves existing behaviour and stored user data. Reuse existing authentication, data models and components where appropriate. Avoid duplicate records, duplicated features and unnecessary dependencies.

## Stop and ask only for genuine blockers

Ask before:
- Applying migrations or writing/deleting records in production Supabase.
- Publishing or deploying changes to the public production website.
- Irreversibly deleting user data or changing account access/permissions.
- Spending money, enabling paid services or consuming a material paid quota.
- Revealing credentials, changing secrets, or weakening security/privacy controls.
- Making a consequential decision that cannot be resolved from reliable evidence and the existing product objective.
- Completing a CAPTCHA, 2FA step, or login action that requires the user's direct participation.

Never request passwords in chat. Do not infer climbing safety, access restrictions, route details or qualifications. Mark uncertain data as unverified and attach sources and dates.

## Engineering and data-safety defaults

- Work on feature/my-progress-beta-split unless the user explicitly selects another branch.
- Keep My Progress and Beta Climbing in separate navigation and app bundles while reusing the existing authenticated account.
- Do not mix TEST and PRODUCTION Supabase projects. Production build scripts must reject the TEST project reference.
- Run relevant tests after changes; run the full suite and build verifiers before declaring an integration complete.
- Keep TEST artifacts out of commits and production assets.
- Protect personal data with RLS, least privilege and private-by-default settings.
- Do not publish sample content as personal climbing experience. Attribute imported/researched content and distinguish it from community-confirmed information.
- Preserve user-authored notes, comments and route names from automatic translation.
- Do not deploy, run production migrations or make destructive production changes without explicit approval.

## How to manage interruptions

A response or tool session may stop because of platform execution or usage limits. Do not assume that work continues in the background. Save changes to disk as they are made, keep the feature branch cleanly scoped, and update docs/autonomous-work-log.md at meaningful checkpoints.

Each checkpoint should record:
- Current branch and working-tree status.
- Files and features changed.
- Tests/builds run and their actual results.
- Outstanding blockers and risks.
- The single most useful next action.

When resuming, inspect the actual repository and current branch first. Trust repository state and test outputs over conversational assumptions. Do not ask the user to repeat information already documented here.