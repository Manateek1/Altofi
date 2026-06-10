/**
 * RentMax AI-Lite Hybrid Model
 * Zillow (RapidAPI) + optional OpenAI summary
 */

import axios from "axios";
import OpenAI from "openai";
import { beginRequest, sendError, sendSuccess } from "../server/request.js";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const DEFAULT_RAPIDAPI_HOST = "us-housing-market-data1.p.rapidapi.com";
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || DEFAULT_RAPIDAPI_HOST;
const RAPIDAPI_SEARCH_PATH =
  process.env.RAPIDAPI_SEARCH_PATH ||
  (RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com"
    ? "/search"
    : RAPIDAPI_HOST === "private-zillow.p.rapidapi.com"
      ? ""
      : "/propertyExtendedSearch");
const RAPIDAPI_PROPERTY_PATH =
  process.env.RAPIDAPI_PROPERTY_PATH ||
  (RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com"
    ? "/property"
    : RAPIDAPI_HOST === "private-zillow.p.rapidapi.com"
      ? "/pro/byaddress"
      : "");
const RAPIDAPI_ADDRESS_PARAM =
  process.env.RAPIDAPI_ADDRESS_PARAM ||
  (RAPIDAPI_HOST === "private-zillow.p.rapidapi.com" ? "propertyaddress" : "address");
const RAPIDAPI_DETAILS_DELAY_MS = Number(
  process.env.RAPIDAPI_DETAILS_DELAY_MS ||
  (RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com" ? 450 : 0)
);
const RAPIDAPI_SEARCH_TIMEOUT_MS = Number(process.env.RAPIDAPI_SEARCH_TIMEOUT_MS || 7500);
const RAPIDAPI_DETAILS_TIMEOUT_MS = Number(process.env.RAPIDAPI_DETAILS_TIMEOUT_MS || 5500);
const PUBLIC_BENCHMARK_TIMEOUT_MS = Number(process.env.PUBLIC_BENCHMARK_TIMEOUT_MS || 1800);
const RAPIDAPI_FETCH_DETAILS_MODE = process.env.RAPIDAPI_FETCH_DETAILS_MODE || "auto";
const HUD_FMR_BASE_URL = "https://www.huduser.gov/hudapi/public/fmr";
const CENSUS_GEOCODER_URL = "https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress";
const CENSUS_ACS_YEAR = process.env.CENSUS_ACS_YEAR || "2023";
const CENSUS_ACS_BASE_URL = `https://api.census.gov/data/${CENSUS_ACS_YEAR}/acs/acs5`;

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

const US_STATE_CODES = new Set([
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
  "DC",
]);
const US_STATE_NAMES = [
  "alabama", "alaska", "arizona", "arkansas", "california", "colorado",
  "connecticut", "delaware", "florida", "georgia", "hawaii", "idaho",
  "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana",
  "maine", "maryland", "massachusetts", "michigan", "minnesota",
  "mississippi", "missouri", "montana", "nebraska", "nevada",
  "new hampshire", "new jersey", "new mexico", "new york",
  "north carolina", "north dakota", "ohio", "oklahoma", "oregon",
  "pennsylvania", "rhode island", "south carolina", "south dakota",
  "tennessee", "texas", "utah", "vermont", "virginia", "washington",
  "west virginia", "wisconsin", "wyoming", "district of columbia",
];
const CANADIAN_PROVINCE_CODES = new Set(["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"]);
const CANADIAN_PROVINCE_NAMES = [
  "alberta", "british columbia", "manitoba", "new brunswick",
  "newfoundland", "newfoundland and labrador", "nova scotia", "nunavut",
  "ontario", "prince edward island", "quebec", "saskatchewan", "yukon",
];
const CANADIAN_POSTAL_RE = /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d\b/i;
const US_ZIP_RE = /\b\d{5}(?:-\d{4})?\b/;

function normalizeAddressTokens(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasPhrase(value, phrase) {
  const hay = ` ${normalizeAddressTokens(value)} `;
  const needle = ` ${normalizeAddressTokens(phrase)} `;
  return hay.includes(needle);
}

function hasAnyPhrase(value, phrases) {
  return phrases.some((phrase) => hasPhrase(value, phrase));
}

function getAddressCodeTokens(value) {
  return String(value || "")
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter(Boolean);
}

function hasCodeToken(value, codes) {
  return getAddressCodeTokens(value).some((token) => codes.has(token));
}

function hasUsAddressSignal(value) {
  return (
    US_ZIP_RE.test(String(value || "")) ||
    hasCodeToken(value, US_STATE_CODES) ||
    hasAnyPhrase(value, US_STATE_NAMES) ||
    hasPhrase(value, "united states") ||
    hasPhrase(value, "usa") ||
    hasPhrase(value, "u s")
  );
}

function hasCanadianAddressSignal(value) {
  const text = String(value || "");
  const hasProvinceCode = hasCodeToken(text, CANADIAN_PROVINCE_CODES);
  return (
    CANADIAN_POSTAL_RE.test(text) ||
    hasPhrase(text, "canada") ||
    hasAnyPhrase(text, CANADIAN_PROVINCE_NAMES) ||
    (hasProvinceCode && !US_ZIP_RE.test(text) && !hasCodeToken(text, US_STATE_CODES))
  );
}

function validateSupportedAddress(address) {
  if (hasCanadianAddressSignal(address)) {
    return "RentMax AI autofill currently supports U.S. addresses only.";
  }
  if (!hasUsAddressSignal(address)) {
    return "RentMax AI autofill currently supports U.S. addresses only. Add a U.S. state or ZIP code and try again.";
  }
  return "";
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestWithRetry(config, options = {}) {
  const retries = Number.isFinite(options.retries) ? options.retries : 2;
  const baseDelayMs = Number.isFinite(options.baseDelayMs) ? options.baseDelayMs : 600;
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await axios.request(config);
    } catch (error) {
      lastError = error;
      const status = error?.response?.status;
      if (status !== 429 && status !== 503 && status !== 502) {
        break;
      }
      if (attempt >= retries) break;
      const backoff = baseDelayMs * Math.pow(2, attempt);
      const jitter = Math.round(Math.random() * 150);
      await sleep(backoff + jitter);
    }
  }
  throw lastError;
}

const STREET_SUFFIXES = {
  street: "st",
  st: "st",
  avenue: "ave",
  ave: "ave",
  road: "rd",
  rd: "rd",
  drive: "dr",
  dr: "dr",
  lane: "ln",
  ln: "ln",
  court: "ct",
  ct: "ct",
  boulevard: "blvd",
  blvd: "blvd",
  circle: "cir",
  cir: "cir",
  terrace: "ter",
  ter: "ter",
  place: "pl",
  pl: "pl",
  parkway: "pkwy",
  pkwy: "pkwy",
  highway: "hwy",
  hwy: "hwy",
  way: "way",
  trail: "trl",
  trl: "trl",
  square: "sq",
  sq: "sq",
  alley: "aly",
  aly: "aly",
  expressway: "expy",
  expy: "expy",
  loop: "loop",
};

const DIRECTIONALS = {
  north: "n",
  n: "n",
  south: "s",
  s: "s",
  east: "e",
  e: "e",
  west: "w",
  w: "w",
  northeast: "ne",
  ne: "ne",
  northwest: "nw",
  nw: "nw",
  southeast: "se",
  se: "se",
  southwest: "sw",
  sw: "sw",
};

function normalizeStreetName(raw) {
  const cleaned = normalizeAddress(raw);
  if (!cleaned) return "";
  const tokens = cleaned.split(" ");
  if (!tokens.length) return "";
  const first = tokens[0];
  if (DIRECTIONALS[first]) tokens[0] = DIRECTIONALS[first];
  const last = tokens[tokens.length - 1];
  if (STREET_SUFFIXES[last]) tokens[tokens.length - 1] = STREET_SUFFIXES[last];
  return tokens.join(" ");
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

function parseAddressParts(raw) {
  const text = String(raw || "").trim();
  const zipMatch = text.match(/\b\d{5}(?:-\d{4})?\b/);
  const zip = zipMatch ? zipMatch[0] : "";
  const stateZipMatch = text.match(/,\s*([A-Z]{2})\s*\d{5}(?:-\d{4})?\b/);
  const stateMatch = stateZipMatch || text.match(/\b[A-Z]{2}\b/);
  const stateRaw = stateMatch ? stateMatch[1] || stateMatch[0] : "";
  const state = stateRaw ? stateRaw.toUpperCase() : "";
  const cityMatch = text.split(",").map((part) => part.trim()).filter(Boolean);
  const city = cityMatch.length >= 2 ? cityMatch[cityMatch.length - 2] : "";
  const houseMatch = text.match(/^\s*(\d+)\s+/);
  const house = houseMatch ? houseMatch[1] : "";
  const streetRaw = text.replace(/^\s*\d+\s+/, "").split(",")[0] || "";
  const street = streetRaw.trim();
  return { house, street, city, state, zip, raw: text };
}

function addressFromUrl(url) {
  const raw = String(url || "");
  if (!raw) return "";
  const match = raw.match(/\/homedetails\/([^/]+)\/\d+_zpid/i);
  if (!match) return "";
  const decoded = decodeURIComponent(match[1]).replace(/-/g, " ").trim();
  return decoded;
}

function getPropertyAddress(property) {
  const addressObj = typeof property?.address === "object" && property?.address ? property.address : null;
  const address =
    (addressObj ? addressObj.streetAddress || addressObj.street || addressObj.line1 : "") ||
    property?.address ||
    property?.streetAddress ||
    property?.address?.streetAddress ||
    property?.address?.street ||
    property?.property?.address ||
    property?.hdpData?.homeInfo?.streetAddress ||
    property?.hdpData?.homeInfo?.address ||
    addressFromUrl(property?.detailUrl) ||
    addressFromUrl(property?.property_url) ||
    "";
  const city =
    (addressObj ? addressObj.city : "") ||
    property?.city ||
    property?.address?.city ||
    property?.property?.city ||
    property?.hdpData?.homeInfo?.city ||
    "";
  const state =
    (addressObj ? addressObj.state : "") ||
    property?.state ||
    property?.address?.state ||
    property?.property?.state ||
    property?.hdpData?.homeInfo?.state ||
    "";
  const zip =
    (addressObj ? addressObj.zipcode || addressObj.zip : "") ||
    property?.zipcode ||
    property?.zip ||
    property?.address?.zipcode ||
    property?.address?.zip ||
    property?.property?.zipcode ||
    property?.hdpData?.homeInfo?.zipcode ||
    "";
  const parts = [address, city, state, zip].filter(Boolean);
  return parts.join(", ").trim();
}

function scoreMatch(target, candidateRaw) {
  if (!candidateRaw) return 0;
  const candidate = parseAddressParts(candidateRaw);
  const targetNorm = normalizeAddress(target.raw);
  const candidateNorm = normalizeAddress(candidate.raw);
  if (candidateNorm === targetNorm) return 12;

  let score = 0;
  if (target.house && candidate.house && target.house === candidate.house) score += 5;
  if (target.street && candidate.street && normalizeAddress(target.street) === normalizeAddress(candidate.street)) score += 3;
  if (target.city && candidate.city && normalizeAddress(target.city) === normalizeAddress(candidate.city)) score += 2;
  if (target.state && candidate.state && target.state.toUpperCase() === candidate.state.toUpperCase()) score += 1;
  if (target.zip && candidate.zip && target.zip === candidate.zip) score += 3;
  if (candidateNorm.startsWith(targetNorm) || targetNorm.startsWith(candidateNorm)) score += 2;
  return score;
}

function isExactAddressMatch(target, candidate) {
  const targetKey = [
    target.house,
    normalizeStreetName(target.street),
    normalizeAddress(target.city),
    normalizeAddress(target.state),
    target.zip,
  ]
    .filter(Boolean)
    .join(" ");
  const candidateKey = [
    candidate.house,
    normalizeStreetName(candidate.street),
    normalizeAddress(candidate.city),
    normalizeAddress(candidate.state),
    candidate.zip,
  ]
    .filter(Boolean)
    .join(" ");
  return Boolean(targetKey && candidateKey && targetKey === candidateKey);
}

function isStrongStreetMatch(target, candidate) {
  if (!target.house || !candidate.house) return false;
  if (target.house !== candidate.house) return false;
  if (!target.street || !candidate.street) return false;
  const targetStreet = normalizeStreetName(target.street);
  const candidateStreet = normalizeStreetName(candidate.street);
  if (!targetStreet || !candidateStreet) return false;
  if (targetStreet === candidateStreet) return true;
  return targetStreet.startsWith(candidateStreet) || candidateStreet.startsWith(targetStreet);
}

function pickBestMatch(list, address) {
  if (!Array.isArray(list) || !list.length) return null;
  if (!address) return list[0];
  const target = parseAddressParts(address);
  const hasStreetAddress = Boolean(target.house && target.street);
  if (hasStreetAddress) {
    const strongMatches = list
      .map((item) => {
        const candidateAddress = getPropertyAddress(item) || item?.address || "";
        const candidate = parseAddressParts(candidateAddress);
        return { item, candidate, candidateAddress };
      })
      .filter(({ candidate }) => isExactAddressMatch(target, candidate) || isStrongStreetMatch(target, candidate));
    if (strongMatches.length) {
      let best = null;
      let bestScore = -1;
      for (const entry of strongMatches) {
        const score = scoreMatch(target, entry.candidateAddress);
        if (score > bestScore) {
          bestScore = score;
          best = entry.item;
        }
      }
      return best;
    }
    return null;
  }
  let best = null;
  let bestScore = -1;
  for (const item of list) {
    const candidateAddress = getPropertyAddress(item) || item?.address || "";
    const score = scoreMatch(target, candidateAddress);
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return bestScore >= 7 ? best : null;
}

function extractScalar(value) {
  if (value == null) return null;
  if (typeof value === "number" || typeof value === "string") return value;
  if (typeof value === "object") {
    const keys = ["value", "amount", "estimate", "price", "priceValue", "rent", "zestimate", "rentZestimate"];
    for (const key of keys) {
      if (value[key] != null) return extractScalar(value[key]);
    }
  }
  return null;
}

function extractNumber(value) {
  const raw = extractScalar(value);
  if (raw == null) return null;
  const num = Number(String(raw).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) ? num : null;
}

const CENSUS_SUPPRESSED_VALUES = new Set([
  -222222222,
  -333333333,
  -666666666,
  -888888888,
  -999999999,
]);

function cleanCensusEstimate(value, { allowZero = true, max = null } = {}) {
  const num = extractNumber(value);
  if (!Number.isFinite(num)) {
    return null;
  }
  if (CENSUS_SUPPRESSED_VALUES.has(Math.trunc(num)) || num <= -100000000) {
    return null;
  }
  if (allowZero ? num < 0 : num <= 0) {
    return null;
  }
  if (Number.isFinite(max) && num > max) {
    return null;
  }
  return num;
}

function extractString(...values) {
  for (const value of values) {
    if (value == null) continue;
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return "";
}

function extractArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  const candidates = [
    data.props,
    data.results,
    data.list,
    data.items,
    data.data,
    data.homes,
    data.properties,
  ];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
  }
  if (Array.isArray(data?.data?.results)) return data.data.results;
  if (Array.isArray(data?.data?.items)) return data.data.items;
  if (Array.isArray(data?.data?.props)) return data.data.props;
  return [];
}

function compactForAi(value, depth = 0) {
  if (depth > 3) return null;
  if (Array.isArray(value)) return value.filter(Boolean).slice(0, 12).map((item) => compactForAi(item, depth + 1));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && v.length === 0))
      .slice(0, 45)
      .map(([key, v]) => [key, compactForAi(v, depth + 1)])
      .filter(([, v]) => v != null)
  );
}

function mergePropertyLists(...lists) {
  const out = [];
  const seen = new Set();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      const key = extractZpid(item) || getPropertyAddress(item) || JSON.stringify(item).slice(0, 140);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

function medianRentFromProps(props) {
  const rents = (props || [])
    .map((p) => extractNumber(p?.rentZestimate ?? p?.rentEstimate ?? p?.rentalZestimate ?? p?.rent))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
  if (!rents.length) return null;
  const mid = Math.floor(rents.length / 2);
  return rents.length % 2 ? rents[mid] : Math.round((rents[mid - 1] + rents[mid]) / 2);
}

function percentile(sortedValues, pct) {
  if (!sortedValues.length) return null;
  const index = (sortedValues.length - 1) * pct;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sortedValues[lower];
  return Math.round(sortedValues[lower] + (sortedValues[upper] - sortedValues[lower]) * (index - lower));
}

function normalizeHomeType(value) {
  const text = String(value || "").toLowerCase();
  if (!text) return "";
  if (/single|sfh|house/.test(text)) return "single-family";
  if (/town/.test(text)) return "townhouse";
  if (/condo/.test(text)) return "condo";
  if (/multi|duplex|triplex|fourplex/.test(text)) return "multi-family";
  if (/apartment|apt/.test(text)) return "apartment";
  return text.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getListingStatus(item) {
  return extractString(
    item?.listingStatus,
    item?.homeStatus,
    item?.status,
    item?.listingStatusType,
    item?.statusType,
    item?.hdpData?.homeInfo?.homeStatus,
    item?.property?.homeStatus
  );
}

function isRentalListing(item) {
  const status = getListingStatus(item).toLowerCase();
  const detail = extractString(item?.detailUrl, item?.property_url, item?.hdpUrl).toLowerCase();
  return /rent|for_rent|for rent/.test(status) || /\/rentals?\//.test(detail) || item?.isRental === true;
}

function extractRentSignal(item) {
  const rental = isRentalListing(item);
  return extractNumber(
    item?.rentZestimate ??
    item?.rentEstimate ??
    item?.rentalZestimate ??
    item?.monthlyRent ??
    item?.rent ??
    item?.priceForHDP ??
    (rental ? item?.price : null)
  );
}

function getComparableMeta(item) {
  const base = item?.property || item?.hdpData?.homeInfo || item;
  const address = getPropertyAddress(item);
  const parts = parseAddressParts(address);
  return {
    address,
    parts,
    rent: extractRentSignal(base) ?? extractRentSignal(item),
    beds: extractNumber(base?.bedrooms ?? base?.beds ?? item?.bedrooms ?? item?.beds),
    baths: extractNumber(base?.bathrooms ?? base?.baths ?? item?.bathrooms ?? item?.baths),
    sqft: extractNumber(
      base?.livingArea ??
      base?.livingAreaValue ??
      base?.livingAreaSqFt ??
      base?.area ??
      base?.sqft ??
      base?.squareFeet ??
      item?.livingArea ??
      item?.livingAreaValue ??
      item?.area
    ),
    homeType: normalizeHomeType(base?.homeType ?? base?.propertyType ?? base?.propertyTypeDimension ?? item?.homeType ?? item?.propertyType),
    status: getListingStatus(base) || getListingStatus(item),
    rental: isRentalListing(base) || isRentalListing(item),
    daysOnMarket: extractNumber(base?.daysOnZillow ?? base?.timeOnZillow ?? base?.daysOnMarket ?? item?.daysOnZillow ?? item?.daysOnMarket),
    zpid: extractZpid(item),
  };
}

function scoreComparable(target, comp) {
  let score = 35;
  const reasons = [];
  if (comp.rental) {
    score += 18;
    reasons.push("active rental signal");
  }
  if (Number.isFinite(target.beds) && Number.isFinite(comp.beds)) {
    const diff = Math.abs(target.beds - comp.beds);
    if (diff === 0) {
      score += 18;
      reasons.push("same bed count");
    } else if (diff === 1) {
      score += 7;
    } else {
      score -= 10;
    }
  }
  if (Number.isFinite(target.sqft) && target.sqft > 0 && Number.isFinite(comp.sqft) && comp.sqft > 0) {
    const diffPct = Math.abs(comp.sqft - target.sqft) / target.sqft;
    if (diffPct <= 0.2) {
      score += 16;
      reasons.push("similar square footage");
    } else if (diffPct <= 0.35) {
      score += 8;
    } else if (diffPct > 0.65) {
      score -= 10;
    }
  }
  if (target.homeType && comp.homeType) {
    if (target.homeType === comp.homeType) {
      score += 10;
      reasons.push("same property type");
    } else {
      score -= 5;
    }
  }
  if (target.parts?.zip && comp.parts?.zip && target.parts.zip === comp.parts.zip) {
    score += 10;
    reasons.push("same ZIP");
  } else if (target.parts?.city && comp.parts?.city && normalizeAddress(target.parts.city) === normalizeAddress(comp.parts.city)) {
    score += 6;
    reasons.push("same city");
  }
  if (/sale|sold/i.test(comp.status || "") && !comp.rental) score -= 8;
  if (Number.isFinite(comp.daysOnMarket) && comp.daysOnMarket > 120) score -= 4;
  return { score: Math.max(0, Math.min(100, Math.round(score))), reasons };
}

function buildRentEvidence({ address, normalized, property, props, benchmarks }) {
  const targetParts = parseAddressParts(address);
  const propertyMeta = getComparableMeta(property || {});
  const target = {
    beds: normalized?.beds ?? propertyMeta.beds,
    baths: normalized?.baths ?? propertyMeta.baths,
    sqft: normalized?.sqft ?? propertyMeta.sqft,
    homeType: propertyMeta.homeType,
    parts: targetParts,
  };
  const subjectRent = normalized?.estRent ?? extractRentSignal(property || {});
  const rawSignals = (props || [])
    .map((item) => getComparableMeta(item))
    .filter((comp) => Number.isFinite(comp.rent) && comp.rent >= 300 && comp.rent <= 20000)
    .map((comp) => {
      const fit = scoreComparable(target, comp);
      return { ...comp, fitScore: fit.score, fitReasons: fit.reasons };
    })
    .sort((a, b) => b.fitScore - a.fitScore);

  const eligible = rawSignals.filter((comp) => comp.fitScore >= 42);
  const candidatePool = eligible.length ? eligible : rawSignals.slice(0, 8);
  const preliminaryRents = candidatePool.map((comp) => comp.rent).sort((a, b) => a - b);
  const preliminaryMedian = percentile(preliminaryRents, 0.5);
  const filtered = preliminaryMedian && candidatePool.length >= 4
    ? candidatePool.filter((comp) => comp.rent >= preliminaryMedian * 0.55 && comp.rent <= preliminaryMedian * 1.65)
    : candidatePool;
  const rentValues = filtered.map((comp) => comp.rent).sort((a, b) => a - b);
  const compMedian = percentile(rentValues, 0.5);
  let suggestedRent = compMedian || subjectRent || null;
  const warnings = [];
  const adjustments = [];

  if (compMedian && subjectRent) {
    const deltaPct = Math.abs(compMedian - subjectRent) / Math.max(compMedian, subjectRent);
    if (deltaPct <= 0.15) {
      suggestedRent = Math.round(compMedian * 0.7 + subjectRent * 0.3);
      adjustments.push("Blended nearby rent signals with the returned rent estimate because they were aligned.");
    } else {
      suggestedRent = filtered.length >= 3 ? compMedian : subjectRent;
      warnings.push("Nearby rent signals and the returned rent estimate disagree; verify current listings before relying on the rent.");
    }
  } else if (compMedian) {
    adjustments.push("Suggested rent is based on filtered nearby rent signals.");
  } else if (subjectRent) {
    adjustments.push("Suggested rent is based on the returned property rent estimate because comparable rental signals were limited.");
  }

  if (!suggestedRent) return null;

  const spreadPct = rentValues.length >= 2
    ? (Math.max(...rentValues) - Math.min(...rentValues)) / suggestedRent
    : 0.22;
  const rentLow = rentValues.length >= 4
    ? percentile(rentValues, 0.25)
    : Math.round(suggestedRent * (filtered.length >= 2 ? 0.9 : 0.85));
  const rentHigh = rentValues.length >= 4
    ? percentile(rentValues, 0.75)
    : Math.round(suggestedRent * (filtered.length >= 2 ? 1.1 : 1.15));
  if (filtered.length < 3) warnings.push("Rent confidence is limited because fewer than three usable comparable rent signals were found.");
  if (spreadPct > 0.35) warnings.push("Comparable rent signals have a wide spread, so the suggested rent should be verified manually.");

  const hudRent = benchmarks?.hud?.rent || null;
  if (hudRent && suggestedRent > hudRent * 1.75) {
    warnings.push("Suggested rent is far above the HUD fair-market benchmark; this may be normal for higher-end units but should be verified.");
  } else if (hudRent && suggestedRent < hudRent * 0.75) {
    warnings.push("Suggested rent is below the HUD fair-market benchmark; check whether the unit condition, location, or size explains the gap.");
  }

  const avgFit = filtered.length
    ? filtered.reduce((sum, comp) => sum + comp.fitScore, 0) / filtered.length
    : 0;
  let confidenceScore = 24;
  confidenceScore += Math.min(filtered.length, 6) * 7;
  confidenceScore += Math.round(avgFit * 0.25);
  if (Number.isFinite(target.beds)) confidenceScore += 5;
  if (Number.isFinite(target.sqft) && target.sqft > 0) confidenceScore += 5;
  if (hudRent) confidenceScore += 4;
  if (benchmarks?.census?.medianGrossRent) confidenceScore += 3;
  if (spreadPct > 0.35) confidenceScore -= 12;
  if (!filtered.length && subjectRent) confidenceScore = Math.min(confidenceScore, 38);
  confidenceScore = Math.max(10, Math.min(92, confidenceScore));
  const confidenceLevel = confidenceScore >= 70 ? "High" : confidenceScore >= 45 ? "Medium" : "Low";

  const sources = [
    ...(filtered.length ? ["Zillow/RapidAPI nearby rent signals"] : []),
    ...(subjectRent ? ["Zillow/RapidAPI returned rent estimate"] : []),
    ...(hudRent ? ["HUD Fair Market Rent benchmark"] : []),
    ...(benchmarks?.census?.medianGrossRent ? ["Census ACS area rent context"] : []),
  ];

  return {
    suggestedRent: Math.round(suggestedRent),
    rentLow: Math.round(Math.min(rentLow || suggestedRent, suggestedRent)),
    rentMid: Math.round(suggestedRent),
    rentHigh: Math.round(Math.max(rentHigh || suggestedRent, suggestedRent)),
    confidenceLevel,
    confidenceScore,
    compsUsed: filtered.length,
    compsAvailable: rawSignals.length,
    sources,
    adjustments,
    warnings,
    benchmarks: {
      hud: benchmarks?.hud || null,
      census: benchmarks?.census || null,
    },
  };
}

function extractZpid(item) {
  if (!item) return null;
  const candidate =
    item.zpid ??
    item.zpidId ??
    item.propertyId ??
    item.property_id ??
    item.id ??
    item?.property?.zpid ??
    item?.hdpData?.homeInfo?.zpid ??
    item?.homeInfo?.zpid ??
    item?.propertyDetails?.zpid ??
    null;
  if (candidate == null) return null;
  const value = String(candidate).trim();
  return value ? value : null;
}

function unwrapPropertyDetails(data) {
  if (!data || typeof data !== "object") return null;
  if (data.propertyDetails && typeof data.propertyDetails === "object") return data.propertyDetails;
  if (data.data?.propertyDetails && typeof data.data.propertyDetails === "object") return data.data.propertyDetails;
  if (data.property && typeof data.property === "object") return data.property;
  if (data.data?.property && typeof data.data.property === "object") return data.data.property;
  if (data.data && typeof data.data === "object" && data.data.address) return data.data;
  if (data.address && typeof data.address === "object") return data;
  return null;
}

function normalizeEstimate(property) {
  const base =
    property?.property ||
    property?.hdpData?.homeInfo ||
    property;

  const beds = extractNumber(
    base?.bedrooms ?? base?.beds ?? base?.bed ?? property?.bedrooms ?? property?.beds ?? property?.bed
  );
  const baths = extractNumber(
    base?.bathrooms ?? base?.baths ?? base?.bath ?? property?.bathrooms ?? property?.baths ?? property?.bath
  );
  const sqft = extractNumber(
    base?.livingArea ??
    base?.livingAreaValue ??
    base?.livingAreaSqFt ??
    base?.area ??
    base?.sqft ??
    base?.squareFeet ??
    property?.livingArea ??
    property?.livingAreaValue ??
    property?.livingAreaSqFt ??
    property?.area
  );
  const estRent = extractNumber(
    base?.rentZestimate ??
    base?.rentEstimate ??
    base?.rentalZestimate ??
    property?.rentZestimate ??
    property?.rentEstimate ??
    property?.rentalZestimate
  );
  const price = extractNumber(
    base?.price ?? base?.zestimate ?? property?.price ?? property?.zestimate
  );

  return { beds, baths, sqft, estRent, price };
}

function hasCoreAutofillData(property) {
  const normalized = normalizeEstimate(property || {});
  const hasSpecs = [normalized.beds, normalized.baths, normalized.sqft]
    .some((value) => value != null && String(value).trim() !== "");
  const hasRentOrPrice = [normalized.estRent, normalized.price]
    .some((value) => value != null && String(value).trim() !== "");
  return hasSpecs && hasRentOrPrice;
}

function shouldFetchPropertyDetails(property) {
  if (RAPIDAPI_FETCH_DETAILS_MODE === "always") {
    return true;
  }
  if (RAPIDAPI_FETCH_DETAILS_MODE === "never") {
    return false;
  }
  return !hasCoreAutofillData(property);
}

function pickHudBedroomKey(beds) {
  const rounded = Math.round(Number(beds || 0));
  if (rounded <= 0) return "Efficiency";
  if (rounded === 1) return "One-Bedroom";
  if (rounded === 2) return "Two-Bedroom";
  if (rounded === 3) return "Three-Bedroom";
  return "Four-Bedroom";
}

function pickGeography(geographies, key) {
  const items = geographies?.[key];
  return Array.isArray(items) && items.length ? items[0] : null;
}

async function fetchCensusGeography(address, ctx) {
  try {
    const response = await requestWithRetry(
      {
        method: "GET",
        url: CENSUS_GEOCODER_URL,
        timeout: PUBLIC_BENCHMARK_TIMEOUT_MS,
        params: {
          address,
          benchmark: "Public_AR_Current",
          vintage: "Current_Current",
          format: "json",
        },
      },
      { retries: 0, baseDelayMs: 350 }
    );
    const match = response?.data?.result?.addressMatches?.[0];
    if (!match) return null;
    const geographies = match.geographies || {};
    const county = pickGeography(geographies, "Counties");
    const tract = pickGeography(geographies, "Census Tracts");
    return {
      matchedAddress: match.matchedAddress || "",
      coordinates: match.coordinates || null,
      state: county?.STATE || tract?.STATE || "",
      county: county?.COUNTY || tract?.COUNTY || "",
      countyName: county?.NAME || "",
      tract: tract?.TRACT || "",
      tractName: tract?.NAME || "",
    };
  } catch (error) {
    ctx.log("warn", "Census geocoder failed", { status: error?.response?.status || null });
    return null;
  }
}

async function fetchHudBenchmark({ address, beds, ctx, geo }) {
  if (!process.env.HUD_USER_API_KEY) return { benchmark: null, warning: null };
  const geography = geo || await fetchCensusGeography(address, ctx);
  if (!geography?.state || !geography?.county) {
    return {
      benchmark: null,
      warning: {
        code: "HUD_FMR_UNAVAILABLE",
        message: "HUD fair-market rent benchmark was unavailable because the address could not be matched to a county.",
      },
    };
  }
  const entityId = `${geography.state}${geography.county}99999`;
  try {
    const response = await requestWithRetry(
      {
        method: "GET",
        url: `${HUD_FMR_BASE_URL}/data/${entityId}`,
        timeout: PUBLIC_BENCHMARK_TIMEOUT_MS,
        headers: {
          Authorization: `Bearer ${process.env.HUD_USER_API_KEY}`,
          Accept: "application/json",
        },
      },
      { retries: 0, baseDelayMs: 450 }
    );
    const data = response?.data?.data || null;
    const bedroomKey = pickHudBedroomKey(beds);
    const rent = extractNumber(data?.basicdata?.[bedroomKey]);
    if (!rent) {
      return {
        benchmark: null,
        warning: {
          code: "HUD_FMR_UNAVAILABLE",
          message: "HUD fair-market rent benchmark did not return a usable rent for this bedroom count.",
        },
      };
    }
    return {
      benchmark: {
        rent,
        bedroomKey,
        year: extractString(data?.basicdata?.year),
        countyName: data?.county_name || geography.countyName || "",
        metroName: data?.metro_name || "",
        entityId,
        source: "HUD Fair Market Rent",
      },
      warning: null,
    };
  } catch (error) {
    return {
      benchmark: null,
      warning: {
        code: "HUD_FMR_FAILED",
        message: "HUD fair-market rent benchmark could not be loaded, so the estimate used available property data only.",
        status: error?.response?.status || null,
      },
    };
  }
}

async function fetchCensusBenchmark({ address, ctx, geo }) {
  if (!process.env.CENSUS_API_KEY) return { benchmark: null, warning: null };
  const geography = geo || await fetchCensusGeography(address, ctx);
  if (!geography?.state || !geography?.county) {
    return {
      benchmark: null,
      warning: {
        code: "CENSUS_CONTEXT_UNAVAILABLE",
        message: "Census rent context was unavailable because the address could not be matched to a county or tract.",
      },
    };
  }
  const variables = [
    "NAME",
    "B25064_001E",
    "B25003_001E",
    "B25003_003E",
    "B25002_001E",
    "B25002_003E",
    "B19013_001E",
  ];
  const params = {
    get: variables.join(","),
    key: process.env.CENSUS_API_KEY,
  };
  if (geography.tract) {
    params.for = `tract:${geography.tract}`;
    params.in = `state:${geography.state} county:${geography.county}`;
  } else {
    params.for = `county:${geography.county}`;
    params.in = `state:${geography.state}`;
  }
  try {
    const response = await requestWithRetry(
      {
        method: "GET",
        url: CENSUS_ACS_BASE_URL,
        timeout: PUBLIC_BENCHMARK_TIMEOUT_MS,
        params,
      },
      { retries: 0, baseDelayMs: 450 }
    );
    const rows = Array.isArray(response?.data) ? response.data : [];
    const header = rows[0] || [];
    const values = rows[1] || [];
    const row = Object.fromEntries(header.map((key, index) => [key, values[index]]));
    const medianGrossRent = cleanCensusEstimate(row.B25064_001E, { allowZero: false, max: 50000 });
    const medianHouseholdIncome = cleanCensusEstimate(row.B19013_001E, { allowZero: false });
    const occupied = cleanCensusEstimate(row.B25003_001E);
    const renterOccupied = cleanCensusEstimate(row.B25003_003E);
    const totalUnits = cleanCensusEstimate(row.B25002_001E);
    const vacantUnits = cleanCensusEstimate(row.B25002_003E);
    const renterSharePct = occupied > 0 && renterOccupied !== null
      ? Math.round((renterOccupied / occupied) * 1000) / 10
      : null;
    const vacancyPct = totalUnits > 0 && vacantUnits !== null
      ? Math.round((vacantUnits / totalUnits) * 1000) / 10
      : null;
    return {
      benchmark: {
        name: row.NAME || geography.tractName || geography.countyName || "",
        year: CENSUS_ACS_YEAR,
        medianGrossRent,
        medianHouseholdIncome,
        renterSharePct,
        vacancyPct,
        geography: geography.tract ? "tract" : "county",
        source: "Census ACS 5-year",
      },
      warning: medianGrossRent === null
        ? {
            code: "CENSUS_MEDIAN_RENT_UNAVAILABLE",
            message: "Census ACS median gross rent was unavailable for this geography, so it was excluded from the rent context.",
          }
        : null,
    };
  } catch (error) {
    return {
      benchmark: null,
      warning: {
        code: "CENSUS_CONTEXT_FAILED",
        message: "Census rent context could not be loaded, so the estimate used available property data only.",
        status: error?.response?.status || null,
      },
    };
  }
}

async function fetchMarketBenchmarks({ address, beds, ctx }) {
  const needsGeography = Boolean(process.env.HUD_USER_API_KEY || process.env.CENSUS_API_KEY);
  const geo = needsGeography ? await fetchCensusGeography(address, ctx) : null;
  if (needsGeography && !geo) {
    return {
      benchmarks: {
        hud: null,
        census: null,
      },
      warnings: [{
        code: "PUBLIC_GEOGRAPHY_UNAVAILABLE",
        message: "Public rent benchmarks were skipped because the address could not be matched quickly to a public geography.",
      }],
    };
  }
  const [hud, census] = await Promise.all([
    fetchHudBenchmark({ address, beds, ctx, geo }),
    fetchCensusBenchmark({ address, ctx, geo }),
  ]);
  return {
    benchmarks: {
      hud: hud.benchmark,
      census: census.benchmark,
    },
    warnings: [hud.warning, census.warning].filter(Boolean),
  };
}

export default async function handler(req, res) {
  const ctx = beginRequest(req, res, "estimates");
  const { address } = req.query;
  const debug = String(req.query?.debug || "") === "1";
  const includeAi = String(req.query?.includeAi || "") === "1";

  if (!address) {
    return sendError(res, ctx, 400, "MISSING_ADDRESS", "Missing address.");
  }

  const unsupportedMessage = validateSupportedAddress(address);
  if (unsupportedMessage) {
    return sendError(res, ctx, 400, "UNSUPPORTED_COUNTRY", unsupportedMessage);
  }

  const cached = getCached(address);
  if (cached) {
    return sendSuccess(res, ctx, { ...cached, cached: true });
  }

  const forwardedFor = String(req.headers["x-forwarded-for"] || "");
  const ip = String(
    req.headers["x-real-ip"] ||
    (forwardedFor ? forwardedFor.split(",").pop() : "") ||
    req.socket?.remoteAddress ||
    "unknown"
  ).trim();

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
    "x-rapidapi-host": RAPIDAPI_HOST,
  };

  let property = null;
  let props = [];
  let directDetailAddress = null;
  const warnings = [];
  const fetchProps = async (location, statusType = "all", keywords) => {
    if (!RAPIDAPI_SEARCH_PATH) return [];
    const params = { location };
    if (RAPIDAPI_SEARCH_PATH === "/propertyExtendedSearch") {
      params.status_type = statusType;
    }
    if (RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com" && keywords) {
      params.keywords = keywords;
    }
    const response = await requestWithRetry(
      {
        method: "GET",
        url: `https://${RAPIDAPI_HOST}${RAPIDAPI_SEARCH_PATH}`,
        timeout: RAPIDAPI_SEARCH_TIMEOUT_MS,
        params,
        headers,
      },
      { retries: 1, baseDelayMs: 350 }
    );
    return extractArray(response?.data);
  };

  const fetchPropsBundle = async (location, keywords) => {
    if (!RAPIDAPI_SEARCH_PATH || !location) return { props: [], warnings: [] };
    const statuses = RAPIDAPI_SEARCH_PATH === "/propertyExtendedSearch" ? ["ForRent", "all", "ForSale"] : ["all"];
    const settled = await Promise.allSettled(
      statuses.map((statusType) => fetchProps(location, statusType, keywords))
    );
    const nextWarnings = [];
    const lists = settled.map((result, index) => {
      if (result.status === "fulfilled") return result.value;
      nextWarnings.push({
        code: "COMPS_SOURCE_FAILED",
        message: `${statuses[index]} property search failed.`,
        status: result.reason?.response?.status || null,
      });
      return [];
    });
    return { props: mergePropertyLists(...lists), warnings: nextWarnings };
  };

  const fetchPropertyDetails = async ({ zpid, address }) => {
    if (!RAPIDAPI_PROPERTY_PATH) return null;
    if (!zpid && !address) return null;
    if (RAPIDAPI_DETAILS_DELAY_MS > 0) {
      await sleep(RAPIDAPI_DETAILS_DELAY_MS);
    }
    try {
      const params = zpid ? { zpid } : { [RAPIDAPI_ADDRESS_PARAM]: address };
      const response = await requestWithRetry(
        {
          method: "GET",
          url: `https://${RAPIDAPI_HOST}${RAPIDAPI_PROPERTY_PATH}`,
          timeout: RAPIDAPI_DETAILS_TIMEOUT_MS,
          params,
          headers,
        },
        { retries: 1, baseDelayMs: 450 }
      );
      return response?.data || null;
    } catch (error) {
      const status = error?.response?.status;
      ctx.log("warn", "Property details failed", { zpid, status });
      return null;
    }
  };

  try {
    if (RAPIDAPI_HOST === "private-zillow.p.rapidapi.com") {
      const direct = await fetchPropertyDetails({ address });
      const unwrapped = unwrapPropertyDetails(direct);
      if (unwrapped) {
        const directAddress = getPropertyAddress(unwrapped);
        const target = parseAddressParts(address);
        const candidate = parseAddressParts(directAddress);
        if (isExactAddressMatch(target, candidate) || isStrongStreetMatch(target, candidate)) {
          property = unwrapped;
        } else {
          directDetailAddress = directAddress || null;
        }
      } else {
        directDetailAddress = direct ? getPropertyAddress(direct) : null;
      }
    }

    const targetParts = parseAddressParts(address);
    const hasStreet = Boolean(targetParts.house && targetParts.street);
    const keywordHint = hasStreet ? `${targetParts.house} ${targetParts.street}`.trim() : "";
    const locationHint = RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com"
      ? extractLocation(address)
      : address;

    if (!property && RAPIDAPI_SEARCH_PATH) {
      const bundle = await fetchPropsBundle(locationHint || address, keywordHint);
      props = bundle.props;
      warnings.push(...bundle.warnings);
      property = pickBestMatch(props, address) || (props.length === 1 ? props[0] : null);
      const zpid = extractZpid(property);
      const detailed = zpid && shouldFetchPropertyDetails(property) ? await fetchPropertyDetails({ zpid }) : null;
      if (detailed) {
        const unwrapped = unwrapPropertyDetails(detailed);
        if (unwrapped) property = unwrapped;
      }
    }

    if (!property) {
      const fallbackLocation = extractLocation(address);
      if (fallbackLocation && fallbackLocation !== address) {
        const fallbackBundle = await fetchPropsBundle(fallbackLocation, keywordHint);
        props = mergePropertyLists(props, fallbackBundle.props);
        warnings.push(...fallbackBundle.warnings);
        property = pickBestMatch(props, address) || (props.length === 1 ? props[0] : null);
        const zpid = extractZpid(property);
        const detailed = zpid && shouldFetchPropertyDetails(property) ? await fetchPropertyDetails({ zpid }) : null;
        if (detailed) {
          const unwrapped = unwrapPropertyDetails(detailed);
          if (unwrapped) property = unwrapped;
        }
      }
    }

    if (!property && RAPIDAPI_HOST === "us-property-market1.p.rapidapi.com") {
      const direct = await fetchPropertyDetails({ address });
      if (direct) {
        const unwrapped = unwrapPropertyDetails(direct) || direct;
        const directAddress = getPropertyAddress(unwrapped);
        const target = parseAddressParts(address);
        const candidate = parseAddressParts(directAddress);
        if (isExactAddressMatch(target, candidate) || isStrongStreetMatch(target, candidate)) {
          property = unwrapped;
        } else {
          directDetailAddress = directAddress || null;
        }
      }
    }


    if (!property) {
      const compRent = medianRentFromProps(props);
      if (compRent) {
        const market = await fetchMarketBenchmarks({ address, beds: null, ctx });
        const rentEvidence = buildRentEvidence({
          address,
          normalized: { beds: null, baths: null, sqft: null, estRent: compRent, price: null },
          property: null,
          props,
          benchmarks: market.benchmarks,
        });
        const payload = {
          source: RAPIDAPI_HOST,
          matchedAddress: "",
          property: null,
          compsCount: props.length,
          beds: null,
          baths: null,
          sqft: null,
          estRent: rentEvidence?.suggestedRent || compRent,
          price: null,
          rentEvidence,
          aiAnalysis: null,
          aiAnalysisStructured: null,
          dataAvailability: {
            propertyData: false,
            rentComps: true,
            manualData: false,
          },
          sources: {
            propertyData: "Source unavailable",
            rentEstimate: "nearby rental comps",
            assumptions: "manual input required",
          },
          warnings: [
            {
              code: "PROPERTY_SPECS_UNAVAILABLE",
              message: "Property specs were unavailable, but rent comps were found.",
            },
            ...warnings,
            ...market.warnings,
            ...(rentEvidence?.warnings || []).map((message) => ({
              code: "RENT_EVIDENCE_WARNING",
              message,
            })),
          ],
          generatedAt: new Date().toISOString(),
        };
        setCached(address, payload);
        return sendSuccess(res, ctx, payload);
      }
      if (debug) {
        const target = parseAddressParts(address);
        const candidates = (props || [])
          .map((item) => {
            const candidateAddress = getPropertyAddress(item) || item?.address || "";
            return {
              address: candidateAddress,
              zpid: extractZpid(item),
              score: scoreMatch(target, candidateAddress),
            };
          })
          .filter((item) => item.address)
          .sort((a, b) => b.score - a.score)
          .slice(0, 6);
        return sendError(
          res,
          ctx,
          404,
          "PROPERTY_NOT_FOUND",
          "No exact match found. Verify the full address (street, city, state, ZIP) and try again.",
          {
            searchLocation: locationHint || address,
            keywords: keywordHint || null,
            resultsCount: props.length,
            topMatches: candidates,
            directDetailAddress,
            warnings,
          }
        );
      }
      return sendError(
        res,
        ctx,
        404,
        "PROPERTY_NOT_FOUND",
        "No exact match found. Verify the full address (street, city, state, ZIP) and try again."
      );
    }

    const normalized = normalizeEstimate(property);
    const market = await fetchMarketBenchmarks({ address, beds: normalized.beds, ctx });
    const rentEvidence = buildRentEvidence({
      address,
      normalized,
      property,
      props,
      benchmarks: market.benchmarks,
    });
    if (!normalized.estRent && props.length) {
      normalized.estRent = rentEvidence?.suggestedRent || medianRentFromProps(props);
    } else if (rentEvidence?.suggestedRent) {
      normalized.estRent = rentEvidence.suggestedRent;
    }
    let aiAnalysis = null;
    let aiAnalysisStructured = null;
    const dataAvailability = {
      propertyData: Boolean(property),
      rentComps: props.length > 0 || Boolean(normalized.estRent),
      manualData: false,
    };
    const sources = {
      propertyData: property ? "external property API" : "Source unavailable",
      rentEstimate: props.length > 0 ? "nearby rental comps" : normalized.estRent ? "external property API" : "Source unavailable",
      assumptions: "AI-generated estimate",
    };

    if (openai && includeAi) {
      const prompt = `
You are RentMax AI, a rental advisor.
Summarize this property's rental potential using only the data below.

Data availability:
${JSON.stringify(dataAvailability, null, 2)}

Sources:
${JSON.stringify(sources, null, 2)}

Property:

${JSON.stringify(compactForAi(property), null, 2)}

Normalized estimates:
${JSON.stringify(normalized, null, 2)}

Rent evidence:
${JSON.stringify(rentEvidence, null, 2)}

Return strict JSON with these keys:
dealSummary: string
keyMetrics: array of { "label": string, "value": string }
strengths: string[]
risks: string[]
nextSteps: string[]
assumptions: string

Rules:
- Distinguish verified property data, estimated assumptions, and unavailable data.
- Do not invent comps, rent values, taxes, or property facts.
- If data is missing, say what is missing and suggest manual input.
      `;
      const aiResponse = await openai.responses.create({
        model: "gpt-4.1-mini",
        input: prompt,
        temperature: 0.2,
      });
      aiAnalysis = aiResponse.output_text;
      try {
        aiAnalysisStructured = JSON.parse(
          String(aiAnalysis || "").replace(/^```json\s*/i, "").replace(/```$/i, "").trim()
        );
      } catch {
        aiAnalysisStructured = null;
      }
    }

    const payload = {
      source: RAPIDAPI_HOST,
      matchedAddress: getPropertyAddress(property),
      property,
      compsCount: props.length,
      ...normalized,
      rentEvidence,
      aiAnalysis,
      aiAnalysisStructured,
      dataAvailability,
      sources,
      warnings: [
        ...warnings,
        ...market.warnings,
        ...(rentEvidence?.warnings || []).map((message) => ({
          code: "RENT_EVIDENCE_WARNING",
          message,
        })),
        ...(props.length ? [] : [{
          code: "RENT_COMPS_UNAVAILABLE",
          message: "Rental comps were unavailable; rent may need manual verification.",
        }]),
      ],
      generatedAt: new Date().toISOString(),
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
