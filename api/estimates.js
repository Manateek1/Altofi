/**
 * RentMax AI-Lite Hybrid Model
 * Combines Zillow/Redfin API + OpenAI analysis
 * Drop this into /pages/api/estimates.js
 */

import axios from "axios";
import OpenAI from "openai";

// ✅ Make sure you have these in your .env.local
// RAPIDAPI_KEY=your_rapidapi_key
// OPENAI_API_KEY=your_openai_key

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
  const { address, zpid } = req.query;

  // allow either an address OR a zpid
  if (!address && !zpid) {
    return res.status(400).json({ error: "Missing address or zpid parameter" });
  }

  try {
    let propertyData;

    // 🏠 if zpid provided, fetch directly
    if (zpid) {
      const response = await axios.get(
        "https://zillow-com1.p.rapidapi.com/property",
        {
          params: { zpid },
          headers: {
            "x-rapidapi-key": process.env.RAPIDAPI_KEY,
            "x-rapidapi-host": "zillow-com1.p.rapidapi.com",
          },
        }
      );
      propertyData = response.data;
    }

    // (we’ll re-add the address→zpid step next once this works)





    if (!response.data.results || response.data.results.length === 0) {
      return res.status(404).json({ error: "No property found for that address" });
    }

    const info = response.data.results[0];

    // 2️⃣ Generate AI reasoning / optimization text
    const prompt = `
You are RentMax AI, a landlord assistant.
Analyze this property data and estimate rent potential:

${JSON.stringify(info, null, 2)}

Return a short professional paragraph explaining:
- Estimated monthly rent (based on this and neighborhood data)
- How it compares to similar properties
- 2 optimization tips for increasing rental value
    `;

    const ai = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const aiAnalysis = ai.choices[0].message.content.trim();

    // 3️⃣ Respond with combined data
    res.status(200).json({
      address: info.address,
      rentEstimate: info.price,
      beds: info.bedrooms,
      baths: info.bathrooms,
      sqft: info.livingArea,
      aiAnalysis,
    });
  } catch (error) {
    console.error("Hybrid fetch failed:", error);
    res.status(500).json({ error: "Hybrid AI fetch failed" });
  }
}
