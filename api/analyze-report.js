import OpenAI from "openai";
import { beginRequest, parseJsonObjectBody, requireAllowedOrigin, sendError, sendSuccess } from "../server/request.js";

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

const OPTIONAL_MARKET_TOPIC_RE = /\b(schools?|crime|safety|public safety|walkability|walk score|transit|neighborhood|area detail|market context|location upside|appreciation|home[- ]?value|rent estimate|rental comps?|rent comps?|comparable rent|property data source|data source)\b/i;
const DATA_ABSENCE_RE = /\b(not returned|did not return|not available|unavailable|missing|not supplied|not provided|unverified|verify .*separately|checked separately|not enough .*detail|not enough .*context|no (?:detailed|reliable|separate|enough)? ?(?:market|area|rent|value|school|crime|safety|property|data))/i;

const isMissingOptionalDataComment = (value) => {
  const text = String(value || "").trim();
  return OPTIONAL_MARKET_TOPIC_RE.test(text) && DATA_ABSENCE_RE.test(text);
};

const mentionsUnsupportedMarketTopic = (value, meta = {}) => {
  const text = String(value || "");
  const signals = meta?.marketSignals || {};
  if (!signals.schools && /\bschools?\b/i.test(text)) {
    return true;
  }
  if (!signals.crime && /\b(crime|safety|public safety)\b/i.test(text)) {
    return true;
  }
  return false;
};

const filterMissingOptionalDataComments = (items, meta = {}) => (
  Array.isArray(items)
    ? items.filter((item) => !isMissingOptionalDataComment(item) && !mentionsUnsupportedMarketTopic(item, meta))
    : []
);

const removeMissingOptionalDataSentences = (value) => {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  return sentences
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence && !isMissingOptionalDataComment(sentence))
    .join(" ");
};

const sanitizeAnalysisPayload = (payload = {}, meta = {}) => ({
  ...payload,
  dealSummary: removeMissingOptionalDataSentences(payload.dealSummary || payload.summary || ""),
  strengths: filterMissingOptionalDataComments(payload.strengths, meta),
  risks: filterMissingOptionalDataComments(payload.risks, meta),
  areaInsights: filterMissingOptionalDataComments(payload.areaInsights, meta),
  nextSteps: filterMissingOptionalDataComments(payload.nextSteps, meta),
});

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
  const nextSteps = [
    "Verify current rents with active listings and recently leased units near the property.",
    ...(meta?.marketSignals?.schools ? ["Verify returned school boundaries and ratings from primary or current local sources."] : []),
    ...(meta?.marketSignals?.crime ? ["Verify returned crime/safety data from primary or current local sources."] : []),
    "Stress-test the deal by lowering rent, increasing vacancy, and raising repairs/insurance before deciding.",
  ];

  return {
    dealSummary: [
      cashFlowVerdict,
      "RentMax AI compared the rent, vacancy, management, operating expenses, other monthly costs, and debt service against the final reviewed inputs.",
      marketBits.length ? `Market context available: ${marketBits.join("; ")}.` : "",
    ].filter(Boolean).join(" "),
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
      ...(Array.isArray(evidence?.warnings) ? evidence.warnings.filter((item) => !isMissingOptionalDataComment(item)).slice(0, 2) : []),
      "AI analysis is informational and should be checked against current local comps, listing notes, lender terms, taxes, insurance, and inspection findings.",
    ],
    nextSteps,
    areaInsights: marketBits.length
      ? [`The property data source returned these area/property signals: ${marketBits.join("; ")}.`]
      : [],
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
areaInsights: string[] with neighborhood/area commentary only from supplied data. Discuss schools, crime/safety, walkability, demand, neighborhood, appreciation, or home-value trend only if supplied. If not supplied, omit that topic.
nextSteps: string[] with practical diligence steps.
assumptions: string explaining what data was used.

Rules:
- Do not invent schools, crime, safety, neighborhood reputation, appreciation, or local facts.
- Do not add bullets that only say optional market data was missing, not returned, unavailable, or should be verified separately. Omit those topics instead.
- Only include school, crime, or safety next steps if the matching school, crime, or safety signal is present in the supplied metadata.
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

    return sendSuccess(res, ctx, { analysis: sanitizeAnalysisPayload(analysis, meta), fallback: false });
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
