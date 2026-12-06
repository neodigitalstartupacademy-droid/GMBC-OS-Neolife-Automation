# Firestore security hardening plan

Status: audit completed; implementation intentionally staged to avoid breaking public SmartLinks.

## Confirmed findings

1. `users/{uid}` is readable by any authenticated user (`allow get: if isSignedIn()`). The same document contains public distributor profile fields and the sensitive `googleAccessToken`.
2. `ChatPage` resolves a public referral code by querying `users`. Restricting this collection without a public replacement will break referral SmartLinks.
3. `LoginPage` writes the Google Sheets OAuth access token into `users/{uid}`; `DashboardPage` reads it from that document and sends it directly to Google Sheets.
4. Public Chat currently creates lead documents without authentication and subsequently updates the same lead's intent/status. The current rules allow anonymous lead creation and do not provide a secure public-submission boundary.
5. No Firebase Functions or Vercel API route exists in the repository tree currently. The project is a Vite client app; adding a trusted lead-ingestion service requires an explicit backend/deployment choice.

## Required target architecture

- `publicProfiles/{uid}`: minimum allowlisted fields required by public SmartLinks (referralCode, displayName, photoURL, whatsapp, neoLifeShopUrl, and only the subscription fields needed to determine public availability). Public reads must expose no OAuth credentials, email, internal role/admin data, or private account metadata.
- `privateIntegrations/{uid}`: owner-only access to Google integration credentials; deny list access. Prefer server-side token handling and avoid exposing long-lived credentials to browser code.
- Keep `users/{uid}` private to its owner and trusted admin operations. Do not use it for public referral lookup.
- Route public lead submissions through a trusted backend endpoint with schema validation, referral-code resolution, abuse controls/rate limiting, and server-side assignment of distributor ID. The public client must not be able to choose arbitrary distributor IDs or modify lead status/notes after submission.
- Distributor dashboard reads and lead status/notes updates remain owner-scoped; admin access remains explicit.

## Migration sequence (do not reorder)

1. Choose and configure a trusted backend runtime for lead intake and Google Sheets integration (Firebase Functions or an existing server platform). Confirm deployment ownership, secrets handling, and cost limits first.
2. Add public profile publication/synchronization and migrate Chat SmartLink lookup to `publicProfiles`; preserve current referral URL format.
3. Move Google token handling out of `users`; update login and dashboard flows. Verify Google Sheets sync end-to-end without exposing tokens in public documents.
4. Migrate public lead creation/update to the backend contract. Keep the dashboard's owner-scoped lead query and owner-only status/notes updates.
5. Add Firestore Emulator tests covering: public profile allowlist, no public/private token reads, cross-user profile denial, anonymous lead submission constraints, arbitrary distributor assignment denial, owner-only lead updates, and admin access.
6. Tighten Firestore rules only after all client paths have migrated and tests pass. Run typecheck/build and Emulator CI.
7. Open a PR for review. Merge only after required checks pass. Deploy rules/backend separately with a verified rollback plan.

## Safety constraints

- Do not deploy Firestore rules during the migration.
- Do not change Coach José production or its separate repository.
- Do not claim the security issue is fixed until the new architecture, rules, and tests are deployed and verified.
- Preserve existing SmartLink URLs and Google Sheets workflow.
