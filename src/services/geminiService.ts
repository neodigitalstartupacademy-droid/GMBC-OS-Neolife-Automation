import { auth } from "../lib/firebase";

type ChatMessage = { role: "user" | "model"; content: string };

async function readApiResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof payload?.error === "string" ? payload.error : "AI service unavailable");
  }
  return payload as T;
}

export async function getCoachJoseResponse(messages: ChatMessage[], country?: string | null): Promise<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.slice(-30), country })
  });
  const payload = await readApiResponse<{ text: string }>(response);
  if (!payload.text) throw new Error("Empty AI response");
  return payload.text;
}

export async function generateAnnouncement(topic: string): Promise<{ title: string; message: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error("Administrator session required");
  const idToken = await user.getIdToken();
  const response = await fetch("/api/announcement", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${idToken}`
    },
    body: JSON.stringify({ topic })
  });
  return readApiResponse<{ title: string; message: string }>(response);
}
