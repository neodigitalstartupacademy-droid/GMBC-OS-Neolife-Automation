# Firestore security hardening plan

Status: audit completed; implementation intentionally staged to avoid breaking public SmartLinks. No production rules or application flows have been changed by this plan.

## Confirmed findings

1. `users/{uid}` is readable by any authenticated user (`allow get: if isSignedIn()`). The same document contains public distributor profile fields and the sensitive `googleAccessToken`.
2. `ChatPage` resolves a public referral code by querying `users`. Restricting this collection without a public replacement will break referral SmartLinks.
3. `CatalogPage` independently resolves the referral code from `users`; this path must migrate alongside ChatPage.
4. `ProfilePage` reads and updates the owner's `users/{uid}` document. This should remain a private owner-scoped operation.
5. `LoginPage` writes the Google Sheets OAuth access token into `users/{uid}`; `DashboardPage` reads it from that document and sends it directly to Google Sheets.
6. `DashboardPage` queries leads by distributor ID for non-admin users and updates lead status/notes. Preserve this owner-scoped workflow.
7. `AdminPage` lists all users and leads, changes subscription status and ambassador status, and updates lead status/notes. These are privileged operations and must remain admin-only after migration.
8. Public Chat currently creates lead documents without authentication and subsequently updates the same lead's intent/status. The current rules allow anonymous lead creation and do not provide a secure public-submission boundary.
9. No Firebase Functions or Vercel API route exists in the repository tree currently. The project is a Vite client app; adding a trusted lead-ingestion service requires an explicit backend/deployment choice.

## File-by-file migration map

| File | Current dependency | Required destination |
|---|---|---|
| `src/pages/ChatPage.tsx` | Referral lookup in `users`; anonymous lead create/update | Read allowlisted `publicProfiles`; submit lead events through trusted intake |
| `src/pages/CatalogPage.tsx` | Referral lookup in `users` | Read the same allowlisted `publicProfiles` |
| `src/pages/ProfilePage.tsx` | Owner reads/updates `users/{uid}` | Keep private owner-scoped profile; publish only approved fields to `publicProfiles/{uid}` |
| `src/pages/LoginPage.tsx` | Stores Google OAuth access token in `users/{uid}` | Stop writing tokens to user profile; use approved private integration flow |
| `src/pages/DashboardPage.tsx` | Reads Google token; owner-scoped leads; status/notes updates | Keep owner-scoped leads; move Sheets authorization/sync behind a trusted integration boundary |
| `src/pages/AdminPage.tsx` | Admin-wide user/lead lists; subscription and lead management | Preserve admin-only access; ensure subscription changes publish only the minimum public availability fields |
| `firestore.rules` | Broad user get; anonymous lead create; permissive update surface | Tighten only after all callers have migrated and emulator tests prove compatibility |

## Required target architecture

- `publicProfiles/{uid}`: minimum allowlisted fields required by public SmartLinks (referralCode, displayName, photoURL, whatsapp, neoLifeShopUrl, and only the subscription fields needed to determine public availability). Public reads must expose no OAuth credentials, email, internal role/admin data, or private account metadata.
- `privateIntegrations/{uid}`: owner-only access to Google integration credentials; deny list access. Prefer server-side token handling and avoid exposing long-lived credentials to browser code.
- Keep `users/{uid}` private to its owner and trusted admin operations. Do not use it for public referral lookup.
- Route public lead submissions through a trusted backend endpoint with schema validation, referral-code resolution, abuse controls/rate limiting, and server-side assignment of distributor ID. The public client must not be able to choose arbitrary distributor IDs or modify lead status/notes after submission.
- Distributor dashboard reads and lead status/notes updates remain owner-scoped; admin access remains explicit.
- Treat subscription status as private source-of-truth data; publish only a minimal active/inactive availability flag when the SmartLink needs it.

## Migration sequence (do not reorder)

1. Select a trusted backend runtime for lead intake and Google Sheets integration. First inspect existing account/runtime options and estimate costs; do not enable billing, create paid resources, or deploy anything without explicit approval.
2. Add public profile publication/synchronization and migrate both ChatPage and CatalogPage lookups to `publicProfiles`; preserve current referral URL format and test active/inactive distributor behavior.
3. Move Google token handling out of `users`; update login and dashboard flows. Verify Google Sheets sync end-to-end without exposing tokens in public documents.
4. Migrate public lead creation/update to the backend contract. Keep the dashboard's owner-scoped lead query and owner-only status/notes updates; preserve AdminPage's explicitly privileged operations.
5. Add Firestore Emulator tests covering: public profile allowlist, no public/private token reads, cross-user profile denial, anonymous lead submission constraints, arbitrary distributor assignment denial, owner-only lead updates, and admin access.
6. Tighten Firestore rules only after all client paths have migrated and tests pass. Run targeted typecheck and Emulator CI. Avoid Vercel builds for documentation-only changes or routine audits; build only when application changes require it.
7. Open a PR for review. Merge only after required checks pass. Deploy rules/backend separately with a verified rollback plan.

## Safety constraints

- Do not deploy Firestore rules during the migration.
- Do not enable paid backend services or incur new billing without explicit approval.
- Do not launch routine Vercel builds for audit or documentation work.
- Do not change Coach José production or its separate repository.
- Do not claim the security issue is fixed until the new architecture, rules, and tests are deployed and verified.
- Preserve existing SmartLink URLs and Google Sheets workflow.

## Additional integration findings (verified during follow-up audit)

10. `LoginPage.tsx` requests the Google Sheets scope and stores the Firebase Google credential's access token directly in `users/{uid}`. The flow does not establish a server-side refresh-token lifecycle. A short-lived access token can expire, so the dashboard's Sheets sync can fail after login even after the credential has been moved out of public profile data. The migration must explicitly choose a supported re-consent/refresh strategy; moving the same expiring token to another Firestore document alone is not a complete fix.
11. `DashboardPage.tsx` reads that token in the browser and sends it directly to Google Sheets. The replacement must keep credential use behind an approved trusted boundary and must not return the raw token to the browser.
12. `sheetsService.ts` uses the append range `Page1!A:E` while constructing a row with six values (timestamp, intent, message, distributor ID, status, country). The range/value-width mismatch must be resolved and covered by a focused integration or contract test before declaring Sheets sync healthy.
13. `DashboardPage.tsx` appends the latest five leads on each manual sync without a visible idempotency key or persisted sync marker. Repeating the action may append duplicate rows. The migration should define stable lead identity and duplicate-safe sync behavior, and report partial failures clearly rather than assuming every row succeeded.

## Additional acceptance criteria for Google Sheets migration

- Access-token expiry and re-consent/refresh behavior are tested; no raw OAuth credential is readable from public profile documents or exposed to browser application state after migration.
- The append range covers the exact number of submitted columns, with a test asserting the six-field row mapping and expected column range.
- Repeating a sync for the same lead does not create duplicate spreadsheet rows, or the UI explicitly warns and asks for confirmation until duplicate-safe sync is implemented.
- Sync errors identify which records failed without falsely reporting full success.
- No existing SmartLink URL, distributor ownership, dashboard lead workflow, or admin workflow regresses.

## Backend runtime gate and current CI coverage (verified 2026-12-06)

- The connected Vercel account currently exposes only the existing `coach-jose-assistant` project. The KONEX repository is not available as a Vercel project in that connected account. Do not attach API routes to Coach José or repurpose its project; Coach José production is a separate protected application.
- This repository currently has a Vite client configuration and no `vercel.json`, `.vercel/project.json`, Firebase Functions source, or server entry point. The `express` dependency in `package.json` is not evidence of a running server or a deployed backend.
- Firebase configuration currently declares only Firestore rules and the Firestore Emulator. No Functions deployment target is configured. Do not initialize or deploy Firebase Functions, and do not enable Blaze billing, without a separately approved cost decision.
- Therefore, no trusted backend runtime is selected yet. This is an explicit blocker, not a reason to create a speculative server scaffold. First make a KONEX-owned runtime/account available and verify its ownership, existing plan, deployment limits, secrets handling, and rollback path.
- The existing GitHub Actions workflow runs the Firestore Emulator suite, but the current test file contains only four admin-marker access tests. It does not yet test user-document privacy, public referral-profile allowlists, anonymous lead intake constraints, lead ownership, or OAuth credential isolation.
- The existing CI workflow uses `npm install` in `security-tests`; before expanding the suite, pin reproducible dependency resolution with a committed lockfile and use `npm ci` so CI does not silently float dependency versions.

### Backend decision gate (must pass before implementation)

1. KONEX has a dedicated, user-authorized runtime; never borrow Coach José production.
2. The runtime can verify Firebase ID tokens and use server-side credentials without exposing service secrets to the browser.
3. The runtime can support Google OAuth consent and a secure refresh/re-consent lifecycle; do not store access tokens in public Firestore documents.
4. The expected free-tier limits and overage behavior are understood and accepted; no paid plan or billing activation by default.
5. The public lead endpoint can apply validation, abuse/rate controls, idempotency, and server-side distributor assignment.
6. The deployment can be tested in a non-production environment with a rollback procedure before any production cutover.
