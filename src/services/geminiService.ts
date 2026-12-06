import { auth } from "../lib/firebase";

type ChatMessageInput = { role: "user" | "model"; content: string };

async function postJson<T>(path: string, payload: unknown, idToken?: string): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `AI service request failed (${response.status})`);
  }
  return data;
}

export const COACH_JOSE_INSTRUCTIONS = "Coach José — assistant IA de Neo Digital Startup Academy.";

export async function getCoachJoseResponse(
  messages: ChatMessageInput[],
  country?: string | null,
): Promise<string> {
  const result = await postJson<{ text: string }>("/.netlify/functions/coach-response", {
    messages,
    country: country || null,
  });
  if (typeof result.text !== "string" || !result.text.trim()) {
    throw new Error("AI service returned an invalid response");
  }
  return result.text;
}

export async function generateAnnouncement(topic: string): Promise<{ title: string; message: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error("Connectez-vous avec un compte administrateur.");
  const idToken = await user.getIdToken();
  const result = await postJson<{ title: string; message: string }>(
    "/.netlify/functions/generate-announcement",
    { topic },
    idToken,
  );
  if (typeof result.title !== "string" || typeof result.message !== "string") {
    throw new Error("AI service returned an invalid announcement");
  }
  return result;
}
