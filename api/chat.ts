import { generateChat } from "./_lib/ai";

// Best-effort per-instance guard. Production-wide abuse protection should also use
// the hosting provider's rate limiting because serverless instances do not share memory.
const requestWindows = new Map<string, { count: number; resetAt: number }>();

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const forwarded = req.headers?.["x-forwarded-for"];
  const clientKey = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "unknown").slice(0, 80);
  const now = Date.now();
  const windowState = requestWindows.get(clientKey);
  if (windowState && windowState.resetAt > now && windowState.count >= 15) {
    return res.status(429).json({ error: "Too many requests. Please try again shortly." });
  }
  if (!windowState || windowState.resetAt <= now) requestWindows.set(clientKey, { count: 1, resetAt: now + 60000 });
  else windowState.count += 1;

  try {
    const body = req.body || {};
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 30) {
      return res.status(400).json({ error: "Invalid conversation history" });
    }
    let totalLength = 0;
    const messages = body.messages.map((message: any) => {
      if (!message || !["user", "model"].includes(message.role) || typeof message.content !== "string" || message.content.length > 8000) {
        throw new Error("Invalid message");
      }
      totalLength += message.content.length;
      return { role: message.role, content: message.content.trim() };
    });
    if (totalLength > 30000) return res.status(413).json({ error: "Conversation is too large" });
    if (messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ error: "The last message must be from the user" });
    }
    const country = typeof body.country === "string" ? body.country.slice(0, 100) : null;
    const result = await generateChat(messages, country);
    return res.status(200).json({ text: result.text, provider: result.provider });
  } catch (error) {
    console.error("AI chat endpoint failed:", error instanceof Error ? error.message : "Unknown error");
    const invalid = error instanceof Error && error.message === "Invalid message";
    return res.status(invalid ? 400 : 503).json({ error: invalid ? "Invalid message" : "AI service temporarily unavailable" });
  }
}
