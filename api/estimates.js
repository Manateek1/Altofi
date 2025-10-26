/**
 * RentMax AI-Lite Hybrid Model
 * Zillow (RapidAPI) + OpenAI integration
 */

import axios from "axios";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
  const { zpid } = req.query;

  if (!zpid) {
    return res.status(400).json({ error: "Missing zpid" });
  }

  try {
    // ✅ 1. Fetch Zillow property data
    const zillowResponse = await axios.get(
      "https://zillow-com1.p.rapidapi.com/property",
      {
        params: { zpid },
        headers: {
          "x-rapidapi-key": process.env.RAPIDAPI_KEY,
          "x-rapidapi-host": "zillow-com1.p.rapidapi.com",
        },
      }
    );

    const property = zillowResponse.data;

    // ✅ 2. Generate AI summary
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

    // ✅ 3. Return both Zillow + AI results
    res.status(200).json({
      ok: true,
      zpid,
      property,
      aiAnalysis: aiResponse.output_text,
    });
  } catch (error) {
  console.error("Zillow API Error:", error.response?.data || error.message);

  res.status(500).json({
    error: "Failed to fetch Zillow data",
    rapidKeyExists: !!process.env.RAPIDAPI_KEY,
    detail: error.response?.data || error.message,
  });
}}
