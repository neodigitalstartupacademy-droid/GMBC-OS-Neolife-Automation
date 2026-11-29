const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY;
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "project-ebe0f114-d5a2-4605-afb";
const FIRESTORE_DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || "ai-studio-99f1bf64-caaf-48fd-8c0c-60553e755617";

export async function verifyAdminRequest(req: any): Promise<boolean> {
  if (!FIREBASE_API_KEY) return false;
  const authorization = req.headers?.authorization;
  if (typeof authorization !== "string" || !authorization.startsWith("Bearer ")) return false;
  const idToken = authorization.slice(7);
  if (!idToken || idToken.length > 10000) return false;
  const identityResponse = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(10000)
  });
  if (!identityResponse.ok) return false;
  const identity = await identityResponse.json() as any;
  const uid = identity?.users?.[0]?.localId;
  if (typeof uid !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return false;
  const adminUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${FIRESTORE_DATABASE_ID}/documents/admins/${uid}`;
  const adminResponse = await fetch(adminUrl, {
    headers: { "Authorization": `Bearer ${idToken}` },
    signal: AbortSignal.timeout(10000)
  });
  return adminResponse.ok;
}
