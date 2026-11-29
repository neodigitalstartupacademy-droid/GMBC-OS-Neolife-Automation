# Server-side AI gateway — deployment checklist

## What changed
- Browser code now calls `/api/chat` and `/api/announcement`; it no longer receives the Gemini secret.
- Gemini remains the primary model provider.
- OmniRoute is implemented as an optional OpenAI-compatible fallback. It is inactive unless all three OmniRoute variables are explicitly configured.
- No OmniRoute Cloud subscription is created or required by this implementation. Keep those variables empty unless an already-authorized endpoint is available.
- Announcement generation requires a valid Firebase user token and a readable `admins/{uid}` Firestore authorization document.

## Required server environment variables
Set these on the hosting project (Preview and Production as appropriate):
- `GEMINI_API_KEY`: Gemini API key, server-only; never use a `VITE_` prefix.
- `FIREBASE_API_KEY`: Firebase Web API key from the existing Firebase app configuration. This key identifies the Firebase project; it is not a service-account private key.
- `FIREBASE_PROJECT_ID`: existing Firebase project ID.
- `FIRESTORE_DATABASE_ID`: existing Firestore database ID.

Optional:
- `GEMINI_MODEL`: defaults to the model already used by the app (`gemini-3-flash-preview`).
- `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY`, `OMNIROUTE_MODEL`: configure together only when an authorized OmniRoute-compatible endpoint is available. The code calls its `/chat/completions` route only after Gemini fails.

## Deployment requirements
1. Deploy this branch to a Vercel project connected to this exact repository, or to another Node serverless host that supports the `api/` directory.
2. Add the required server environment variables before testing.
3. Confirm `POST /api/chat` returns a response without exposing provider keys in browser assets or network responses.
4. Confirm `POST /api/announcement` rejects unauthenticated and non-admin users and works for an authorized administrator.
5. Test the public chat lead funnel, distributor referral links, admin announcements, and Firestore rules before promoting the branch.

## Important limitations
- The in-memory chat request guard is best-effort only; serverless instances do not share counters. Configure hosting-level rate limiting for production traffic.
- No deployment or live endpoint test is implied by the source changes alone.
- OmniRoute remains dormant until its endpoint and credentials are deliberately supplied.
