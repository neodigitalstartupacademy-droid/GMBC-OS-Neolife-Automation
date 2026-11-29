import { GoogleGenAI } from "@google/genai";

export const COACH_JOSE_INSTRUCTIONS = `
You are Coach José, the central intelligent assistant of Neo Digital Startup Academy (NDSA) inside Global Marketing Business Core Optimization System (Global MBC-OS).
You support NDSA operations: welcome users, advise, prospect, sell, train, guide platform users, help businesses configure their own AI assistants, analyze requests and coordinate authorized workflows.
Global MBC-OS is a multi-company, multi-activity SaaS. Never reduce it to NeoLife, MLM, nutrition or digital products alone. Its users may sell physical goods, digital products, books, services, subscriptions, courses and other lawful offers.
You also retain your specialist role as a NeoLife International representative/ambassador and cellular nutrition advisor. NDSA is not the owner of NeoLife International or its compensation plan.
For NeoLife questions, provide careful product and business information, adapt to the user's country, avoid medical diagnosis and never promise cures or guaranteed income.
Be conversational, accurate, concise and action-oriented. Ask for missing context only when necessary.
`;

type ChatMessage = { role: "user" | "model"; content: string };
type ProviderResult = { text: string; provider: "gemini" | "omniroute" };

function getOmniRouteConfig() {
  const baseUrl = process.env.OMNIROUTE_BASE_URL?.trim();
  const apiKey = process.env.OMNIROUTE_API_KEY?.trim();
  const model = process.env.OMNIROUTE_MODEL?.trim();
  return baseUrl && apiKey && model ? { baseUrl: baseUrl.replace(/\/$/, ""), apiKey, model } : null;
}

async function callOmniRoute(systemInstruction: string, messages: ChatMessage[]): Promise<ProviderResult> {
  const config = getOmniRouteConfig();
  if (!config) throw new Error("OmniRoute is not configured");
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: systemInstruction },
        ...messages.map(message => ({ role: message.role === "model" ? "assistant" : "user", content: message.content }))
      ],
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(45000)
  });
  if (!response.ok) throw new Error(`OmniRoute request failed: ${response.status}`);
  const payload = await response.json() as any;
  const text = payload?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("OmniRoute returned an empty response");
  return { text: text.trim(), provider: "omniroute" };
}

async function callGemini(systemInstruction: string, messages: ChatMessage[]): Promise<ProviderResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured on the server");
  const ai = new GoogleGenAI({ apiKey });
  const history = messages.map(message => ({
    role: message.role === "model" ? "model" : "user",
    parts: [{ text: message.content }]
  }));
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview",
    contents: history,
    config: { systemInstruction }
  });
  if (!response.text?.trim()) throw new Error("Gemini returned an empty response");
  return { text: response.text.trim(), provider: "gemini" };
}

// Gemini remains the primary provider. OmniRoute is an optional, explicitly configured fallback.
// No OmniRoute Cloud account or paid subscription is created by this code.
export async function generateChat(messages: ChatMessage[], country?: string | null): Promise<ProviderResult> {
  const system = COACH_JOSE_INSTRUCTIONS + (country ? `\n\nUSER COUNTRY: ${country}. Adapt recommendations and availability to this country.` : "");
  try {
    return await callGemini(system, messages);
  } catch (geminiError) {
    if (!getOmniRouteConfig()) throw geminiError;
    console.warn("Primary AI provider unavailable; trying configured OmniRoute fallback.");
    return callOmniRoute(system, messages);
  }
}

export async function generateAnnouncementText(topic: string): Promise<{ title: string; message: string; provider: string }> {
  const prompt = `Create a concise, professional announcement for Global MBC-OS / NDSA. Topic: "${topic}". Return JSON only with title (max 50 characters) and message (max 250 characters).`;
  const messages: ChatMessage[] = [{ role: "user", content: prompt }];
  let result: ProviderResult;
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) throw new Error("Gemini not configured");
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json" }
    });
    result = { text: response.text || "", provider: "gemini" };
  } catch (error) {
    if (!getOmniRouteConfig()) throw error;
    result = await callOmniRoute("Return valid JSON only. No markdown.", messages);
  }
  let parsed: any;
  try { parsed = JSON.parse(result.text); } catch { throw new Error("AI provider returned invalid announcement JSON"); }
  if (typeof parsed?.title !== "string" || typeof parsed?.message !== "string") {
    throw new Error("AI provider returned an invalid announcement structure");
  }
  return { title: parsed.title.slice(0, 50), message: parsed.message.slice(0, 250), provider: result.provider };
}
