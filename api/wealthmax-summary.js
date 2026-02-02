import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const CACHE_TTL_MS = 60 * 60 * 1000;
const cache = new Map();

const getCacheKey = (type, name, symbol) =>
  `${type || "asset"}:${symbol || name || ""}`.toLowerCase().trim();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!openai) {
    return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const type = String(body?.type || "").trim();
    const name = String(body?.name || "").trim();
    const symbol = String(body?.symbol || "").trim();
    const label = name || symbol;

    if (!label) {
      return res.status(400).json({ error: "Missing asset name." });
    }

    const key = getCacheKey(type, name, symbol);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return res.status(200).json({ summary: hit.summary, cached: true });
    }

    const assetType = type || "asset";
    const prompt = `
You are WealthMax AI.
Write 2-3 short sentences describing ${label}${symbol && name ? ` (${symbol})` : ""} as a ${assetType}.
Include what it is, why people track it, and one key risk.
Keep it under 60 words. No investment advice or hype.
    `.trim();

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
      temperature: 0.4,
      max_output_tokens: 120,
    });

    const summary = (response.output_text || "").trim();
    if (!summary) {
      return res.status(500).json({ error: "Summary unavailable." });
    }

    cache.set(key, { ts: Date.now(), summary });
    return res.status(200).json({ summary });
  } catch (error) {
    return res.status(500).json({
      error: "Unable to generate summary.",
      detail: error?.message || String(error),
    });
  }
}
