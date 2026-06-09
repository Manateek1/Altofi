import OpenAI from "openai";
import { beginRequest, parseJsonObjectBody, requireAllowedOrigin, sendError, sendSuccess } from "./_lib/request.js";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;
const MAX_ANALYSIS_PAYLOAD_CHARS = 30000;

const num = (value) => {
  const n = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const compact = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean).slice(0, 12).map(compact);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && v.length === 0))
      .slice(0, 40)
      .map(([k, v]) => [k, compact(v)])
  );
};

const getFallbackSummary = (values = {}, calc = {}, meta = {}) => {
  const cashFlow = num(calc.monthlyCashFlow);
  const rent = num(calc.rentMid || values.targetRent);
  const purchasePrice = num(values.purchasePrice);
  const evidence = meta?.rentEvidence || {};
  const grossYield = purchasePrice > 0 && rent > 0 ? (rent * 12 / purchasePrice) * 100 : null;
  const cashFlowVerdict = cashFlow > 150
    ? "The deal looks cash-flow positive on the reviewed assumptions, but it still needs rent, insurance, tax, and repair verification."
    : cashFlow >= 0
      ? "The deal is close to break-even or modestly positive, so small changes in rent, vacancy, taxes, repairs, or financing could change the decision."
      : "The deal does not look attractive for cash flow under the reviewed assumptions unless there is a separate appreciation, renovation, or strategic reason.";
  const marketBits = [
    meta?.city && meta?.state ? `${meta.city}, ${meta.state}` : "",
    meta?.homeType ? `property type: ${meta.homeType}` : "",
    meta?.status ? `listing status: ${meta.status}` : "",
    meta?.daysOn ? `days on market/source: ${meta.daysOn}` : "",
    meta?.zestimate ? `value signal: ${meta.zestimate}` : "",
    meta?.rentZestimate ? `rent signal: ${meta.rentZestimate}` : "",
    evidence?.suggestedRent ? `evidence rent: ${evidence.suggestedRent}` : "",
    evidence?.confidenceLevel ? `rent confidence: ${evidence.confidenceLevel}` : "",
    evidence?.rentLow && evidence?.rentHigh ? `rent range: ${evidence.rentLow}-${evidence.rentHigh}` : "",
    meta?.compsCount ? `${meta.compsCount} rent comps/signals` : "",
  ].filter(Boolean);

  return {
    dealSummary: `${cashFlowVerdict} RentMax AI compared the rent, vacancy, management, operating expenses, other monthly costs, and debt service against the final reviewed inputs. ${marketBits.length ? `Market context available: ${marketBits.join("; ")}.` : "No detailed market context was returned by the property data source, so the area discussion is intentionally conservative."}`,
    keyMetrics: [
      { label: "Monthly cash flow", value: `$${Math.round(cashFlow).toLocaleString()}` },
      { label: "Monthly rent", value: `$${Math.round(rent).toLocaleString()}` },
      { label: "Gross rent yield", value: grossYield == null ? "Unavailable" : `${grossYield.toFixed(1)}%` },
      { label: "Data depth", value: meta?.dataAvailability?.propertyData === false ? "Manual / limited" : "Property data available" },
    ],
    strengths: [
      ...(cashFlow > 0 ? ["The reviewed assumptions produce positive monthly cash flow after debt service."] : []),
      ...(evidence?.compsUsed ? [`The rent estimate has ${evidence.compsUsed} usable nearby rent signal${Number(evidence.compsUsed) === 1 ? "" : "s"} after filtering.`] : meta?.compsCount ? ["The rent estimate has some nearby rent signal support."] : []),
      ...(meta?.zestimate || meta?.price ? ["A value signal is available, so rent-to-value and cap-rate checks are more meaningful."] : []),
    ],
    risks: [
      ...(cashFlow < 0 ? ["The deal is negative on monthly cash flow with the current assumptions."] : []),
      ...(Array.isArray(evidence?.warnings) ? evidence.warnings.slice(0, 2) : []),
      ...(!meta?.marketSignals?.schools ? ["School quality was not returned by the property data source; verify schools separately before making an investment decision."] : []),
      ...(!meta?.marketSignals?.crime ? ["Crime/safety data was not returned by the property data source; verify public safety context separately."] : []),
      "AI analysis is informational and should be checked against current local comps, listing notes, lender terms, taxes, insurance, and inspection findings.",
    ],
    nextSteps: [
      "Verify current rents with active listings and recently leased units near the property.",
      "Check school boundaries, crime/safety data, local permits, flood/fire risk, and neighborhood trend data from primary sources.",
      "Stress-test the deal by lowering rent, increasing vacancy, and raising repairs/insurance before deciding.",
    ],
    areaInsights: [
      marketBits.length
        ? `The property data source returned these area/property signals: ${marketBits.join("; ")}.`
        : "The property data source did not return enough area detail for a confident neighborhood read.",
      "When schools, crime, walkability, employer access, or neighborhood appreciation data is missing, treat the location upside/downside as unverified.",
    ],
    assumptions: "Fallback summary generated without a live OpenAI response. It uses the submitted RentMax cash-flow assumptions and any provided property metadata.",
  };
};

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "analyze-report");

  if (req.method !== "POST") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }
  if (!requireAllowedOrigin(req, res, ctx)) {
    return undefined;
  }

  try {
    const body = parseJsonObjectBody(req);
    if (body == null) {
      return sendError(res, ctx, 400, "INVALID_JSON", "Invalid JSON body.");
    }
    if (JSON.stringify(body).length > MAX_ANALYSIS_PAYLOAD_CHARS) {
      return sendError(res, ctx, 413, "PAYLOAD_TOO_LARGE", "Analysis payload is too large.");
    }

    const values = body?.values && typeof body.values === "object" ? body.values : {};
    const calc = body?.calc && typeof body.calc === "object" ? body.calc : {};
    const meta = body?.meta && typeof body.meta === "object" ? body.meta : {};
    const warnings = Array.isArray(body?.warnings) ? body.warnings.filter(Boolean).slice(0, 12) : [];

    if (!openai) {
      return sendSuccess(res, ctx, { analysis: getFallbackSummary(values, calc, meta), fallback: true });
    }

    const prompt = `
You are RentMax AI, an analytical rental-property underwriter.
Write a longer, useful investment analysis from the reviewed numbers and property data below.

Return strict JSON only with these keys:
dealSummary: 2-4 detailed paragraphs in one string. Say whether this looks like a good deal, weak deal, or borderline deal based on the provided cash flow assumptions. Explain why.
keyMetrics: array of { "label": string, "value": string } with 5-8 important metrics.
strengths: string[] with concrete upside signals from the numbers or provided property/market data.
risks: string[] with concrete risks from the numbers, missing data, property signals, or market context.
areaInsights: string[] with neighborhood/area commentary only from supplied data. Discuss schools, crime/safety, walkability, demand, neighborhood, appreciation, or home-value trend only if supplied. If not supplied, say it is not available and should be verified separately.
nextSteps: string[] with practical diligence steps.
assumptions: string explaining what data was used and what was unavailable.

Rules:
- Do not invent schools, crime, safety, neighborhood reputation, appreciation, or local facts.
- If the data says a city/neighborhood name, you may mention it as a location label, but do not claim it is good/bad unless supporting data is provided.
- Be direct about the deal quality from cash flow, cap rate, cash-on-cash, gross yield, break-even rent, expenses, and financing.
- Make the analysis specific, not generic. Use the given numbers.
- Use rentEvidence when present as the primary rent support summary. Treat HUD and Census as benchmarks/context, not as exact property rent.
- This is informational, not financial/legal/tax advice.

Reviewed inputs:
${JSON.stringify(compact(values), null, 2)}

Calculated metrics:
${JSON.stringify(compact(calc), null, 2)}

Property and market metadata:
${JSON.stringify(compact(meta), null, 2)}

Validation warnings:
${JSON.stringify(warnings, null, 2)}
    `.trim();

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: prompt,
      temperature: 0.25,
      max_output_tokens: 1200,
    });

    const text = String(response.output_text || "").trim();
    let analysis = null;
    try {
      analysis = JSON.parse(text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim());
    } catch {
      analysis = { ...getFallbackSummary(values, calc, meta), dealSummary: text || getFallbackSummary(values, calc, meta).dealSummary };
    }

    return sendSuccess(res, ctx, { analysis, fallback: false });
  } catch (error) {
    ctx.log("error", "Report analysis failed", { error: error?.message || String(error) });
    const body = parseJsonObjectBody(req) || {};
    return sendSuccess(res, ctx, {
      analysis: getFallbackSummary(body.values || {}, body.calc || {}, body.meta || {}),
      fallback: true,
      warning: "AI analysis service was unavailable, so RentMax used the local fallback analysis.",
    });
  }
}
