/**
 * RentMax AI-Lite Hybrid Model
 * Zillow (RapidAPI) + optional OpenAI summary
 */

import axios from "axios";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const ZILLOW_HOST = "us-housing-market-data1.p.rapidapi.com";

function normalizeAddress(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[#.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  const { address } = req.query;

  if (!address) {
    return res.status(400).json({ error: "Missing address" });
  }

  if (!process.env.RAPIDAPI_KEY) {
    return res.status(500).json({ error: "Missing RAPIDAPI_KEY" });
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
      return res.status(404).json({
        error: "No property data returned from the housing API",
      });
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

    return res.status(200).json({
      ok: true,
      source: "us-housing-market-data",
      property,
      compsCount: props.length,
      ...normalized,
      aiAnalysis,
    });
  } catch (error) {
    console.error("Zillow API Error:", error.response?.data || error.message);

    return res.status(500).json({
      error: "Failed to fetch Zillow data",
      rapidKeyExists: !!process.env.RAPIDAPI_KEY,
      detail: error.response?.data || error.message,
    });
  }
}
