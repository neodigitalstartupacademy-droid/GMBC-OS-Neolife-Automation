import { generateChat } from "./_lib/ai";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const body = req.body || {};
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 30) {
      return res.status(400).json({ error: "Invalid conversation history" });
    }
    const messages = body.messages.map((message: any) => {
      if (!message || !["user", "model"].includes(message.role) || typeof message.content !== "string" || message.content.length > 8000) {
        throw new Error("Invalid message");
      }
      return { role: message.role, content: message.content.trim() };
    });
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
