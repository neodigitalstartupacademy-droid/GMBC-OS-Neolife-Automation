type FirebaseIdentityResponse = {
  users?: Array<{ localId?: string }>;
};

const TOKEN_LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup";
const FIRESTORE_BASE_URL = "https://firestore.googleapis.com/v1";
const MAX_ID_TOKEN_LENGTH = 8 * 1024;
const AUTH_TIMEOUT_MS = 10_000;

export async function isAuthorizedFirebaseAdmin(idToken: string): Promise<boolean> {
  if (!idToken || idToken.length > MAX_ID_TOKEN_LENGTH) return false;

  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const databaseId = process.env.FIRESTORE_DATABASE_ID;

  if (!apiKey || !projectId || !databaseId) {
    throw new Error("Firebase server authentication is not configured");
  }

  const identityResponse = await fetch(`${TOKEN_LOOKUP_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
  });

  if (!identityResponse.ok) return false;

  const identity = await identityResponse.json() as FirebaseIdentityResponse;
  const uid = identity.users?.[0]?.localId;
  if (!uid || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return false;

  const adminUrl = `${FIRESTORE_BASE_URL}/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/admins/${encodeURIComponent(uid)}`;
  const adminResponse = await fetch(adminUrl, {
    method: "GET",
    headers: { Authorization: `Bearer ${idToken}` },
    signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
  });

  return adminResponse.ok;
}
