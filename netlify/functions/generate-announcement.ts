import { GoogleGenAI } from "@google/genai";
import { isAuthorizedFirebaseAdmin } from "./_shared/firebase-auth";
import { readLimitedBody } from "./_shared/read-limited-body";

const MAX_BODY_BYTES = 4 * 1024;

export const config = {
  path: "/.netlify/functions/generate-announcement",
  method: "POST",
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};

function json(statusCode: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

  const authorization = request.headers.get("authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return json(401, { error: "Authentication required" });

  let isAdmin = false;
  try {
    isAdmin = await isAuthorizedFirebaseAdmin(tokenMatch[1]);
  } catch {
    return json(503, { error: "Authentication service is unavailable" });
  }
  if (!isAdmin) return json(403, { error: "Administrator access required" });

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return json(413, { error: "Request body is too large" });

  const limitedBody = await readLimitedBody(request, MAX_BODY_BYTES);
  if (limitedBody.ok === false) {
    return limitedBody.reason === "too_large"
      ? json(413, { error: "Request body is too large" })
      : json(400, { error: "Unable to read request body" });
  }

  let body: unknown;
  try {
    body = JSON.parse(limitedBody.body);
  } catch {
    return json(400, { error: "Invalid JSON body" });
  }

  if (!body || typeof body !== "object" || Array.isArray(body) || typeof (body as { topic?: unknown }).topic !== "string") {
    return json(400, { error: "A topic is required" });
  }

  const topic = (body as { topic: string }).topic.trim();
  if (!topic || topic.length > 500) return json(400, { error: "Topic must be between 1 and 500 characters" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(503, { error: "AI service is not configured" });

  const prompt = `Génère un titre court et impactant (max 50 caractères) et un message d'annonce professionnel (max 250 caractères) pour une application de MLM automatisée.
Le sujet est : "${topic}".

Format de réponse attendu (JSON uniquement) :
{
  "title": "Titre généré",
  "message": "Message généré"
}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" },
    });

    const parsed = JSON.parse(result.text || "");
    if (typeof parsed.title !== "string" || typeof parsed.message !== "string") {
      return json(502, { error: "AI returned an invalid announcement" });
    }
    return json(200, {
      title: parsed.title.slice(0, 50),
      message: parsed.message.slice(0, 250),
    });
  } catch {
    return json(502, { error: "AI announcement generation failed" });
  }
};
