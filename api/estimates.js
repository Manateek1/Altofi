/**
 * RentMax AI-Lite Hybrid Model
 * Zillow (RapidAPI) + optional OpenAI summary
 */

import axios from "axios";
import OpenAI from "openai";
import { beginRequest, sendError, sendSuccess } from "./_lib/request.js";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const ZILLOW_HOST = "us-housing-market-data1.p.rapidapi.com";

const CACHE_TTL_MS = 10 * 60 * 1000;
const COOLDOWN_MS = 3000;
const cache = new Map();
const cooldowns = new Map();

function cacheKey(address) {
  return normalizeAddress(address);
}

function getCached(address) {
  const key = cacheKey(address);
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.data;
}

function setCached(address, data) {
  const key = cacheKey(address);
  cache.set(key, { ts: Date.now(), data });
}

function tooSoon(ip) {
  const key = ip || "unknown";
  const last = cooldowns.get(key) || 0;
  if (Date.now() - last < COOLDOWN_MS) return true;
  cooldowns.set(key, Date.now());
  return false;
}

function normalizeAddress(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[#.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractLocation(address) {
  const parts = String(address || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[parts.length - 2]}, ${parts[parts.length - 1]}`;
  }
  return String(address || "").trim();
}

function pickFirst(list) {
  if (!Array.isArray(list)) return null;
  return list[0] || null;
}

function pickBestMatch(list, address) {
  if (!Array.isArray(list) || !list.length) return null;
  if (!address) return list[0];
  const target = normalizeAddress(address);
  const exact = list.find((item) => normalizeAddress(item?.address) === target);
  if (exact) return exact;
  const starts = list.find((item) => normalizeAddress(item?.address).startsWith(target));
  return starts || list[0];
}

function normalizeEstimate(property) {
  const base =
    property?.property ||
    property?.hdpData?.homeInfo ||
    property;

  const beds =
    base?.bedrooms ??
    base?.beds ??
    base?.bed ??
    property?.bedrooms ??
    property?.beds ??
    property?.bed ??
    null;
  const baths =
    base?.bathrooms ??
    base?.baths ??
    base?.bath ??
    property?.bathrooms ??
    property?.baths ??
    property?.bath ??
    null;
  const sqft =
    base?.livingArea ??
    base?.livingAreaValue ??
    base?.livingAreaSqFt ??
    base?.area ??
    base?.sqft ??
    base?.squareFeet ??
    property?.livingArea ??
    property?.livingAreaValue ??
    property?.livingAreaSqFt ??
    property?.area ??
    null;
  const estRent =
    base?.rentZestimate ??
    base?.rentEstimate ??
    base?.rentalZestimate ??
    property?.rentZestimate ??
    property?.rentEstimate ??
    property?.rentalZestimate ??
    null;
  const price =
    base?.price ??
    base?.zestimate ??
    property?.price ??
    property?.zestimate ??
    null;

  return { beds, baths, sqft, estRent, price };
}

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "estimates");
  const { address } = req.query;

  if (!address) {
    return sendError(res, ctx, 400, "MISSING_ADDRESS", "Missing address.");
  }

  const cached = getCached(address);
  if (cached) {
    return sendSuccess(res, ctx, { ...cached, cached: true });
  }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  if (tooSoon(ip)) {
    return sendError(
      res,
      ctx,
      429,
      "RATE_LIMIT_COOLDOWN",
      "Too many requests. Slow down and try again."
    );
  }

  if (!process.env.RAPIDAPI_KEY) {
    return sendError(res, ctx, 500, "CONFIG_RAPIDAPI_KEY_MISSING", "Missing RAPIDAPI_KEY.");
  }

  const headers = {
    "x-rapidapi-key": process.env.RAPIDAPI_KEY,
    "x-rapidapi-host": ZILLOW_HOST,
  };

  let property = null;
  let props = [];

  try {
    const searchResponse = await axios.get(
      `https://${ZILLOW_HOST}/propertyExtendedSearch`,
      { params: { location: address, status_type: "ForSale" }, headers }
    );
    props = Array.isArray(searchResponse?.data?.props) ? searchResponse.data.props : [];
    property = pickBestMatch(props, address) || pickFirst(props);

    if (!property) {
      const fallbackLocation = extractLocation(address);
      if (fallbackLocation && fallbackLocation !== address) {
        const fallbackResponse = await axios.get(
          `https://${ZILLOW_HOST}/propertyExtendedSearch`,
          { params: { location: fallbackLocation, status_type: "ForSale" }, headers }
        );
        props = Array.isArray(fallbackResponse?.data?.props) ? fallbackResponse.data.props : [];
        property = pickBestMatch(props, address) || pickFirst(props);
      }
    }

    if (!property) {
      return sendError(
        res,
        ctx,
        404,
        "PROPERTY_NOT_FOUND",
        "No property data returned from the housing API."
      );
    }

    const normalized = normalizeEstimate(property);
    if (!normalized.estRent && props.length) {
      const rents = props
        .map((p) => Number(p?.rentZestimate))
        .filter((n) => Number.isFinite(n) && n > 0)
        .sort((a, b) => a - b);
      if (rents.length) {
        const mid = Math.floor(rents.length / 2);
        normalized.estRent =
          rents.length % 2 ? rents[mid] : Math.round((rents[mid - 1] + rents[mid]) / 2);
      }
    }
    let aiAnalysis = null;

    if (openai) {
      const prompt = `
You are RentMax AI, a rental advisor.
Summarize this property's rental potential:

${JSON.stringify(property, null, 2)}

Return:
- Estimated rent range
- Comparison to similar properties
- 2 short optimization tips
      `;
      const aiResponse = await openai.responses.create({
        model: "gpt-4.1-mini",
        input: prompt,
        temperature: 0.6,
      });
      aiAnalysis = aiResponse.output_text;
    }

    const payload = {
      source: "us-housing-market-data",
      property,
      compsCount: props.length,
      ...normalized,
      aiAnalysis,
    };
    setCached(address, payload);
    return sendSuccess(res, ctx, payload);
  } catch (error) {
    const status = error.response?.status;
    const detail = error.response?.data || error.message;
    ctx.log("error", "Housing API error", { detail, upstreamStatus: status });

    if (status === 429) {
      return sendError(
        res,
        ctx,
        429,
        "UPSTREAM_RATE_LIMIT",
        "RapidAPI rate limit hit. Try again in a minute.",
        detail
      );
    }

    return sendError(
      res,
      ctx,
      500,
      "ESTIMATE_FETCH_FAILED",
      "Failed to fetch housing data.",
      detail
    );
  }
}
