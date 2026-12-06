# KONEX LINK — Netlify hosting decision

Decision date: 2026-12-06  
Status: target selected; no hosting account connected and no deployment authorized.

## Decision

The project owner confirmed Netlify as the intended hosting target for KONEX LINK.

The repository `neodigitalstartupacademy-droid/GMBC-OS-Neolife-Automation` was transferred by the developer to the NDSA GitHub account and has not been deployed to Vercel. Netlify is therefore the selected target for the KONEX application, subject to account ownership, plan limits, and cost review before any deployment.

This decision applies only to KONEX LINK. It does not authorize changes to the separate Coach José repository or its production project.

## Operating constraints

- Prepare and review changes in GitHub branches only.
- Do not create a Netlify site, connect a repository, add billing, or deploy until separately approved.
- Do not run Vercel builds or use the Coach José Vercel project.
- Do not merge PR #5 as-is.
- Keep public chat, referrals, lead capture, distributor dashboard, admin workflows, and Sheets export working during migration.
- No provider secrets or OAuth credentials in client bundles or broadly readable Firestore documents.

## PR #5 review — reusable parts and blockers

PR #5 provides a useful Netlify Functions starting point, but is not ready to merge.

### Reusable after correction and testing

- Netlify Functions directory configuration in `netlify.toml`.
- Streaming request-body size limiter.
- Moving Gemini provider calls out of the browser.
- Server-side Firebase identity lookup for admin-only operations.
- Isolated tests for request size and admin marker checks.

### Blocking findings

1. The chat function embeds a fixed Coach José / NeoLife system prompt. KONEX LINK is intended to be universal across business sectors; prompts and tenant configuration must not be hardcoded to NeoLife.
2. The chat endpoint is public. Its current function configuration proposes native rate limiting, but actual enforcement and abuse/cost behavior have not been verified in a Netlify preview. It is not an absolute spend ceiling.
3. PR #5 narrows single-document `get` access on `users/{uid}`, but leaves the `list` rule permissive for signed-in users. Private profiles and OAuth credentials are therefore not fully isolated.
4. The public lead intake and trusted distributor assignment are not migrated to a server endpoint. Existing client-side lead writes remain a security boundary that must be addressed without breaking SmartLinks.
5. Google Sheets OAuth tokens are still handled by the browser-side workflow in the existing application. Moving Gemini alone does not secure OAuth or Sheets synchronization.
6. The admin authorization helper and its tests use mocked HTTP responses. A later isolated emulator/preview integration test must verify real Firebase rule behavior and failure modes.
7. The Netlify rate-limit behavior, function runtime compatibility, secrets configuration, and rollback procedure require validation before production use.

## Next implementation sequence

1. Rebase the work on the current `main`; do not inherit unrelated branch history blindly.
2. Adapt the AI endpoint to a tenant-aware, business-neutral KONEX contract.
3. Remove the Gemini key from the Vite client bundle and prove it is absent from built assets in CI.
4. Design the public referral profile and lead-intake contract before tightening Firestore reads/writes.
5. Design secure Google OAuth/Sheets handling, including expiry, re-consent/refresh, idempotent sync, and owner isolation.
6. Expand emulator and function tests to cover private profile isolation, referral reads, anonymous lead abuse, forged distributor IDs, lead ownership, admin operations, and provider cost controls.
7. Review Netlify free-tier limits, secrets, deploy previews, and rollback without activating paid services.
8. Open a focused draft PR. Merge and deploy only after checks pass and the owner gives separate approval.

## Current state

This decision document is documentation only. No application code, Firebase rules, hosting configuration, or production environment has been changed by this commit.
