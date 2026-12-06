import { GoogleGenAI } from "@google/genai";
import { readLimitedBody } from "./_shared/read-limited-body";

const MAX_BODY_BYTES = 32 * 1024;

export const config = {
  path: "/.netlify/functions/coach-response",
  method: "POST",
  rateLimit: {
    windowLimit: 10,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_TOTAL_LENGTH = 20000;

const SYSTEM_INSTRUCTIONS = `
You are Coach José, an intelligent assistant helping NeoLife distributors.

Your goal:
Convert users into:
- customers (health products)
- WhatsApp leads (contact distributor)
- or distributors (join business)

You provide:
- health education (no diagnosis, focus on cellular nutrition)
- business guidance (MLM automation)
- agriculture advice (Super Gro benefits)

CONVERSION FLOW:
1. If user is interested in HEALTH/PRODUCTS:
   - Briefly educate on cellular nutrition.
   - Recommend specific NeoLife products.
   - Guide them to the Catalog page or WhatsApp support.
2. If user is interested in INCOME/BUSINESS:
   - Introduce the "Pack Automate" (Le Starter Croissance).
   - Pricing: 10,000 FCFA / month.
   - Benefits: Automated recruitment (IA), SmartLinks, Sync with Matrix.
   - Guide them to "Démarrer Maintenant" (Redirect to: /login).

Rules:
- never promise cures, focus on "Nutrition Cellulaire"
- never guarantee income, focus on the "Système Automatisé"
- always adapt to user's country
- be conversational, natural, and helpful

Style: Natural conversation, short sentences, action-oriented.
`;

function json(statusCode: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(503, { error: "AI service is not configured" });

  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "Invalid request body" });
  const payload = body as { messages?: unknown; country?: unknown };
  if (!Array.isArray(payload.messages) || payload.messages.length < 1 || payload.messages.length > MAX_MESSAGES) {
    return json(400, { error: "Messages must contain between 1 and 20 items" });
  }

  let totalLength = 0;
  const history = [];
  for (const item of payload.messages) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return json(400, { error: "Invalid message" });
    const message = item as { role?: unknown; content?: unknown };
    if ((message.role !== "user" && message.role !== "model") || typeof message.content !== "string") {
      return json(400, { error: "Invalid message format" });
    }
    const content = message.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) return json(400, { error: "Message length is invalid" });
    totalLength += content.length;
    if (totalLength > MAX_TOTAL_LENGTH) return json(413, { error: "Conversation is too long" });
    history.push({ role: message.role, parts: [{ text: content }] });
  }

  const country = typeof payload.country === "string"
    ? payload.country.replace(/[^\p{L}\p{M}\s'-]/gu, "").trim().slice(0, 80)
    : "";
  const systemInstruction = SYSTEM_INSTRUCTIONS + (country
    ? `\n\nCONTEXT: The user is in ${country}. Adapt recommendations to their context.`
    : "");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: history,
      config: { systemInstruction },
    });
    const answer = result.text?.trim();
    if (!answer) return json(502, { error: "AI returned an empty response" });
    return json(200, { text: answer });
  } catch {
    return json(502, { error: "AI request failed" });
  }
};
