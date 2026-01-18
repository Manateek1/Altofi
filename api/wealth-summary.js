import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!openai) {
    return res.status(200).json({
      ok: false,
      summary: "",
      error: "Missing OPENAI_API_KEY",
    });
  }

  const { type, items } = req.body || {};
  if (!type || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Missing type or items" });
  }

  const trimmedItems = items.slice(0, 8);
  const prompt = [
    "You are a financial snapshot assistant.",
    "Write a short 2 sentence summary for the data below.",
    "Be factual, avoid hype, avoid advice, avoid emojis.",
    `Category: ${type}`,
    `Data: ${JSON.stringify(trimmedItems)}`,
  ].join("\n");

  try {
    const aiResponse = await openai.responses.create({
      model: MODEL,
      input: prompt,
      temperature: 0.4,
    });
    const summary = String(aiResponse.output_text || "").trim();
    return res.status(200).json({ ok: true, summary });
  } catch (error) {
    console.error("Wealth summary error:", error?.message || error);
    return res.status(500).json({
      error: "Failed to generate summary",
      detail: error?.message || "Unknown error",
    });
  }
}
