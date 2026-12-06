import { GoogleGenAI } from "@google/genai";

function json(statusCode: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(503, { error: "AI service is not configured" });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Invalid JSON body" });
  }

  if (!body || typeof body !== "object" || typeof (body as { topic?: unknown }).topic !== "string") {
    return json(400, { error: "A topic is required" });
  }

  const topic = (body as { topic: string }).topic.trim();
  if (!topic || topic.length > 500) return json(400, { error: "Topic must be between 1 and 500 characters" });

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
