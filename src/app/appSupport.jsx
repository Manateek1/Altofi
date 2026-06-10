/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useRef, useState } from "react";
import { runCalc } from "../utils/calc.js";
import {
  PLAN_IDS,
  PLAN_LOCAL_STORAGE_KEYS,
  getCheckoutPlanId,
  getEffectivePlanId,
  getPlanDefinition,
  getPlanLabel,
  getPlanMarketingFeatures,
  getUpgradeAuthMessage,
  getUsageLimit,
  isPaidPlan,
  normalizePlanId,
  planHasUnlimitedUsage,
  PRICING_PAGE_PLAN_IDS,
} from "../config/pricing.js";

const API_BASE = typeof window !== "undefined" && window.location.origin.includes("localhost")
  ? "https://rentmaxai.com"
  : "";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const GOOGLE_IDENTITY_SCRIPT_URL = "https://accounts.google.com/gsi/client";

const SUPPORT_EMAIL = "support@rentmaxai.com";

const LEGAL_EMAIL = "contact@rentmaxai.com";

const PARTNERSHIPS_EMAIL = "partnerships@rentmaxai.com";

const LEGAL_UPDATED = "May 18, 2026";

const CHANGELOG_UPDATED = "June 8, 2026";

const LEGAL_VIEW_IDS = ["terms-and-conditions", "privacy-policy"];

const LEGAL_LINKS = [
  { view: "terms-and-conditions", label: "Terms and Conditions" },
  { view: "privacy-policy", label: "Privacy Policy" },
];

const CHANGELOG_RELEASES = [
  {
    version: "3.0.0",
    date: "June 8, 2026",
    badge: "Current",
    title: "Sign-in and technical fixes",
    summary: "This release focuses on reliability improvements and account access polish.",
    items: [
      "Fixed small bugs and technical issues across the app.",
      "Improved Google sign-in reliability and related account session handling.",
      "Cleaned up footer navigation so product updates are easier to find.",
    ],
  },
  {
    version: "2.0.0",
    date: "May 27, 2026",
    title: "Saved reports and account workflows",
    summary: "This update expanded the core rental analysis workflow for account-backed use.",
    items: [
      "Improved saved report organization, report history, and account settings.",
      "Refined billing, subscription, and export flows for paid plans.",
      "Added technical improvements for data syncing and report management.",
    ],
  },
  {
    version: "1.0.0",
    date: "May 18, 2026",
    title: "RentMax AI launch",
    summary: "The first major release introduced the guided RentMax AI underwriting experience.",
    items: [
      "Released rental property inputs, cash-flow calculations, and investor metrics.",
      "Added AI-assisted property summaries and print-ready report output.",
      "Published the initial public pages for pricing, contact, privacy, and terms.",
    ],
  },
];

const LEGAL_ROUTE_REDIRECTS = {
  legal: "terms-and-conditions",
  terms: "terms-and-conditions",
  privacy: "privacy-policy",
  cookies: "privacy-policy",
  "privacy-choices": "privacy-policy",
  "ai-disclaimer": "terms-and-conditions",
  "financial-disclaimer": "terms-and-conditions",
  "refund-policy": "terms-and-conditions",
};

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

const SITE_ORIGIN = "https://rentmaxai.com";

const SITE_NAME = "RentMax AI";

const SOCIAL_IMAGE_URL = `${SITE_ORIGIN}/og-image.png`;

const DEFAULT_SEO_DESCRIPTION = "RentMax AI helps landlords, rental property investors, and property managers analyze rent estimates, cash flow, cap rate, cash-on-cash return, saved reports, PDF and CSV exports, and AI-assisted rental underwriting.";

const SEO_BY_VIEW = {
  home: {
    title: "RentMax AI",
    description: DEFAULT_SEO_DESCRIPTION,
    type: "website",
  },
  rentmax: {
    title: "Rental Property Analysis Tool | RentMax AI",
    description: "Use RentMax AI to run rental property analysis with rent estimates, operating expenses, mortgage assumptions, monthly cash flow, cap rate, cash-on-cash return, AI summaries, and exportable reports.",
    type: "software",
  },
  insights: {
    title: "Rental Market Insights | RentMax AI",
    description: "Review landlord-focused rent momentum, pricing gaps, vacancy pressure, and yield-risk signals for rental property underwriting in RentMax AI.",
    type: "webpage",
  },
  reports: {
    title: "Saved Rental Reports | RentMax AI",
    description: "Access private RentMax AI saved rental property reports, notes, comparison workflows, exports, and account-backed underwriting records.",
    type: "webpage",
  },
  account: {
    title: "Account and Billing | RentMax AI",
    description: "Manage private RentMax AI account settings, authentication, subscription status, billing access, profile details, and security controls.",
    type: "webpage",
  },
  pricing: {
    title: "Pricing for Rental Property Analysis | RentMax AI",
    description: "Compare RentMax AI pricing plans for rental property analysis, rent estimates, saved reports, PDF and CSV exports, autofill runs, and landlord underwriting workflows.",
    type: "webpage",
  },
  contact: {
    title: "Contact RentMax AI | Support, Billing, and Partnerships",
    description: "Contact RentMax AI for landlord software support, rental analysis product questions, billing help, privacy requests, legal requests, and data or partner inquiries.",
    type: "webpage",
  },
  "terms-and-conditions": {
    title: "Terms and Conditions | RentMax AI",
    description: "Review the RentMax AI terms and conditions for rental analysis accounts, subscriptions, billing, AI-assisted outputs, acceptable use, and export workflows.",
    type: "webpage",
  },
  "privacy-policy": {
    title: "Privacy Policy | RentMax AI",
    description: "Learn how RentMax AI may collect, use, disclose, retain, and protect information for rental property analysis, saved reports, contact forms, authentication, and billing workflows.",
    type: "webpage",
  },
  changelog: {
    title: "Changelog | RentMax AI",
    description: "Review RentMax AI product updates, release notes, bug fixes, technical improvements, account access changes, and rental analysis workflow improvements.",
    type: "webpage",
  },
};

const NOINDEX_VIEWS = new Set(["account", "reports", "insights"]);

const HOMEPAGE_COMPARISON_ROWS = [
  {
    capability: "Modern landlord UI",
    older: "Dated screens",
    rentmax: "Guided workflow",
  },
  {
    capability: "Fast underwriting model",
    older: "Manual setup",
    rentmax: "Live cash-flow math",
  },
  {
    capability: "Rent, ROI, and cash flow",
    older: "Split across tools",
    rentmax: "One report",
  },
  {
    capability: "Saved decisions",
    older: "Loose files",
    rentmax: "Saved reports",
  },
  {
    capability: "Competitive pricing",
    older: "Bloated plans",
    rentmax: "Landlord-friendly",
  },
  {
    capability: "Frontier AI analysis",
    older: "No AI summaries",
    rentmax: "Sharper takeaways",
  },
];

const HOMEPAGE_SEO_TOPICS = [
  {
    title: "Rental property analysis",
    text: "Screen single-family rentals, duplexes, and small multifamily properties with organized assumptions for income, expenses, financing, and returns.",
  },
  {
    title: "Rent estimates",
    text: "Compare target rent against local rent bands and keep rent assumptions tied to the rest of the underwriting model.",
  },
  {
    title: "Cash flow",
    text: "Estimate monthly rental cash flow after vacancy, operating expenses, mortgage payments, management, maintenance, and reserves.",
  },
  {
    title: "Cap rate",
    text: "Review net operating income against purchase price so landlords and investors can compare yield across properties.",
  },
  {
    title: "Cash-on-cash return",
    text: "Connect down payment, closing costs, and annual cash flow to a clearer cash-on-cash return estimate.",
  },
  {
    title: "PDF/CSV export",
    text: "Turn reviewed rental analysis into clean reports and CSV files for personal review, partners, lenders, or property managers.",
  },
  {
    title: "Saved reports",
    text: "Save rental assumptions, notes, and outputs in private account-backed reports that stay out of public search pages.",
  },
];

const HOMEPAGE_FAQS = [
  {
    question: "What does RentMax AI help landlords analyze?",
    answer: "RentMax AI helps landlords and rental property investors analyze rent estimates, operating expenses, mortgage assumptions, monthly cash flow, cap rate, cash-on-cash return, saved reports, and export-ready rental analysis.",
  },
  {
    question: "Can RentMax AI create rental property reports?",
    answer: "Yes. RentMax AI supports saved rental reports and export workflows so users can keep property assumptions, notes, cash-flow outputs, and investor metrics organized for later review.",
  },
  {
    question: "Are private saved reports included in the sitemap?",
    answer: "No. Private account, dashboard, and saved report pages are not included in the public sitemap, and report data is not published as public landing-page content.",
  },
];

let googleIdentityScriptPromise = null;

function loadGoogleIdentityScript() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("Google sign-in is unavailable in this browser."));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }
  if (googleIdentityScriptPromise) {
    return googleIdentityScriptPromise;
  }

  googleIdentityScriptPromise = new Promise((resolve, reject) => {
    const finish = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google);
      } else {
        googleIdentityScriptPromise = null;
        reject(new Error("Google sign-in failed to load."));
      }
    };
    const fail = () => {
      googleIdentityScriptPromise = null;
      reject(new Error("Google sign-in failed to load."));
    };

    const existingScript = document.querySelector(`script[src="${GOOGLE_IDENTITY_SCRIPT_URL}"]`);
    if (existingScript) {
      existingScript.addEventListener("load", finish, { once: true });
      existingScript.addEventListener("error", fail, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_IDENTITY_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", fail, { once: true });
    document.head.appendChild(script);
  });

  return googleIdentityScriptPromise;
}

function getViewPath(view) {
  if (view === "terms-and-conditions") return "/terms-and-conditions";
  if (view === "privacy-policy") return "/privacy-policy";
  if (view === "changelog") {
    return "/changelog";
  }
  return view === "home" ? "/" : `/${view}`;
}

function getAbsoluteUrl(path) {
  return `${SITE_ORIGIN}${path || "/"}`;
}

function getSeoForView(view) {
  const page = SEO_BY_VIEW[view] || SEO_BY_VIEW.home;
  const path = getViewPath(SEO_BY_VIEW[view] ? view : "home");
  return {
    ...page,
    canonicalUrl: getAbsoluteUrl(path),
    imageUrl: SOCIAL_IMAGE_URL,
  };
}

function upsertMeta(attributeName, attributeValue, content) {
  if (typeof document === "undefined" || !content) return;
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertLink(rel, href) {
  if (typeof document === "undefined" || !href) return;
  let element = document.querySelector(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

function upsertJsonLd(id, data) {
  if (typeof document === "undefined" || !data) return;
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement("script");
    element.id = id;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(data);
}

function getOfferSchema() {
  return PRICING_PAGE_PLAN_IDS.map((planId) => getPlanDefinition(planId))
    .filter((plan) => planIdIsPublicOffer(plan.id))
    .map((plan) => {
      const numericPrice = plan.displayPrice === "Free" ? "0" : String(plan.displayPrice).replace(/[^0-9.]/g, "");
      const offer = {
        "@type": "Offer",
        name: plan.title,
        description: plan.description,
        url: getAbsoluteUrl("/pricing"),
        availability: "https://schema.org/InStock",
      };
      if (numericPrice) {
        offer.price = numericPrice;
        offer.priceCurrency = "USD";
      }
      return offer;
    });
}

function planIdIsPublicOffer(planId) {
  return planId !== PLAN_IDS.ENTERPRISE;
}

function buildStructuredData(view, seo) {
  const pageUrl = seo.canonicalUrl;
  const organizationId = `${SITE_ORIGIN}/#organization`;
  const websiteId = `${SITE_ORIGIN}/#website`;
  const softwareId = `${SITE_ORIGIN}/#software`;
  const graph = [
    {
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      logo: getAbsoluteUrl("/apple-touch-icon.png"),
      email: SUPPORT_EMAIL,
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      publisher: { "@id": organizationId },
    },
    {
      "@type": "SoftwareApplication",
      "@id": softwareId,
      name: SITE_NAME,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Rental property analysis software",
      operatingSystem: "Web",
      url: getAbsoluteUrl("/"),
      image: seo.imageUrl,
      description: DEFAULT_SEO_DESCRIPTION,
      featureList: HOMEPAGE_SEO_TOPICS.map((topic) => topic.title),
      offers: getOfferSchema(),
      publisher: { "@id": organizationId },
    },
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      name: seo.title,
      description: seo.description,
      url: pageUrl,
      image: seo.imageUrl,
      isPartOf: { "@id": websiteId },
      publisher: { "@id": organizationId },
      about: { "@id": softwareId },
    },
  ];

  if (view === "pricing") {
    graph.push({
      "@type": "OfferCatalog",
      "@id": `${pageUrl}#offers`,
      name: "RentMax AI plans",
      url: pageUrl,
      itemListElement: getOfferSchema(),
    });
  }

  if (view === "home") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      name: "RentMax AI rental analysis FAQ",
      mainEntity: HOMEPAGE_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function RoutedLink({ view, onNavigate, children, className = "inlineLegalLink", ...props }) {
  return (
    <a
      {...props}
      className={className}
      href={getViewPath(view)}
      onClick={(event) => {
        if (!onNavigate) {
          return;
        }
        event.preventDefault();
        onNavigate(view);
      }}
    >
      {children}
    </a>
  );
}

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

function getMapboxCountryCode(feature) {
  const countryContext = Array.isArray(feature?.context)
    ? feature.context.find((item) => String(item?.id || "").startsWith("country"))
    : null;
  return String(countryContext?.short_code || feature?.properties?.short_code || "").toLowerCase();
}

function isUsMapboxFeature(feature) {
  const code = getMapboxCountryCode(feature);
  return code ? code === "us" : false;
}

function getUnsupportedAutofillMessage(address, rawSuggestion = null) {
  if (rawSuggestion && !isUsMapboxFeature(rawSuggestion)) {
    return "RentMax AI autofill currently supports U.S. addresses only.";
  }
  if (hasCanadianAddressSignal(address)) {
    return "RentMax AI autofill currently supports U.S. addresses only.";
  }
  if (!hasUsAddressSignal(address) && !rawSuggestion) {
    return "Add a U.S. state or ZIP code before running autofill.";
  }
  return "";
}

const getLocalStorage = () => {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const safeStorageGet = (key) => {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const safeStorageSet = (key, value) => {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {}
};

const safeStorageRemove = (key) => {
  const storage = getLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {}
};

const getSessionStorage = () => {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

const safeSessionGet = (key) => {
  const storage = getSessionStorage();
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

const safeSessionSet = (key, value) => {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {}
};

const getPref = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  return safeStorageGet(key) || fallback;
};

const getFormatPrefs = () => ({
  locale: (typeof window !== "undefined" && window.__rentmax_locale) || getPref("rentmax_locale", "en-US"),
  currency: (typeof window !== "undefined" && window.__rentmax_currency) || getPref("rentmax_currency", "USD"),
});

const fmtUSD = (n) => {
  const { locale, currency } = getFormatPrefs();
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 })
    .format(Number.isFinite(n) ? n : 0);
};

const fmtPct = (p) => (Number.isFinite(p) ? `${(Math.round(p * 100) / 100).toFixed(2)}%` : "-");

const toNum = (v) => {
  const s = String(v ?? "").replace(/,/g, "").trim();
  if (s === "" || s === "-" || s === "." || s === "-.") return 0;
  const x = Number(s);
  return Number.isFinite(x) ? x : 0;
};

const CENSUS_SUPPRESSED_VALUES = new Set([
  -222222222,
  -333333333,
  -666666666,
  -888888888,
  -999999999,
]);

const getUsableBenchmarkAmount = (value, max = 50000) => {
  const amount = toNum(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > max) {
    return null;
  }
  if (CENSUS_SUPPRESSED_VALUES.has(Math.trunc(amount)) || amount <= -100000000) {
    return null;
  }
  return amount;
};

const maskThousands = (s) => {
  const raw = String(s ?? "").replace(/,/g, "").trim();
  if (!raw) return "";
  const n = Number(raw);
  if (!Number.isFinite(n)) return "";
  const { locale } = getFormatPrefs();
  return n.toLocaleString(locale, { maximumFractionDigits: 0 });
};

const formatDate = (value, options = { dateStyle: "medium" }) => {
  if (!value) return "—";
  const { locale } = getFormatPrefs();
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, options).format(date);
};

const extractAutofillMeta = (payload) => {
  if (!payload || typeof payload !== "object") return null;
  const property = payload.property || payload.propertyDetails || payload.data?.property || payload.home || null;
  const addressObj = property?.address && typeof property.address === "object" ? property.address : null;
  const address =
    payload.matchedAddress ||
    addressObj?.streetAddress ||
    addressObj?.street ||
    property?.streetAddress ||
    property?.address ||
    "";
  const city = addressObj?.city || property?.city || "";
  const state = addressObj?.state || property?.state || "";
  const zipcode = addressObj?.zipcode || property?.zipcode || property?.zip || "";
  const status =
    property?.listingStatus ||
    property?.homeStatus ||
    property?.status ||
    property?.listingStatusType ||
    "";
  const homeType =
    property?.homeType ||
    property?.propertyType ||
    property?.propertyTypeDimension ||
    "";
  const daysOn =
    property?.daysOnZillow ||
    property?.timeOnZillow ||
    property?.daysOnMarket ||
    null;
  const yearBuilt = property?.yearBuilt || property?.resoFacts?.yearBuilt || null;
  const price = property?.price ?? payload.price ?? payload.homeValue ?? payload.propertyValue ?? null;
  const zestimate = property?.zestimate ?? payload.zestimate ?? null;
  const rentZestimate = property?.rentZestimate ?? payload.estRent ?? payload.rentEstimate ?? null;
  const livingArea = property?.livingArea || property?.livingAreaValue || payload.sqft || null;
  const lotArea = property?.lotAreaValue || property?.lotSize || null;
  const lotUnit = property?.lotAreaUnit || property?.lotAreaUnits || "";
  const zpid = property?.zpid || payload.zpid || null;
  const detailUrl = property?.detailUrl || property?.hdpUrl || payload.zillowURL || "";
  const marketSignals = {
    neighborhood:
      property?.neighborhood ||
      property?.resoFacts?.neighborhood ||
      property?.subdivision ||
      property?.address?.neighborhood ||
      payload.neighborhood ||
      "",
    county: property?.county || property?.countyName || payload.county || "",
    schools:
      property?.schools ||
      property?.nearbySchools ||
      property?.schoolData ||
      payload.schools ||
      payload.nearbySchools ||
      null,
    crime:
      property?.crime ||
      property?.crimeData ||
      property?.safety ||
      payload.crime ||
      payload.crimeData ||
      payload.safety ||
      null,
    walkScore: property?.walkScore || property?.scores?.walkScore || payload.walkScore || null,
    transitScore: property?.transitScore || property?.scores?.transitScore || payload.transitScore || null,
    priceHistory: property?.priceHistory || property?.priceHistoryInfo || payload.priceHistory || null,
    taxHistory: property?.taxHistory || property?.taxHistoryInfo || payload.taxHistory || null,
    nearbyHomes: property?.nearbyHomes || payload.nearbyHomes || null,
  };
  const rentEvidence = payload.rentEvidence && typeof payload.rentEvidence === "object"
    ? payload.rentEvidence
    : null;
  return {
    source: safeSourceLabel(payload.source || "", "RentMax market data"),
    matchedAddress: payload.matchedAddress || "",
    address,
    city,
    state,
    zipcode,
    status,
    homeType,
    daysOn,
    yearBuilt,
    price,
    zestimate,
    rentZestimate,
    rentEvidence,
    livingArea,
    lotArea,
    lotUnit,
    compsCount: payload.compsCount,
    dataAvailability: payload.dataAvailability || null,
    sources: payload.sources || null,
    warnings: Array.isArray(payload.warnings) ? payload.warnings : [],
    marketSignals,
    aiAnalysisStructured: payload.aiAnalysisStructured || null,
    aiAnalysis: payload.aiAnalysis || "",
    generatedAt: payload.generatedAt || new Date().toISOString(),
    manual: Boolean(payload.manual),
    zpid,
    detailUrl,
  };
};

const normalizeAddressString = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[#.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const makeSelectedAddress = (value, raw = null) => {
  const label = typeof value === "string" ? value : value?.label || value?.place_name || "";
  return {
    id: typeof value === "object" ? value?.id : undefined,
    label,
    normalized: normalizeAddressString(label),
    raw: raw || value || null,
  };
};

const parseManualAddress = (address) => {
  const text = String(address || "").trim();
  const parts = text.split(",").map((part) => part.trim()).filter(Boolean);
  const zip = text.match(/\b\d{5}(?:-\d{4})?\b/)?.[0] || "";
  const state = (text.match(/,\s*([A-Z]{2})\s*(?:\d{5})?/i)?.[1] || "").toUpperCase();
  const streetAddress = parts[0] || text;
  const city = parts.length >= 2 ? parts[parts.length - 2] : "";
  return { streetAddress, city, state, zip };
};

const makeManualDefaults = (address = "", seed = {}) => {
  const parsed = parseManualAddress(address);
  return {
    ...EMPTY_MANUAL_PROPERTY_DATA,
    ...parsed,
    beds: seed.beds != null ? String(seed.beds) : "",
    baths: seed.baths != null ? String(seed.baths) : "",
    sqft: seed.sqft != null ? String(seed.sqft) : "",
    targetRent: seed.rentEvidence?.suggestedRent != null
      ? String(seed.rentEvidence.suggestedRent)
      : seed.estRent != null ? String(seed.estRent) : "",
    purchasePrice: seed.price != null ? String(seed.price) : "",
  };
};

const getLookupIssue = (error, payload) => {
  const code = error?.code || payload?.code || "";
  const status = error?.status || 0;
  if (code === "PROPERTY_NOT_FOUND" || status === 404) return "not_found";
  if (payload && payload.dataAvailability?.propertyData === false) return "not_found";
  return "error";
};

const hasUsablePropertySpecs = (payload) => {
  if (!payload || typeof payload !== "object") return false;
  return [payload.beds, payload.baths, payload.sqft, payload.price, payload.zestimate, payload.homeValue, payload.propertyValue]
    .some((value) => value != null && String(value).trim() !== "");
};

const OPTIONAL_MARKET_TOPIC_RE = /\b(schools?|crime|safety|public safety|walkability|walk score|transit|neighborhood|area detail|market context|location upside|appreciation|home[- ]?value|rent estimate|rental comps?|rent comps?|comparable rent|property data source|data source)\b/i;
const DATA_ABSENCE_RE = /\b(not returned|did not return|not available|unavailable|missing|not supplied|not provided|unverified|verify .*separately|checked separately|not enough .*detail|not enough .*context|no (?:detailed|reliable|separate|enough)? ?(?:market|area|rent|value|school|crime|safety|property|data))/i;

const isMissingOptionalDataComment = (value) => {
  const text = String(value || "").trim();
  return OPTIONAL_MARKET_TOPIC_RE.test(text) && DATA_ABSENCE_RE.test(text);
};

const filterMissingOptionalDataComments = (items) => (
  Array.isArray(items)
    ? items.filter((item) => !isMissingOptionalDataComment(item))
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

const sanitizeAnalysisPayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return payload;
  }
  return {
    ...payload,
    dealSummary: removeMissingOptionalDataSentences(payload.dealSummary || payload.summary || ""),
    strengths: filterMissingOptionalDataComments(payload.strengths),
    risks: filterMissingOptionalDataComments(payload.risks),
    areaInsights: filterMissingOptionalDataComments(payload.areaInsights),
    nextSteps: filterMissingOptionalDataComments(payload.nextSteps),
  };
};

const normalizeAiPayload = (value) => {
  if (!value) {
    return null;
  }
  if (typeof value === "object") {
    return sanitizeAnalysisPayload(value);
  }
  const text = String(value || "").trim();
  if (!text) {
    return null;
  }
  try {
    return sanitizeAnalysisPayload(JSON.parse(text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim()));
  } catch {}
  const lines = text.split(/\n+/).map((line) => line.replace(/\*\*/g, "").trim()).filter(Boolean);
  const buckets = { dealSummary: [], strengths: [], risks: [], nextSteps: [], keyMetrics: [] };
  let current = "dealSummary";
  lines.forEach((line) => {
    const heading = line.replace(/[:#-]/g, "").trim().toLowerCase();
    if (/strength/.test(heading)) current = "strengths";
    else if (/risk|constraint/.test(heading)) current = "risks";
    else if (/next|tip|optimization/.test(heading)) current = "nextSteps";
    else if (/metric|rent range|comparison/.test(heading)) current = "keyMetrics";
    else buckets[current].push(line.replace(/^[-•]\s*/, ""));
  });
  return {
    dealSummary: removeMissingOptionalDataSentences(buckets.dealSummary.join(" ") || lines.slice(0, 2).join(" ")),
    keyMetrics: buckets.keyMetrics.map((item) => ({ label: item.split(":")[0] || "Metric", value: item.includes(":") ? item.split(":").slice(1).join(":").trim() : item })),
    strengths: filterMissingOptionalDataComments(buckets.strengths),
    risks: filterMissingOptionalDataComments(buckets.risks),
    nextSteps: filterMissingOptionalDataComments(buckets.nextSteps),
  };
};

const safeSourceLabel = (value, fallback = "RentMax market data") => {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/rapidapi|private-zillow|zillow|https?:\/\/|www\.|\.com|\.net|\.io/i.test(text)) {
    return fallback;
  }
  return text;
};

const buildManualAiSummary = (values, calc, partialRent = false) => ({
  dealSummary: partialRent
    ? "Property records were incomplete. RentMax AI used available rent support and your manual inputs to keep the analysis moving."
    : "Manual analysis is ready. The return metrics are based on the values entered in the underwriting form.",
  keyMetrics: [
    { label: "Target rent", value: fmtUSD(toNum(values.targetRent)) },
    { label: "Monthly cash flow", value: fmtUSD(calc.monthlyCashFlow) },
    { label: "Cap rate", value: calc.capRate == null ? "-" : fmtPct(calc.capRate) },
  ],
  strengths: calc.monthlyCashFlow >= 0 ? ["Projected monthly cash flow is positive with the current assumptions."] : [],
  risks: [
    ...(calc.monthlyCashFlow < 0 ? ["Projected monthly cash flow is negative with the current assumptions."] : []),
    "Full property records were unavailable, so verify specs, taxes, insurance, and rent before relying on the report.",
  ],
  nextSteps: [
    "Confirm property specs from a trusted record or listing.",
    "Replace estimated operating costs with actual quotes where possible.",
    "Save the report once the inputs match your underwriting file.",
  ],
  assumptions: "Manual and estimated values are clearly labeled because external property data was unavailable.",
});

const describeDealQuality = (calc, values) => {
  const cashFlow = Number(calc.monthlyCashFlow);
  const capRate = calc.capRate;
  const coc = calc.cashOnCash;
  const breakEvenRent = calc.breakEvenRent;
  const rent = calc.rentMid;
  const purchasePrice = toNum(values.purchasePrice);
  const grossYield = purchasePrice > 0 && rent > 0 ? (rent * 12 / purchasePrice) * 100 : null;
  if (cashFlow >= 250 && (capRate == null || capRate >= 5) && (coc == null || coc >= 6)) {
    return {
      label: "Strong first-pass rental",
      text: "The deal looks strong on the reviewed assumptions because it produces meaningful positive monthly cash flow after debt service and does not rely only on future appreciation.",
      grossYield,
    };
  }
  if (cashFlow >= 0) {
    return {
      label: "Borderline to workable rental",
      text: "The deal is workable but sensitive. It is positive or close to positive on monthly cash flow, so small changes in rent, insurance, taxes, repairs, vacancy, or loan terms could move it from acceptable to weak.",
      grossYield,
    };
  }
  if (breakEvenRent != null && breakEvenRent > rent) {
    return {
      label: "Weak cash-flow deal",
      text: "The deal looks weak for cash flow because the break-even rent is above the reviewed target rent. Unless the strategy depends on renovation upside, owner-occupant value, or appreciation, the current assumptions do not support a strong rental case.",
      grossYield,
    };
  }
  return {
    label: "Needs stronger assumptions",
    text: "The deal does not currently clear the cash-flow test. It may still deserve review if there is verified location upside or a better financing/rent scenario, but the base case needs improvement.",
    grossYield,
  };
};

const describeAreaSignals = (meta) => {
  const signals = meta?.marketSignals || {};
  const evidence = meta?.rentEvidence || {};
  const hud = evidence?.benchmarks?.hud;
  const census = evidence?.benchmarks?.census;
  const hudRent = getUsableBenchmarkAmount(hud?.rent);
  const censusMedianRent = getUsableBenchmarkAmount(census?.medianGrossRent);
  const bits = [];
  const place = [signals.neighborhood, meta?.city, meta?.state].filter(Boolean).join(", ");
  if (place) bits.push(`Location label returned by the data source: ${place}.`);
  if (evidence?.compsUsed) {
    bits.push(`Rent support includes ${evidence.compsUsed} usable nearby rent signal${Number(evidence.compsUsed) === 1 ? "" : "s"} with ${String(evidence.confidenceLevel || "limited").toLowerCase()} confidence.`);
  } else if (meta?.compsCount) bits.push(`Rent support includes ${meta.compsCount} nearby rent signal${Number(meta.compsCount) === 1 ? "" : "s"}.`);
  if (hudRent) bits.push(`HUD fair-market benchmark returned ${fmtUSD(hudRent)} for ${hud.bedroomKey || "the available bedroom count"}.`);
  if (censusMedianRent) bits.push(`Census ACS area median gross rent returned ${fmtUSD(censusMedianRent)}.`);
  if (meta?.zestimate) bits.push(`A value estimate is available, which makes rent-to-value and cap-rate checks more useful.`);
  if (meta?.rentZestimate) bits.push(`A rent estimate is available for comparison against the reviewed target rent.`);
  if (signals.walkScore) bits.push(`Walkability signal returned: ${signals.walkScore}.`);
  if (signals.transitScore) bits.push(`Transit signal returned: ${signals.transitScore}.`);
  if (signals.schools) bits.push("School data was returned by the property data source; verify boundaries and ratings before relying on it.");
  if (signals.crime) bits.push("Crime or safety data was returned by the property data source; verify it against current public sources.");
  if (signals.priceHistory) bits.push("Price history is available in the property data and should be reviewed for appreciation, reductions, or stale listing signals.");
  return bits;
};

const buildGeneratedSummary = (values, calc, meta = null) => {
  const cashFlowPositive = calc.monthlyCashFlow >= 0;
  const hasFinancing = calc.monthlyDebtService > 0;
  const hasPurchase = toNum(values.purchasePrice) > 0;
  const dealQuality = describeDealQuality(calc, values);
  const areaSignals = describeAreaSignals(meta);
  const evidence = meta?.rentEvidence || {};
  const rentVsEstimate = evidence?.suggestedRent
    ? `The reviewed rent of ${fmtUSD(calc.rentMid)} should be compared against the evidence-backed rent range of ${fmtUSD(toNum(evidence.rentLow))}-${fmtUSD(toNum(evidence.rentHigh))}, with ${String(evidence.confidenceLevel || "limited").toLowerCase()} confidence.`
    : meta?.rentZestimate
    ? `The reviewed rent of ${fmtUSD(calc.rentMid)} should be compared against the returned rent signal of ${fmtUSD(toNum(meta.rentZestimate))}.`
    : "";
  const valueSignal = meta?.zestimate || meta?.price
    ? `The value signal available to RentMax is ${fmtUSD(toNum(meta.zestimate || meta.price))}.`
    : "";
  const marketReadout = areaSignals.length ? `Area/data readout: ${areaSignals.join(" ")}` : "";
  const dealSummary = [
    `${dealQuality.label}: ${dealQuality.text}`,
    cashFlowPositive
      ? `The current model produces ${fmtUSD(calc.monthlyCashFlow)} in monthly cash flow after vacancy, management, operating expenses, other monthly costs, and debt service.`
      : `The current model is short by ${fmtUSD(Math.abs(calc.monthlyCashFlow))} per month after vacancy, management, operating expenses, other monthly costs, and debt service.`,
    [rentVsEstimate, valueSignal].filter(Boolean).join(" "),
    marketReadout,
  ].filter(Boolean).join(" ");
  const risks = [];
  if (!cashFlowPositive) risks.push("Cash flow is negative with the current rent and expense assumptions.");
  if (!hasPurchase) risks.push("Purchase price is missing, so cap rate and equity projection are limited.");
  if (hasPurchase && !hasFinancing) risks.push("Financing details are incomplete, so mortgage payment may need manual entry.");
  if (calc.expenseRatio != null && calc.expenseRatio > 55) risks.push("Operating expenses look high compared with rent. Verify taxes, insurance, other expenses, and repairs.");
  if (calc.breakEvenRent != null && calc.breakEvenRent > calc.rentMid) risks.push("Break-even rent is above the target rent.");
  (evidence?.warnings || [])
    .filter((item) => !isMissingOptionalDataComment(item))
    .slice(0, 2)
    .forEach((item) => risks.push(item));
  const nextSteps = [
    "Confirm rent with active listings and recently leased properties nearby.",
    ...(meta?.marketSignals?.schools ? ["Verify returned school boundaries and ratings from primary or current local sources."] : []),
    ...(meta?.marketSignals?.crime ? ["Verify returned crime/safety data from primary or current local sources."] : []),
    "Replace estimates with actual tax, insurance, other expenses, and repair quotes.",
    "Check financing terms before relying on cash-on-cash return.",
  ];
  return {
    dealSummary,
    keyMetrics: [
      { label: "Monthly rent", value: fmtUSD(calc.rentMid) },
      { label: "OpEx before vacancy/mgmt", value: fmtUSD(calc.monthlyOperatingExpenses) },
      { label: "Mortgage payment", value: fmtUSD(calc.monthlyDebtService) },
      { label: "Net cash flow", value: fmtUSD(calc.monthlyCashFlow) },
      { label: "Break-even rent", value: calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent) },
      { label: "Cap rate", value: calc.capRate == null ? "-" : fmtPct(calc.capRate) },
      ...(dealQuality.grossYield == null ? [] : [{ label: "Gross rent yield", value: `${dealQuality.grossYield.toFixed(1)}%` }]),
      ...(calc.cashOnCash === null ? [] : [{ label: "Cash-on-cash", value: fmtPct(calc.cashOnCash) }]),
    ],
    strengths: [
      ...(cashFlowPositive ? ["Projected monthly cash flow is positive."] : []),
      ...(calc.capRate != null && calc.capRate >= 5 ? ["Cap rate is in a reasonable range for a first-pass rental screen."] : []),
      ...(evidence?.compsUsed ? [`The rent estimate has ${evidence.compsUsed} usable nearby rent signal${Number(evidence.compsUsed) === 1 ? "" : "s"} after filtering.`] : meta?.compsCount ? ["The rent estimate has nearby rent-signal support from the property data source."] : []),
      ...(meta?.marketSignals?.priceHistory ? ["Price history is available for checking listing momentum or value trend."] : []),
    ],
    risks: risks.length ? risks : ["No major red flags from the entered numbers. Still verify rent, taxes, insurance, and repairs before deciding."],
    areaInsights: areaSignals,
    nextSteps,
    assumptions: "Cash flow subtracts vacancy, management, operating expenses, other monthly costs, and mortgage/debt payment. Area commentary only uses property-data fields returned to RentMax.",
  };
};

const validateAnalysisValues = (values, calc) => {
  const errors = {};
  const warnings = [];
  const requiredRent = toNum(values.targetRent);
  const numberFields = [
    "targetRent",
    "vacancyRatePct",
    "mgmtFeePct",
    "insurance",
    "hoa",
    "maintenance",
    "mortgagePI",
    "propertyTaxAnnual",
    "purchasePrice",
    "downPct",
    "ratePct",
    "termYears",
    "closingCostPct",
    "otherMonthlyCosts",
  ];

  if (!String(values.address || "").trim()) errors.address = "Add the property address before generating analysis.";
  if (!String(values.targetRent || "").trim() || requiredRent <= 0) errors.targetRent = "Add a monthly rent greater than $0.";

  numberFields.forEach((key) => {
    const raw = String(values[key] ?? "").trim();
    if (!raw) return;
    if (toNum(raw) < 0) errors[key] = `${FIELD_LABELS[key] || key} cannot be negative.`;
  });

  const vac = toNum(values.vacancyRatePct);
  const mgmt = toNum(values.mgmtFeePct);
  const downPct = toNum(values.downPct);
  const ratePct = toNum(values.ratePct);
  const termYears = toNum(values.termYears);
  const purchasePrice = toNum(values.purchasePrice);
  const insurance = toNum(values.insurance);
  if (vac > 50) warnings.push("Vacancy is above 50%. That may be intentional, but it will heavily reduce cash flow.");
  if (vac > 100) errors.vacancyRatePct = "Vacancy must be between 0 and 100%.";
  if (mgmt > 25) warnings.push("Management fee is above 25%. Verify this is not a dollar amount.");
  if (mgmt > 100) errors.mgmtFeePct = "Management fee must be between 0 and 100%.";
  if (insurance > 1000) warnings.push("Insurance is entered monthly. If this is an annual premium, divide it by 12.");
  if (downPct > 100) errors.downPct = "Down payment must be 100% or less.";
  if (ratePct > 20) warnings.push("Interest rate is above 20%. Verify this is an annual percentage, not a monthly payment.");
  if (termYears > 50) warnings.push("Loan term is above 50 years. Verify the term before relying on the mortgage payment.");
  if (purchasePrice > 0 && requiredRent > 0 && purchasePrice / (requiredRent * 12) > 25) {
    warnings.push("Price is high compared with rent. Check that rent and purchase price are entered correctly.");
  }
  if (!purchasePrice) warnings.push("Purchase price is missing. Cap rate and equity projection will be limited.");
  if (String(values.useLoan || "1") === "1" && purchasePrice > 0 && !calc.hasLoanInputs && !toNum(values.mortgagePI)) {
    warnings.push("Financing is set to calculate mortgage, but loan details are incomplete. Add rate, term, and down payment or switch to manual mortgage.");
  }
  if (calc.expenseRatio != null && calc.expenseRatio > 65) warnings.push("Expenses are more than 65% of rent. Check for annual amounts entered as monthly amounts.");

  return { errors, warnings };
};

const getSourceFooter = (meta) => {
  const sources = meta?.sources || {};
  const generatedAt = meta?.generatedAt || new Date().toISOString();
  const evidence = meta?.rentEvidence || {};
  const hudRent = getUsableBenchmarkAmount(evidence?.benchmarks?.hud?.rent);
  const censusMedianRent = getUsableBenchmarkAmount(evidence?.benchmarks?.census?.medianGrossRent);
  return [
    `Property data: ${safeSourceLabel(sources.propertyData, "RentMax property data") || (meta?.manual ? "User-entered values" : meta?.source ? "RentMax market data" : "Source unavailable")}`,
    `Rent estimate: ${evidence?.confidenceLevel ? `Rent evidence range (${evidence.confidenceLevel} confidence)` : safeSourceLabel(sources.rentEstimate, "RentMax rent signals") || (meta?.compsCount > 0 ? "nearby rental comps" : meta?.manual ? "User-entered values" : "Source unavailable")}`,
    ...(hudRent ? [`HUD benchmark: ${fmtUSD(hudRent)}`] : []),
    ...(censusMedianRent ? [`Census area median gross rent: ${fmtUSD(censusMedianRent)}`] : []),
    `Assumptions: ${safeSourceLabel(sources.assumptions, "RentMax assumptions") || (meta?.manual ? "User-entered values" : "AI-generated estimate")}`,
    `Date generated: ${formatDate(generatedAt, { dateStyle: "medium", timeStyle: "short" })}`,
  ];
};

const getSessionLabel = () => {
  if (typeof window === "undefined") return "Unknown OS";
  const ua = window.navigator.userAgent || "";
  const platformRaw = window.navigator.userAgentData?.platform || window.navigator.platform || "";
  const uaLower = ua.toLowerCase();
  const platformLower = String(platformRaw).toLowerCase();
  let platform = platformRaw || "Unknown OS";
  if (/iphone|ipad|ipod/.test(uaLower)) {
    platform = "iOS";
  } else if (/android/.test(uaLower)) {
    platform = "Android";
  } else if (platformLower.includes("mac")) {
    platform = "Mac";
  } else if (platformLower.includes("win")) {
    platform = "Windows";
  } else if (platformLower.includes("linux")) {
    platform = "Linux";
  }
  return platform || "Unknown OS";
};

const FIELD_LABELS = {
  address: "Address",
  beds: "Beds",
  baths: "Baths",
  sqft: "Square Feet",
  targetRent: "Target Rent",
  vacancyRatePct: "Vacancy Rate",
  mgmtFeePct: "Management Fee",
  insurance: "Insurance / month",
  hoa: "Other expenses",
  maintenance: "Maintenance",
  mortgagePI: "Mortgage P&I",
  propertyTaxAnnual: "Property Tax",
  purchasePrice: "Purchase Price",
  downPct: "Down Payment %",
  ratePct: "Interest Rate %",
  termYears: "Loan Term",
  closingCostPct: "Closing Cost %",
  otherMonthlyCosts: "Other monthly costs",
};

function diffSnapshots(previous, current) {
  if (!previous || !current) return [];
  const keys = Array.from(
    new Set([...Object.keys(previous || {}), ...Object.keys(current || {})])
  );
  const changed = [];
  keys.forEach((key) => {
    const before = String(previous?.[key] ?? "").trim();
    const after = String(current?.[key] ?? "").trim();
    if (before === after) return;
    changed.push({
      key,
      label: FIELD_LABELS[key] || key,
      before,
      after,
    });
  });
  return changed;
}

function formatBytes(bytes) {
  const value = Number(bytes || 0);
  if (!Number.isFinite(value) || value <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(value) / Math.log(1024)));
  const scaled = value / Math.pow(1024, idx);
  return `${scaled.toFixed(scaled >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`;
}

const LS_KEY = "rentmax_scenarios_v1";

const GUEST_ANALYSIS_KEY = "rentmax_guest_analysis_used_v1";

const AUTH_REDIRECT_PATH_KEY = "rentmax_auth_redirect_path_v1";

const AUTH_ERROR_KEY = "rentmax_auth_error_v1";

const loadLS = () => { try { return JSON.parse(safeStorageGet(LS_KEY)) || []; } catch { return []; } };

const saveLS = (arr) => { try { safeStorageSet(LS_KEY, JSON.stringify(arr)); } catch {} };

const DEFAULTS = {
  address: "",
  beds: "",
  baths: "",
  sqft: "",
  targetRent: "0",
  vacancyRatePct: "0",
  mgmtFeePct: "0",
  insurance: "0",
  hoa: "0",
  maintenance: "0",
  mortgagePI: "0",
  propertyTaxAnnual: "0",

  /* Finance (loan) */
  purchasePrice: "",
  downPct: "20",
  ratePct: "6.5",
  termYears: "30",
  pmiAnnualPct: "",
  closingCostPct: "",
  useLoan: "1",
  capexAnnual: "0",
  otherMonthlyCosts: "0",
};

const normalizeSavedValues = (values = {}) => {
  const hadExplicitOther = values.otherMonthlyCosts !== undefined && values.otherMonthlyCosts !== null && String(values.otherMonthlyCosts).trim() !== "";
  const next = { ...DEFAULTS, ...(values || {}) };
  if (!hadExplicitOther) {
    const legacyOther = runCalc(values || {}).otherMonthlyCosts;
    next.otherMonthlyCosts = legacyOther > 0 ? String(Math.round(legacyOther)) : DEFAULTS.otherMonthlyCosts;
  }
  return next;
};

const LOOKUP_STEPS = [
  "Searching property records...",
  "Fetching local rental comps...",
  "Estimating operating costs...",
  "Generating AI summary...",
];

const LOOKUP_TIMEOUT_MS = 28000;

const EMPTY_MANUAL_PROPERTY_DATA = {
  streetAddress: "",
  city: "",
  state: "",
  zip: "",
  beds: "",
  baths: "",
  sqft: "",
  targetRent: "",
  purchasePrice: "",
  propertyTaxAnnual: "",
  insurance: "",
  hoa: "",
  maintenance: "",
};

const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;

const MAX_IMAGE_DIM = 1600;

const IMAGE_QUALITY = 0.82;

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return prefersReducedMotion;
}

function RevealBlock({
  as = "section",
  className = "",
  delay = 0,
  direction = "up",
  startVisible = false,
  style,
  children,
  ...props
}) {
  const Tag = as;
  const prefersReducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef(null);
  const [isVisible, setIsVisible] = useState(prefersReducedMotion || startVisible);

  useEffect(() => {
    if (prefersReducedMotion || startVisible) {
      setIsVisible(true);
      return undefined;
    }

    const node = nodeRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }
    const bounds = node.getBoundingClientRect();
    if (bounds.top <= window.innerHeight * 1.02) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {return;}
          setIsVisible(true);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px 12% 0px",
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion, startVisible]);

  return (
    <Tag
      ref={nodeRef}
      className={`revealBlock ${isVisible ? "isVisible" : ""} ${className}`.trim()}
      data-reveal={direction}
      style={{ ...(style || {}), "--reveal-delay": `${delay}ms` }}
      {...props}
    >
      {children}
    </Tag>
  );
}

function MarketingCard({ eyebrow, title, text, accent = "default", compact = false, className = "" }) {
  return (
    <article className={`marketingCard marketingCard-${accent} ${compact ? "marketingCardCompact" : ""} ${className}`.trim()}>
      {eyebrow ? <div className="marketingCardEyebrow">{eyebrow}</div> : null}
      <h3 className="marketingCardTitle">{title}</h3>
      {text ? <p className="marketingCardText">{text}</p> : null}
    </article>
  );
}

function MarketingMetricCard({ label, value, detail, tone = "default", compact = false }) {
  return (
    <div className={`marketingMetricCard marketingMetric-${tone} ${compact ? "marketingMetricCardCompact" : ""}`.trim()}>
      <div className="marketingMetricLabel">{label}</div>
      <div className="marketingMetricValue">{value}</div>
      {detail ? <div className="marketingMetricDetail">{detail}</div> : null}
    </div>
  );
}

function EmptyState({ title, text, actions = [] }) {
  return (
    <div className="emptyState">
      <h4 className="emptyStateTitle">{title}</h4>
      {text ? <p className="emptyStateText">{text}</p> : null}
      {actions.length ? (
        <div className="emptyStateActions">
          {actions.map((action) => (
            <button key={action.label} className={`btn ${action.primary ? "btnPrimary" : "btnSecondary"}`} type="button" onClick={action.onClick} disabled={action.disabled}>
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function LoadingProgressCard({ activeStep = 0 }) {
  return (
    <div className="lookupProgressCard" role="status" aria-live="polite">
      <div className="lookupProgressTop">
        <div>
          <div className="sectionEyebrow">Lookup in progress</div>
          <div className="lookupFallbackTitle">{LOOKUP_STEPS[Math.min(activeStep, LOOKUP_STEPS.length - 1)]}</div>
        </div>
        <span className="spinner" aria-hidden="true" />
      </div>
      <div className="lookupSteps">
        {LOOKUP_STEPS.map((step, idx) => (
          <div key={step} className={`lookupStep ${idx === activeStep ? "isActive" : ""} ${idx < activeStep ? "isDone" : ""}`}>
            <span className="lookupStepDot" aria-hidden="true" />
            <span>{step}</span>
          </div>
        ))}
      </div>
      <div className="skeletonGrid" aria-hidden="true">
        {["Property overview", "Rent estimate", "ROI / cash-flow", "AI summary"].map((label) => (
          <div className="skeletonBlock" key={label}>
            <div className="skeleton skeletonLine skeletonLineShort" />
            <div className="skeleton skeletonLine skeletonLineLong" />
            <div className="skeleton skeletonLine" />
          </div>
        ))}
      </div>
    </div>
  );
}

export {
  runCalc,
  PLAN_IDS,
  PLAN_LOCAL_STORAGE_KEYS,
  getCheckoutPlanId,
  getEffectivePlanId,
  getPlanDefinition,
  getPlanLabel,
  getPlanMarketingFeatures,
  getUpgradeAuthMessage,
  getUsageLimit,
  isPaidPlan,
  normalizePlanId,
  planHasUnlimitedUsage,
  PRICING_PAGE_PLAN_IDS,
  API_BASE,
  GOOGLE_CLIENT_ID,
  GOOGLE_IDENTITY_SCRIPT_URL,
  SUPPORT_EMAIL,
  LEGAL_EMAIL,
  PARTNERSHIPS_EMAIL,
  LEGAL_UPDATED,
  CHANGELOG_UPDATED,
  LEGAL_VIEW_IDS,
  LEGAL_LINKS,
  CHANGELOG_RELEASES,
  LEGAL_ROUTE_REDIRECTS,
  US_STATE_CODES,
  US_STATE_NAMES,
  CANADIAN_PROVINCE_CODES,
  CANADIAN_PROVINCE_NAMES,
  CANADIAN_POSTAL_RE,
  US_ZIP_RE,
  SITE_ORIGIN,
  SITE_NAME,
  SOCIAL_IMAGE_URL,
  DEFAULT_SEO_DESCRIPTION,
  SEO_BY_VIEW,
  NOINDEX_VIEWS,
  HOMEPAGE_COMPARISON_ROWS,
  HOMEPAGE_SEO_TOPICS,
  HOMEPAGE_FAQS,
  loadGoogleIdentityScript,
  getViewPath,
  getAbsoluteUrl,
  getSeoForView,
  upsertMeta,
  upsertLink,
  upsertJsonLd,
  getOfferSchema,
  planIdIsPublicOffer,
  buildStructuredData,
  RoutedLink,
  normalizeAddressTokens,
  hasPhrase,
  hasAnyPhrase,
  getAddressCodeTokens,
  hasCodeToken,
  hasUsAddressSignal,
  hasCanadianAddressSignal,
  getMapboxCountryCode,
  isUsMapboxFeature,
  getUnsupportedAutofillMessage,
  getLocalStorage,
  safeStorageGet,
  safeStorageSet,
  safeStorageRemove,
  getSessionStorage,
  safeSessionGet,
  safeSessionSet,
  getPref,
  getFormatPrefs,
  fmtUSD,
  fmtPct,
  toNum,
  getUsableBenchmarkAmount,
  maskThousands,
  formatDate,
  extractAutofillMeta,
  normalizeAddressString,
  makeSelectedAddress,
  parseManualAddress,
  makeManualDefaults,
  getLookupIssue,
  hasUsablePropertySpecs,
  normalizeAiPayload,
  safeSourceLabel,
  buildManualAiSummary,
  isMissingOptionalDataComment,
  describeDealQuality,
  describeAreaSignals,
  buildGeneratedSummary,
  validateAnalysisValues,
  getSourceFooter,
  getSessionLabel,
  FIELD_LABELS,
  diffSnapshots,
  formatBytes,
  LS_KEY,
  GUEST_ANALYSIS_KEY,
  AUTH_REDIRECT_PATH_KEY,
  AUTH_ERROR_KEY,
  loadLS,
  saveLS,
  DEFAULTS,
  normalizeSavedValues,
  LOOKUP_STEPS,
  LOOKUP_TIMEOUT_MS,
  EMPTY_MANUAL_PROPERTY_DATA,
  MAX_ATTACHMENT_BYTES,
  MAX_IMAGE_DIM,
  IMAGE_QUALITY,
  usePrefersReducedMotion,
  RevealBlock,
  MarketingCard,
  MarketingMetricCard,
  EmptyState,
  LoadingProgressCard,
};
