# KONEX LINK — Security stabilization plan

Status: investigation baseline, not yet a production-ready security patch.
Scope: this repository only. Do not apply to the Coach José production repository.

## Confirmed findings on main (baseline b9a5817624ba364ebb64cf5b2a892e02d14d01a2)

1. `vite.config.ts` defines `process.env.GEMINI_API_KEY` in the Vite client bundle. A private provider key must never be shipped to browser code.
2. `src/services/geminiService.ts` constructs the Gemini SDK in the browser and sends prompts directly to the provider.
3. `src/pages/LoginPage.tsx` requests the broad Google Sheets scope and persists the resulting access token as `users/{uid}.googleAccessToken`.
4. `firestore.rules` allows every authenticated user to `get` any user profile. Profiles contain private fields, including the Google access token.
5. `firestore.rules` allows unauthenticated creation of arbitrary lead documents. The client supplies `distributorId`, so attribution is not authoritative.
6. `src/pages/ChatPage.tsx` creates and updates leads directly from the browser.
7. `src/pages/DashboardPage.tsx` reads the persisted Google token and calls Google Sheets directly.
8. `src/components/ProtectedRoute.tsx` performs an admin email check in the UI. UI routing is not an authorization boundary; Firestore rules and server endpoints must enforce roles.
9. The dashboard contains mock chart data. It must be clearly labelled as demo data or replaced by measured events before those metrics are presented as real.

## Non-regression constraints

- Keep the public chat, distributor referral resolution, lead capture, dashboard, admin workflows, and Google Sheets export working.
- Do not remove token fields or tighten referral reads until a replacement server-side flow and public referral profile are implemented and tested.
- Never put provider secrets, OAuth refresh/access tokens, or privileged service credentials in client bundles or broadly readable Firestore documents.
- Keep the Coach José repository and production deployment completely untouched.
- Do not merge PR #5 or #6 as a shortcut. Reuse only code that passes independent review and tests.
- Do not trigger Vercel builds, deployments, paid services, or spend as part of this work.

## Required implementation sequence

### A. Establish the backend contract
- Confirm the actual hosting/runtime target before choosing Netlify Functions, Vercel Functions, Firebase Functions, or another adapter.
- Define same-origin endpoints for assistant responses, lead capture/update, admin operations, and Google Sheets sync.
- Require Firebase ID-token verification server-side; derive the acting UID and distributor ownership from verified claims and trusted referral records.
- Add request-size limits, schema validation, per-user/IP rate limits, safe error responses, and provider cost controls.

### B. Move AI provider access server-side
- Remove the Vite `define` that injects `GEMINI_API_KEY`.
- Replace browser-side Gemini SDK usage with a same-origin API client only after its backend endpoint is present.
- Keep prompts/configuration server-side; validate history length and user input before provider calls.
- Add tests proving no provider key is present in generated client assets.

### C. Repair Google Sheets authorization
- Stop requesting and persisting broad OAuth access tokens in user profiles.
- Implement a server-side OAuth flow with minimum required scopes and secure token storage, or an explicitly configured service-account integration where appropriate.
- Provide a reconnect/revoke path and test that users can only export to their own authorized spreadsheet.
- Preserve current dashboard UX while the new sync path is introduced.

### D. Enforce Firestore boundaries
- Restrict private user-profile reads to the owner and authorized admins.
- Replace public referral-code queries against private user documents with a minimal public distributor profile collection containing only approved fields.
- Deny direct public lead writes; route prospect capture through a validated server endpoint that resolves referral ownership from trusted data.
- Preserve distributor/admin lead reads and updates with tenant/owner checks.
- Validate all create/update fields and prevent role, subscription, ownership, or attribution escalation from clients.
- Test the actual rules in the Firebase Emulator, including anonymous requests, cross-user reads, forged distributor IDs, and admin access.

### E. Validate and release
- Add automated tests for endpoint auth, rate limiting, request validation, OAuth boundaries, referral attribution, and Firestore rules.
- Run typecheck, unit tests, security tests, and a production build only in an isolated CI context after the implementation is complete.
- Open a draft PR for review. No merge or deployment without explicit approval.

## Blocking decision

The repository currently has a `netlify.toml`, while the only linked Vercel project belongs to Coach José and is not the KONEX LINK project. The hosting target for KONEX LINK must therefore be confirmed before implementing a host-specific backend or wiring the frontend to a new API route.
