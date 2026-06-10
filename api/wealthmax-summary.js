import OpenAI from "openai";
import { beginRequest, parseJsonObjectBody, requireAllowedOrigin, sendError, sendSuccess } from "../server/request.js";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const CACHE_TTL_MS = 60 * 60 * 1000;
const MAX_FIELD_LENGTH = 120;
const cache = new Map();

const getCacheKey = (type, name, symbol) =>
  `${type || "asset"}:${symbol || name || ""}`.toLowerCase().trim();

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "wealthmax-summary");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }
  if (!requireAllowedOrigin(req, res, ctx)) {
    return undefined;
  }

  if (!openai) {
    return sendError(res, ctx, 500, "CONFIG_OPENAI_KEY_MISSING", "Missing OPENAI_API_KEY.");
  }

  try {
    const body = parseJsonObjectBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }
    const type = String(body?.type || "").trim();
    const name = String(body?.name || "").trim();
    const symbol = String(body?.symbol || "").trim();
    const label = name || symbol;

    if (!label) {
      return sendError(res, ctx, 400, "MISSING_ASSET", "Missing asset name.");
    }
    if (type.length > MAX_FIELD_LENGTH || name.length > MAX_FIELD_LENGTH || symbol.length > MAX_FIELD_LENGTH) {
      return sendError(res, ctx, 400, "FIELD_TOO_LONG", "One or more fields are too long.");
    }

    const key = getCacheKey(type, name, symbol);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return sendSuccess(res, ctx, { summary: hit.summary, cached: true });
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
      return sendError(res, ctx, 500, "SUMMARY_UNAVAILABLE", "Summary unavailable.");
    }

    cache.set(key, { ts: Date.now(), summary });
    return sendSuccess(res, ctx, { summary });
  } catch (error) {
    return sendError(
      res,
      ctx,
      500,
      "SUMMARY_GENERATION_FAILED",
      "Unable to generate summary.",
      error?.message || String(error),
    );
  }
}
