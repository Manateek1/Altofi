/**
 * RentMax AI-Lite Hybrid Model
 * Zillow (RapidAPI) + optional OpenAI summary
 */

import axios from "axios";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const ZILLOW_HOST = "zillow-com1.p.rapidapi.com";

function pickFirst(list) {
  if (!Array.isArray(list)) return null;
  return list.find((item) => item && (item.zpid || item.property?.zpid)) || list[0] || null;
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
  const { address, zpid } = req.query;

  if (!address && !zpid) {
    return res.status(400).json({ error: "Missing address or zpid" });
  }

  if (!process.env.RAPIDAPI_KEY) {
    return res.status(500).json({ error: "Missing RAPIDAPI_KEY" });
  }

  const headers = {
    "x-rapidapi-key": process.env.RAPIDAPI_KEY,
    "x-rapidapi-host": ZILLOW_HOST,
  };

  let property = null;
  let resolvedZpid = zpid || null;

  try {
    if (!resolvedZpid && address) {
      try {
        const directResponse = await axios.get(
          `https://${ZILLOW_HOST}/property`,
          { params: { address }, headers }
        );
        if (directResponse?.data) {
          property = directResponse.data;
          resolvedZpid =
            property?.zpid ??
            property?.property?.zpid ??
            resolvedZpid;
        }
      } catch {
        // Fall back to search if direct lookup fails.
      }
    }

    if (!property && !resolvedZpid && address) {
      const searchResponse = await axios.get(
        `https://${ZILLOW_HOST}/propertyExtendedSearch`,
        { params: { location: address }, headers }
      );
      const list =
        searchResponse?.data?.props ??
        searchResponse?.data?.results ??
        searchResponse?.data?.listResults ??
        [];
      const first = pickFirst(list);
      resolvedZpid = first?.zpid ?? first?.property?.zpid ?? null;
      if (first && !resolvedZpid) property = first;
    }

    if (!property && resolvedZpid) {
      const zillowResponse = await axios.get(
        `https://${ZILLOW_HOST}/property`,
        { params: { zpid: resolvedZpid }, headers }
      );
      property = zillowResponse.data;
    }

    if (!property) {
      return res.status(404).json({
        error: "No property data returned from Zillow",
        zpid: resolvedZpid,
      });
    }

    const normalized = normalizeEstimate(property);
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
      zpid: resolvedZpid,
      property,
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
