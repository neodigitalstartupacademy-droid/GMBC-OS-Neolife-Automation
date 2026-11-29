import { generateAnnouncementText } from "./_lib/ai";
import { verifyAdminRequest } from "./_lib/verify-admin";

export default async function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    if (!(await verifyAdminRequest(req))) return res.status(403).json({ error: "Administrator access required" });
    const topic = typeof req.body?.topic === "string" ? req.body.topic.trim() : "";
    if (!topic || topic.length > 500) return res.status(400).json({ error: "Topic must contain 1 to 500 characters" });
    const result = await generateAnnouncementText(topic);
    return res.status(200).json({ title: result.title, message: result.message });
  } catch (error) {
    console.error("Announcement endpoint failed:", error instanceof Error ? error.message : "Unknown error");
    return res.status(503).json({ error: "Announcement generation temporarily unavailable" });
  }
}
