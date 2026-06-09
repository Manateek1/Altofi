import "./App.css";
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import Inputs from "./utils/Inputs.jsx";
import { runCalc } from "./utils/calc.js";
import { generateSecureId } from "./utils/secureId.js";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import {
  getSupabaseAuthErrorMessage,
  supabase,
  supabaseConfigError,
} from "./utils/supabaseClient.js";
import { requestJson, supportMessage } from "./utils/http.js";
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
} from "./config/pricing.js";
// If you're on localhost, call the deployed API instead.
// Replace the domain if your Vercel URL is different.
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

/* ---------- Global CSS: full-bleed dark + density + print ---------- */
function Styles() {
  return (
    <style>{`
      @import url("https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700;800&display=swap");

      :root {
        --bg: #f6f8f6;
        --bg-2: #e9efeb;
        --ink: #17211d;
        --muted: #65716c;
        --card: #ffffff;
        --surface: #f8faf8;
        --border: #d8e0db;
        --border-soft: rgba(196, 208, 201, 0.72);
        --input-bg: #ffffff;
        --accent: #2D5A4C;
        --accent-2: #1E3D34;
        --accent-soft: rgba(45, 90, 76, 0.1);
        --success: #187f5a;
        --danger: #b5473c;
        --warning: #b9822e;
        --shadow: rgba(23, 33, 29, 0.14);
        --radius-card: 8px;
        --radius-panel: 12px;
        --radius-shell: 18px;
        --ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
        --ease-quick: cubic-bezier(0.2, 0.9, 0.24, 1);
        --motion-quick: 190ms;
        --motion-base: 240ms;
        --motion-soft: 300ms;
        --motion-reveal: 2000ms;
      }
      .theme-dark {
        --bg: #08100d;
        --bg-2: #101a16;
        --ink: #f6fbf8;
        --muted: #aebbb5;
        --card: #111b17;
        --surface: #0d1713;
        --border: #25342e;
        --border-soft: rgba(55, 75, 67, 0.68);
        --input-bg: #0d1713;
        --accent: #2D5A4C;
        --accent-2: #74C6A7;
        --accent-soft: rgba(116, 198, 167, 0.12);
        --success: #8bd8b8;
        --danger: #f08a80;
        --warning: #e3b66f;
        --shadow: rgba(3, 6, 10, 0.75);
      }

      *,*::before,*::after { box-sizing: border-box; }
      html, body, #root { height: 100%; }
      html { overflow-y: scroll; scrollbar-gutter: stable both-edges; background: var(--bg); scroll-behavior: smooth; }
      body {
        margin: 0;
        color: var(--ink);
        font: 15px/1.55 "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background:
          radial-gradient(900px 520px at 12% -12%, rgba(45, 90, 76, 0.12) 0%, rgba(246,248,246,0) 60%),
          radial-gradient(820px 520px at 100% 0%, rgba(148, 163, 184, 0.18) 0%, rgba(246,248,246,0) 65%),
          linear-gradient(180deg, var(--bg), var(--bg-2));
      }
      .theme-dark body {
        background:
          radial-gradient(900px 520px at 12% -12%, rgba(45, 90, 76, 0.26) 0%, rgba(8,16,13,0) 60%),
          radial-gradient(820px 520px at 100% 0%, rgba(70, 93, 84, 0.24) 0%, rgba(8,16,13,0) 65%),
          linear-gradient(180deg, var(--bg), var(--bg-2));
      }
      a { color: var(--accent); }
      button, input, select, textarea { font: inherit; }
      input, select, textarea { min-width: 0; }
      ::selection { background: rgba(45,90,76,0.2); }
      .appShell {
        min-height: 100%;
      }
      .appLayout {
        display: grid;
        grid-template-columns: 1fr;
        gap: 22px;
        min-width: 0;
      }
      .appLayout > * { min-width: 0; }
      .sideNav {
        position: sticky;
        top: 24px;
        align-self: start;
        background: var(--card);
        border: 1px solid var(--border-soft);
        border-radius: 18px;
        padding: 14px;
        box-shadow: 0 12px 26px -22px var(--shadow);
        display: grid;
        gap: 12px;
      }
      .sideNav.collapsed { display: none; }
      .sideNavHeader { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .sideNavTitle { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; font-size: 11px; color: var(--muted); }
      .sideNavToggle { border: 1px solid var(--border); background: transparent; border-radius: 10px; padding: 6px 8px; cursor: pointer; }
      .sideNavList { display: grid; gap: 6px; }
      .sideNavItem {
        display: flex;
        align-items: center;
        gap: 10px;
        border: 1px solid transparent;
        background: transparent;
        border-radius: 10px;
        padding: 8px 10px;
        cursor: pointer;
        color: var(--ink);
        text-align: left;
      }
      .sideNavItem.active { background: var(--accent-soft); border-color: rgba(45,90,76,0.3); }
      .theme-dark .sideNavItem.active { background: var(--accent-soft); border-color: rgba(116,198,167,0.3); }
      .sideNavText { font-weight: 600; }
      .sideNavItem .pillTag { font-size: 10px; padding: 2px 8px; }
      .sideNavSection { display: grid; gap: 8px; }
      .recentList { display: grid; gap: 6px; }
      .recentItem {
        border: 1px solid var(--border-soft);
        border-radius: 10px;
        padding: 8px 10px;
        background: transparent;
        text-align: left;
        cursor: pointer;
      }
      .recentTitle { font-weight: 600; font-size: 13px; }
      .recentMeta { font-size: 12px; color: var(--muted); }
      .sideNav.collapsed .sideNavText,
      .sideNav.collapsed .sideNavTitle,
      .sideNav.collapsed .recentList,
      .sideNav.collapsed .sideNavSection { display: none; }
      .sideNav.collapsed .sideNavItem { justify-content: center; padding: 8px; }
      .sideNav.collapsed .sideNavToggle { width: 100%; }
      .breadcrumbs {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.14em;
        margin: 6px 0 12px;
      }
      .breadcrumbSep { opacity: 0.5; }
      .statusPill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 600;
        border: 1px solid transparent;
      }
      .statusActive { background: rgba(45,90,76,0.16); border-color: rgba(45,90,76,0.4); }
      .statusTrial { background: rgba(116,198,167,0.18); border-color: rgba(116,198,167,0.55); }
      .statusWarn { background: rgba(219,165,91,0.2); border-color: rgba(219,165,91,0.5); }
      .statusInactive { background: rgba(95,102,110,0.18); border-color: rgba(95,102,110,0.4); }
      .offlineBanner,
      .shareBanner,
      .undoBanner {
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 10px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin: 10px 0 14px;
        background: var(--card);
      }
      .offlineBanner { background: rgba(219,165,91,0.15); border-color: rgba(219,165,91,0.4); }
      .shareBanner { background: rgba(76,125,177,0.14); border-color: rgba(76,125,177,0.45); }
      .undoBanner { background: rgba(45,90,76,0.14); border-color: rgba(45,90,76,0.45); }
      .bannerTitle { font-weight: 600; }
      .bannerMeta { font-size: 13px; color: var(--muted); }
      .bannerActions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }

      .globalSearch {
        display: grid;
        gap: 8px;
        min-width: 260px;
      }
      .globalSearchRow { display: flex; align-items: center; gap: 8px; }
      .globalSearchInput {
        flex: 1;
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 8px 12px;
        background: var(--input-bg);
        color: var(--ink);
      }
      .searchChips { display: flex; flex-wrap: wrap; gap: 6px; }
      .searchChip {
        border: 1px solid var(--border);
        background: var(--card);
        color: var(--ink);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        cursor: pointer;
      }
      .searchChipRemove { margin-left: 6px; opacity: 0.6; }

      .saveBar {
        position: sticky;
        bottom: 16px;
        margin-top: 16px;
        background: var(--card);
        border: 1px solid var(--border-soft);
        border-radius: 14px;
        padding: 10px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        box-shadow: 0 16px 26px -24px var(--shadow);
      }
      .saveStatus { font-size: 13px; color: var(--muted); }

      .btn.btnSecondary,
      .btnSecondary {
        background: var(--surface);
        border-color: var(--border);
        color: var(--ink);
      }
      .theme-dark .btn.btnSecondary,
      .theme-dark .btnSecondary {
        background: #16221d;
        border-color: var(--border);
        color: var(--ink);
      }

      .iconBtn {
        border: 1px solid var(--border);
        background: transparent;
        border-radius: 8px;
        padding: 4px 8px;
        font-size: 12px;
        cursor: pointer;
      }
      .inlineLink {
        background: transparent;
        border: 0;
        padding: 0;
        color: inherit;
        cursor: pointer;
        font-weight: 600;
      }

      .skeleton {
        position: relative;
        overflow: hidden;
        background: rgba(210, 205, 196, 0.35);
        border-radius: 10px;
      }
      .theme-dark .skeleton { background: rgba(42,58,82,0.45); }
      .skeleton::after {
        content: "";
        position: absolute;
        inset: 0;
        transform: translateX(-100%);
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
        animation: shimmer 1.3s infinite;
      }
      @keyframes shimmer {
        100% { transform: translateX(100%); }
      }

      .tableControls { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
      .tableWrap thead th {
        position: sticky;
        top: 0;
        background: var(--card);
        z-index: 1;
      }
      .tableCards { display: none; gap: 12px; }
      .tableCard {
        border: 1px solid var(--border-soft);
        border-radius: 14px;
        padding: 12px;
        background: var(--card);
      }
      .tableCardRow { display:flex; justify-content: space-between; gap: 10px; }
      .tableCardLabel { font-size: 12px; color: var(--muted); }

      .columnMenu { min-width: 220px; }
      .columnItem { display:flex; align-items:center; gap:8px; font-size: 13px; }

      .tagWrap { display:flex; flex-wrap:wrap; gap:6px; }
      .tagChip {
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 3px 8px;
        font-size: 11px;
        background: rgba(45,90,76,0.12);
      }
      .theme-dark .tagChip { background: rgba(116,198,167,0.16); }

      .inlineEdit {
        width: 100%;
        padding: 6px 8px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--ink);
      }

      .onboardingCard {
        border: 1px solid var(--border-soft);
        border-radius: 16px;
        padding: 16px;
        background: var(--card);
        display: grid;
        gap: 10px;
        box-shadow: 0 14px 30px -26px var(--shadow);
      }
      .checkItem { display:flex; align-items:center; gap:8px; font-size: 14px; }
      .checkDone { color: var(--accent); font-weight: 600; }

      @media (max-width: 1100px) {
        .appLayout { grid-template-columns: 1fr; }
        .sideNav { position: relative; top: 0; }
      }
      @media (max-width: 900px) {
        .tableWrap.tablePrimary { display: none; }
        .tableCards { display: grid; }
        .metricGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .metricGridCompact { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .inputGridTwo,
        .inputGridThree { grid-template-columns: 1fr; }
        .financeGrid { grid-template-columns: 1fr; }
        .financeSummaryGrid { grid-template-columns: 1fr; }
        .breakdownGrid { grid-template-columns: 1fr; }
        .underwritingSplit { grid-template-columns: 1fr; }
        .underwritingWorkspace { grid-template-columns: 1fr; }
        .underwritingResultsPanel { position: relative; top: 0; }
        .chartGrid { grid-template-columns: 1fr; }
        .draftInsightPanel { position: static; }
        .breakdownSections { grid-template-columns: 1fr; }
      }
      @media (max-width: 620px) {
        .wrap { padding: 18px 14px 64px; }
        .card,
        .homeCard,
        .marketingCard,
        .marketingMetricCard,
        .marketingPlanCard,
        .marketingChecklistItem,
        .underwritingPanel,
        .underwritingResultsPanel {
          padding: 16px;
        }
        .barSticky { margin: -16px -16px 16px -16px; padding: 12px 16px; }
        .metricGrid { grid-template-columns: 1fr; }
        .metricGridCompact { grid-template-columns: 1fr; }
        .underwritingResultGrid { grid-template-columns: 1fr; }
        .rentBandRow { grid-template-columns: 66px minmax(0, 1fr); }
        .rentBandRow .mono { grid-column: 1 / -1; text-align: right; }
        .snapshotActions { justify-content: flex-start; }
        .simpleReportItem { grid-template-columns: 1fr; align-items: stretch; }
      }

      .wrap { width: 100%; max-width: 1680px; margin: 0 auto; padding: 28px 24px 80px; }
      .title { font-family: "DM Serif Display", "Inter", serif; font-size: 38px; font-weight: 400; margin: 0 0 6px; }
      .sub { color: var(--muted); margin: 0 0 16px; }
      .grid { display: grid; gap: 24px; align-items: start; }
      @media (min-width: 980px) { .grid { grid-template-columns: minmax(520px, 620px) minmax(0,1fr); } }

      .card {
        background: var(--card);
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 24px;
        box-shadow: 0 16px 36px -30px var(--shadow);
      }
      .row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 0; }
      .label { color: var(--muted); font-size: 13px; }
      .theme-dark .row { color: var(--ink); }
      .hr { border-top: 1px solid var(--border); margin: 12px 0; }
      .pos { color: var(--success); font-weight: 700; }
      .neg { color: var(--danger); font-weight: 700; }
      .mono { font-variant-numeric: tabular-nums; }
      .theme-dark .mono { color: var(--ink); }

      .barSticky {
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--card);
        margin: -24px -24px 18px -24px;
        padding: 14px 24px;
        border-bottom: 1px solid var(--border);
        border-top-left-radius: var(--radius-card);
        border-top-right-radius: var(--radius-card);
      }
      .bar { display:flex; gap:10px; align-items:center; flex-wrap: wrap; justify-content:flex-end; }
      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 38px;
        background: var(--card);
        color: var(--ink);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 8px 14px;
        cursor: pointer;
        font-weight: 700;
        line-height: 1.2;
        text-decoration: none;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .theme-dark .btn {
        background: #16221d;
        border-color: var(--border);
        color: var(--ink);
      }
      .btn:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.35); box-shadow: 0 14px 22px -18px var(--shadow); }
      .theme-dark .btn:hover { border-color: var(--accent); box-shadow: 0 10px 20px -14px var(--shadow); }
      .btn:active { transform: translateY(0) scale(0.985); }
      .btn:disabled { opacity: .55; cursor: not-allowed; transform: none; box-shadow: none; }
      .inputSm, .selectSm {
        box-sizing: border-box;
        min-width: 0;
        height: 40px;
        padding: 9px 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--input-bg);
        color: var(--ink);
        font-size: 14px;
        line-height: 1.2;
        outline: none;
        transition:
          border-color var(--motion-quick) ease,
          box-shadow var(--motion-base) var(--ease-standard),
          background-color var(--motion-quick) ease,
          transform 170ms var(--ease-quick);
      }
      .theme-dark .inputSm, .theme-dark .selectSm {
        background: var(--input-bg);
        color: var(--ink);
        border-color: var(--border);
      }
      .inputSm:hover, .selectSm:hover { border-color: rgba(45,90,76,0.28); }
      .theme-dark .inputSm:hover, .theme-dark .selectSm:hover { border-color: rgba(116,198,167,0.34); }
      .inputSm:focus, .selectSm:focus {
        border-color: rgba(45,90,76,0.48);
        box-shadow: 0 0 0 3px rgba(45,90,76,0.12);
        transform: translateY(-1px);
      }
      .theme-dark .inputSm:focus, .theme-dark .selectSm:focus {
        border-color: rgba(116,198,167,0.55);
        box-shadow: 0 0 0 3px rgba(116,198,167,0.14);
      }
      .autoWrap { position: relative; min-width: 0; }
      .autoWrap .inputSm { width: 100%; }
      .autoRow { display:grid; grid-template-columns: minmax(0, 1fr) auto; gap:12px; align-items:end; }
      .autoRow .btn { min-height: 40px; }
      .autoList {
        position: absolute;
        top: 44px;
        left: 0;
        right: 0;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 12px;
        z-index: 20;
        overflow: hidden;
        box-shadow: 0 12px 22px -18px var(--shadow);
      }
      .theme-dark .autoList { background: var(--card); }
      .autoItem {
        display: block;
        width: 100%;
        text-align: left;
        background: transparent;
        border: 0;
        color: var(--ink);
        padding: 10px 12px;
        cursor: pointer;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .autoItem:hover { transform: translateX(2px); background: var(--accent-soft); }
      .theme-dark .autoItem:hover { background: var(--accent-soft); }
      .spinner { width: 14px; height: 14px; border: 2px solid #d6d1c8; border-top-color: var(--accent); border-radius: 50%; display: inline-block; animation: spin 0.8s linear infinite; }
      .errorInline { color: #b5473c; font-size: 12px; margin-top: 6px; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .chips { display:flex; gap:8px; flex-wrap:wrap; margin:8px 0 6px 0; }
      .chip {
        border: 1px solid var(--border);
        background: var(--card);
        color: var(--ink);
        border-radius: 999px;
        padding: 6px 10px;
        cursor: pointer;
        font-size: 13px;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease;
      }
      .chip:hover { transform: translateY(-1px); border-color: #cdbfae; box-shadow: 0 10px 18px -18px var(--shadow); }
      .chip:active { transform: translateY(0) scale(0.985); }
      .theme-dark .chip:hover { border-color: var(--accent); }
      .theme-dark .chip {
        background: var(--card);
        border-color: var(--border);
        color: var(--ink);
      }
      .sliderHeader { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom: 10px; }
      .sliderInput { width:100%; accent-color: var(--accent); }
      .hintWrap { margin-top: 6px; }
      .hint { font-size: 12px; color: #9a7b2e; }
      .summaryBox {
        margin-top: 14px;
        border: 1px solid var(--border);
        border-left: 4px solid var(--accent);
        border-radius: 14px;
        padding: 14px 16px;
        background: var(--card);
        box-shadow: 0 16px 26px -22px var(--shadow);
      }
      .summaryHeader { display:flex; align-items:center; gap:10px; margin-bottom: 10px; flex-wrap: wrap; }
      .summaryTitle { font-size: 13px; color: var(--muted); margin: 0; letter-spacing: 0.12em; text-transform: uppercase; }
      .summaryMeta { font-size: 11px; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
      .summaryHeader .summaryMeta { margin-left: auto; }
      .summaryBody { white-space: pre-wrap; font-size: 14px; color: var(--ink); line-height: 1.7; }
      .summaryDetailed { display: grid; gap: 12px; }
      .summaryLine { margin: 0; }
      .summaryBullet { position: relative; padding-left: 16px; }
      .summaryBullet::before { content: "•"; position: absolute; left: 0; color: var(--accent); }
      .summaryLabel { font-weight: 600; color: var(--ink); }
      .summaryEmpty { color: var(--muted); }
      .summaryError { color: #b5473c; font-size: 12px; margin-top: 6px; }
      .summaryWarning {
        border: 1px solid rgba(219,165,91,0.45);
        border-radius: 12px;
        background: rgba(219,165,91,0.14);
        padding: 10px 12px;
        color: var(--ink);
        font-size: 13px;
      }
      .rentEvidencePanel {
        margin-top: 12px;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 14px;
        display: grid;
        gap: 10px;
      }
      .rentEvidenceHeader {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .rentEvidenceValue {
        margin-top: 2px;
        font-size: 1.45rem;
        line-height: 1.1;
        font-weight: 800;
        color: var(--ink);
      }
      .rentConfidenceBadge {
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--muted);
        background: var(--card);
      }
      .rentConfidenceBadge.high { color: #1f6b48; border-color: rgba(31,107,72,0.32); background: rgba(31,107,72,0.1); }
      .rentConfidenceBadge.medium { color: #8a641e; border-color: rgba(219,165,91,0.45); background: rgba(219,165,91,0.14); }
      .rentConfidenceBadge.low { color: #9b3d34; border-color: rgba(181,71,60,0.28); background: rgba(181,71,60,0.1); }
      .rentEvidenceRange,
      .rentEvidenceStats,
      .rentEvidenceBenchmarks {
        display: flex;
        align-items: center;
        gap: 8px 14px;
        flex-wrap: wrap;
        font-size: 13px;
      }
      .rentEvidenceRange { justify-content: space-between; color: var(--muted); }
      .rentEvidenceRange strong { color: var(--ink); font-size: 15px; }
      .rentEvidenceStats span,
      .rentEvidenceBenchmarks span {
        border: 1px solid var(--border-soft);
        border-radius: 999px;
        padding: 4px 8px;
        color: var(--muted);
        background: var(--card);
      }
      .rentEvidenceSources { color: var(--muted); font-size: 12px; line-height: 1.5; }
      .rentEvidenceWarnings {
        display: grid;
        gap: 5px;
        color: #8a641e;
        font-size: 12px;
        line-height: 1.45;
      }
      .structuredSummary { display: grid; gap: 16px; }
      .structuredCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 16px;
        background: var(--surface);
        display: grid;
        gap: 8px;
      }
      .structuredCardWide { grid-column: 1 / -1; }
      .structuredTitle { margin: 0; font-size: 14px; font-weight: 700; color: var(--ink); }
      .structuredText { margin: 0; color: var(--ink); font-size: 14px; line-height: 1.65; }
      .dealSummaryLead {
        margin: 0;
        color: var(--ink);
        font-size: clamp(1.12rem, 1.8vw, 1.4rem);
        font-weight: 800;
        line-height: 1.25;
      }
      .dealSummaryExplanation {
        margin: 0;
        color: var(--muted);
        font-size: 14px;
        line-height: 1.6;
      }
      .structuredList { margin: 0; padding-left: 18px; display:grid; gap: 6px; color: var(--ink); }
      .summaryMetricGrid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .summaryMetricCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 14px;
        display: grid;
        gap: 5px;
        min-width: 0;
      }
      .summaryMetricValue {
        color: var(--ink);
        font-size: clamp(1.05rem, 1.8vw, 1.35rem);
        font-weight: 800;
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
      }
      .summaryMetricHint { color: var(--muted); font-size: 12px; line-height: 1.35; }
      .summaryInsightGrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .summaryTakeawayCard {
        border-left: 4px solid rgba(219,165,91,0.68);
      }
      .summaryCashFlowCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 16px;
        display: grid;
        gap: 10px;
      }
      .summaryCashFlowRows { display: grid; gap: 4px; }
      .summaryCashFlowRow {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 16px;
        padding: 5px 0;
        font-size: 13px;
      }
      .summaryCashFlowRow span:last-child {
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--ink);
        white-space: nowrap;
      }
      .summaryCashFlowNet {
        margin-top: 4px;
        padding-top: 9px;
        border-top: 1px solid var(--border);
      }
      .summaryCashFlowNet span {
        font-size: 14px;
        font-weight: 800;
      }
      .summarySourceRow {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 16px;
        color: var(--muted);
        font-size: 12px;
        line-height: 1.5;
      }
      .summarySourceRow span { white-space: nowrap; }
      .theme-dark .summaryBox { background: var(--card); border-color: var(--border); }
      .theme-dark .summaryTitle { color: var(--muted); }
      .theme-dark .summaryBody { color: var(--ink); }
      .theme-dark .summaryEmpty { color: var(--muted); }
      .summaryCenterWrap { display: flex; justify-content: center; margin: 10px 0 20px; }
      .summaryBoxWide { max-width: 100%; width: 100%; }
      .addressFieldHeader {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 14px;
        margin-bottom: 10px;
      }
      .addressTitleRow {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .addressLabel {
        color: var(--ink);
        font-size: 13px;
        font-weight: 700;
      }
      .addressHint {
        color: var(--muted);
        font-size: 12px;
        margin-top: 3px;
      }
      .addressBadge {
        border: 1px solid var(--border);
        border-radius: 999px;
        color: var(--muted);
        background: var(--surface);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        line-height: 1;
        padding: 6px 9px;
        text-transform: uppercase;
        white-space: nowrap;
      }
      .workflowSteps {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }
      .workflowStep {
        display: inline-flex;
        align-items: center;
        min-height: 28px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface);
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        line-height: 1.2;
        padding: 6px 10px;
      }
      .workflowStep.active {
        border-color: rgba(45,90,76,0.28);
        background: rgba(45,90,76,0.1);
        color: var(--accent);
      }
      .workflowStep.complete {
        border-color: rgba(24,127,90,0.35);
        color: var(--success);
      }
      .emptyState {
        border: 1px dashed var(--border);
        border-radius: 14px;
        padding: 18px;
        background: rgba(255,255,255,0.4);
        display: grid;
        gap: 10px;
      }
      .theme-dark .emptyState { background: rgba(17,24,38,0.55); }
      .emptyStateTitle { margin: 0; font-size: 16px; font-weight: 700; color: var(--ink); }
      .emptyStateText { margin: 0; color: var(--muted); font-size: 13px; }
      .emptyStateActions { display:flex; flex-wrap:wrap; gap:8px; }
      .lookupProgressCard,
      .lookupFallback {
        border: 1px solid var(--border-soft);
        border-radius: 16px;
        background: var(--card);
        box-shadow: 0 16px 26px -24px var(--shadow);
      }
      .lookupProgressCard { margin-top: 14px; padding: 14px; display: grid; gap: 12px; }
      .lookupProgressTop { display:flex; justify-content:space-between; align-items:center; gap:12px; }
      .lookupSteps { display:grid; gap: 8px; }
      .lookupStep { display:flex; align-items:center; gap: 10px; color: var(--muted); font-size: 13px; }
      .lookupStep.isActive { color: var(--ink); font-weight: 700; }
      .lookupStepDot { width: 9px; height: 9px; border-radius: 999px; background: var(--border); }
      .lookupStep.isDone .lookupStepDot,
      .lookupStep.isActive .lookupStepDot { background: var(--accent); }
      .skeletonGrid { display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
      .skeletonBlock { min-height: 86px; border: 1px solid var(--border-soft); border-radius: 14px; padding: 12px; display: grid; gap: 10px; }
      .skeletonLine { height: 12px; }
      .skeletonLineShort { width: 58%; }
      .skeletonLineLong { width: 86%; }
      .lookupFallback { margin-top: 14px; padding: 16px; display: grid; gap: 14px; }
      .lookupFallbackHeader { display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; }
      .lookupFallbackTitle { margin: 0; font-size: 17px; font-weight: 700; }
      .lookupFallbackText { margin: 4px 0 0; color: var(--muted); font-size: 13px; }
      .manualGrid { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
      .manualGrid .wide { grid-column: span 2; }
      .desktopUnderwritingForm { display: block; }
      .mobileUnderwritingWizard { display: none; }
      .wizardPanel { display: grid; gap: 12px; }
      .wizardProgress { display:flex; gap: 6px; }
      .wizardDot { flex: 1; height: 4px; border-radius: 999px; background: var(--border); }
      .wizardDot.active { background: var(--accent); }
      .wizardSticky {
        position: sticky;
        bottom: 0;
        z-index: 4;
        margin: 12px -18px -18px;
        padding: 12px 18px;
        background: var(--card);
        border-top: 1px solid var(--border-soft);
        display:flex;
        gap: 8px;
        justify-content: space-between;
      }
      @media (max-width: 620px) {
        .manualGrid { grid-template-columns: 1fr; }
        .manualGrid .wide { grid-column: auto; }
        .desktopUnderwritingForm { display: none; }
        .mobileUnderwritingWizard { display: grid; gap: 12px; }
        .autoRow { grid-template-columns: 1fr; align-items: stretch; }
        .autoWrap { width: 100%; }
        .tourCard { bottom: 92px; }
      }
      .autoHint { font-size: 12px; color: var(--muted); margin-top: 6px; }
      .footerNote { margin-top: 26px; text-align: center; font-size: 12px; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
      .appFooter {
        margin-top: 40px;
        padding: 22px 24px;
        border: 1px solid var(--border-soft);
        border-radius: 18px;
        background:
          linear-gradient(135deg, rgba(45,90,76,0.08), rgba(255,255,255,0.7)),
          var(--card);
        box-shadow: 0 16px 34px -30px var(--shadow);
        display: grid;
        grid-template-columns: minmax(260px, 420px) minmax(0, 1fr);
        align-items: start;
        justify-content: space-between;
        gap: 24px;
        color: var(--muted);
        font-size: 13px;
      }
      .theme-dark .appFooter {
        background:
          linear-gradient(135deg, rgba(116,198,167,0.08), rgba(17,27,23,0.78)),
          var(--card);
      }
      .footerBrand { display: grid; gap: 7px; max-width: 420px; }
      .footerBrandName {
        color: var(--ink);
        font-family: "DM Serif Display", "Inter", serif;
        font-weight: 400;
        font-size: 24px;
        line-height: 1;
      }
      .footerTagline { color: var(--muted); line-height: 1.55; max-width: 34rem; }
      .footerCopy { color: var(--muted); font-size: 12px; }
      .footerLinks {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-content: flex-start;
        gap: 10px;
      }
      .footerLink {
        border: 1px solid transparent;
        border-radius: 999px;
        padding: 7px 10px;
        color: var(--muted);
        background: transparent;
        text-decoration: none;
        font-weight: 650;
        line-height: 1;
        white-space: nowrap;
      }
      .footerLink:hover {
        color: var(--ink);
        border-color: var(--border);
        background: var(--surface);
        text-decoration: none;
      }
      .inlineLegalLink {
        color: var(--accent);
        font-weight: 650;
        text-decoration: none;
      }
      .inlineLegalLink:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      .legalPage {
        display: grid;
        gap: 16px;
        width: min(920px, 100%);
        margin: 0 auto;
      }
      .legalHero {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--card);
        padding: clamp(22px, 4vw, 34px);
        box-shadow: 0 16px 36px -30px var(--shadow);
      }
      .legalGrid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
      }
      .legalCardLink {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--card);
        color: var(--ink);
        padding: 16px;
        text-decoration: none;
        display: grid;
        gap: 6px;
      }
      .legalCardLink:hover {
        border-color: rgba(45,90,76,0.34);
        box-shadow: 0 14px 28px -26px var(--shadow);
      }
      .legalSection {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--card);
        padding: clamp(18px, 3vw, 24px);
        display: grid;
        gap: 12px;
      }
      .legalSection h3,
      .legalSection p,
      .legalSection ul {
        margin: 0;
      }
      .legalSection ul {
        padding-left: 18px;
        color: var(--muted);
      }
      .legalFinePrint,
      .legalMicrocopy {
        color: var(--muted);
        font-size: 14px;
        line-height: 1.68;
      }
      .legalMicrocopy {
        font-size: 12px;
        margin-top: 10px;
      }
      .changelogPage {
        width: min(980px, 100%);
      }
      .changelogList {
        display: grid;
        gap: 14px;
      }
      .changelogRelease {
        position: relative;
        overflow: hidden;
      }
      .changelogRelease::before {
        content: "";
        position: absolute;
        inset: 0 auto 0 0;
        width: 4px;
        background: linear-gradient(180deg, var(--accent), var(--accent-2));
      }
      .changelogReleaseHeader {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
      }
      .changelogBadge {
        border: 1px solid rgba(45,90,76,0.2);
        border-radius: 999px;
        background: rgba(45,90,76,0.1);
        color: var(--accent);
        font-size: 12px;
        font-weight: 750;
        line-height: 1;
        padding: 7px 10px;
        white-space: nowrap;
      }
      .theme-dark .changelogBadge {
        border-color: rgba(116,198,167,0.28);
        background: rgba(116,198,167,0.14);
      }
      .changelogTitle {
        margin: 0;
        color: var(--ink);
        font-size: 16px;
      }
      .changelogItems {
        display: grid;
        gap: 8px;
      }
      .privacyChoices {
        display: grid;
        gap: 10px;
      }
      .privacyChoice {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 12px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 14px;
      }
      .privacyChoiceText {
        display: grid;
        gap: 4px;
      }
      .privacyChoiceTitle {
        color: var(--ink);
        font-weight: 700;
      }
      .privacyChoiceMeta {
        color: var(--muted);
        font-size: 12px;
      }
      .privacyNotice {
        position: fixed;
        left: 16px;
        right: 16px;
        bottom: 16px;
        z-index: 30;
        max-width: 760px;
        margin: 0 auto;
        border: 1px solid var(--border-soft);
        border-radius: 12px;
        background: var(--card);
        box-shadow: 0 18px 36px -26px var(--shadow);
        padding: 10px 12px;
        color: var(--muted);
        font-size: 12px;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
      }
      .privacyNoticeActions {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      @media (max-width: 700px) {
        .appFooter {
          grid-template-columns: 1fr;
          padding: 20px;
          margin-top: 28px;
        }
        .footerLinks { justify-content: flex-start; gap: 8px; }
        .summaryMetricGrid,
        .summaryInsightGrid { grid-template-columns: 1fr; }
        .summarySourceRow span { white-space: normal; }
        .privacyNotice {
          align-items: flex-start;
          flex-direction: column;
        }
        .privacyNoticeActions { justify-content: flex-start; }
      }
      .rentmaxShell { position: relative; }
      .rentmaxContent {
        position: relative;
        z-index: 1;
        width: min(100%, 1560px);
        max-width: 1560px;
        margin: 0 auto;
        padding-top: 32px;
        min-width: 0;
      }
      .rentmaxShell.loading .rentmaxContent { filter: blur(2px); pointer-events: none; }
      .rentmaxOverlay {
        position: fixed;
        inset: 0;
        display: grid;
        place-items: center;
        background: rgba(244, 243, 239, 0.6);
        z-index: 80;
        padding: 16px;
        border-radius: 0;
        backdrop-filter: none;
      }
      .theme-dark .rentmaxOverlay { background: rgba(10, 15, 22, 0.7); }
      .rentmaxOverlayCard {
        display: grid;
        justify-items: center;
        align-items: center;
        gap: 12px;
        width: min(360px, calc(100% - 32px));
        padding: 20px;
        border-radius: var(--radius-card);
        border: 1px solid var(--border);
        background: var(--card);
        font-weight: 600;
        box-shadow: 0 16px 28px -22px var(--shadow);
        text-align: center;
      }
      .loadingLines {
        display: grid;
        gap: 8px;
        width: 100%;
      }
      .loadingLine {
        height: 10px;
        border-radius: 999px;
      }
      .rentmaxTabs { display:flex; gap:10px; flex-wrap:wrap; margin: 18px 0 6px; min-width: 0; }
      .rentmaxTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.9);
        color: var(--ink);
        padding: 9px 16px;
        border-radius: 10px;
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .theme-dark .rentmaxTab { background: rgba(13,23,19,0.9); }
      .rentmaxTabActive { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 14px 22px -18px rgba(45,90,76,0.55); }
      .rentmaxTab:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.34); box-shadow: 0 12px 20px -18px var(--shadow); }
      .theme-dark .rentmaxTab:hover { border-color: rgba(116,198,167,0.42); }
      .rentmaxTab:active { transform: translateY(0) scale(0.985); }
      @media (max-width: 760px) {
        .rentmaxContent { padding-top: 20px; }
        .rentmaxTabs {
          flex-wrap: nowrap;
          overflow-x: auto;
          padding: 0 4px 8px 0;
          margin-right: -10px;
          scroll-snap-type: x proximity;
          -webkit-overflow-scrolling: touch;
        }
        .rentmaxTab {
          flex: 0 0 auto;
          scroll-snap-align: start;
        }
      }
      .cloudBox { border:1px solid var(--border); border-radius:14px; padding:14px; background: var(--card); }
      .cloudTitle { font-size: 13px; color: var(--muted); margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.12em; }
      .cloudRow { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
      .cloudInput { flex:1; min-width: 180px; }
      .cloudError { color: #b5473c; font-size: 12px; margin-top: 6px; }
      .theme-dark .cloudError { color: #ffd1d1; }
      .topBar { display:flex; align-items:center; gap:16px; padding: 8px 0 22px; flex-wrap: wrap; }
      .topRight { display:flex; align-items:center; gap:12px; margin-left:auto; flex-wrap: wrap; }
      .brand {
        display:flex;
        align-items:center;
        gap:12px;
        background: transparent;
        border: 0;
        padding: 0;
        text-align: left;
        cursor: pointer;
        color: inherit;
      }
      .brandMark {
        width: 42px;
        height: 42px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        font-weight: 700;
        letter-spacing: 0.05em;
        background: var(--accent);
        color: #fff;
      }
      .theme-dark .brandMark { background: var(--accent); }
      .brandText { display:flex; flex-direction:column; }
      .brandName { font-family: "DM Serif Display", serif; font-size: 24px; margin: 0; }
      .brandTag { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); }
      .topLinks { display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:flex-end; }
      .navTabs {
        display:flex;
        gap:4px;
        padding: 5px;
        border-radius: 14px;
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.86);
        box-shadow: 0 12px 24px -20px var(--shadow);
      }
      .theme-dark .navTabs { background: rgba(13,23,19,0.92); box-shadow: none; }
      .navMenuWrap { position: relative; }
      .navBtn {
        border: 0;
        background: transparent;
        color: var(--ink);
        padding: 8px 12px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 600;
        white-space: nowrap;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease,
          box-shadow var(--motion-base) var(--ease-standard);
      }
      .navBtn:hover { transform: translateY(-1px); background: var(--accent-soft); }
      .navBtn.active { background: var(--accent); color: #fff; box-shadow: 0 8px 18px -14px rgba(45,90,76,0.72); }
      .theme-dark .navBtn { color: var(--ink); }
      .theme-dark .navBtn:hover { background: rgba(116,198,167,0.12); }
      .theme-dark .navBtn.active { background: var(--accent); color: #f8fbf9; }
      .navMenu {
        position: absolute;
        left: 0;
        right: auto;
        top: 42px;
        min-width: 180px;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 6px;
        display: grid;
        gap: 4px;
        box-shadow: 0 14px 26px -20px var(--shadow);
        z-index: 20;
      }
      .navMenuItem {
        width: 100%;
        border: 0;
        background: transparent;
        color: var(--ink);
        text-align: left;
        padding: 8px 10px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .navMenuItem:hover { transform: translateX(2px); background: var(--accent-soft); }
      .theme-dark .navMenuItem:hover { background: var(--accent-soft); }
      .topActions { display:flex; align-items:center; gap:8px; }
      .ghostBtn {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.42);
        color: var(--ink);
        border-radius: 10px;
        padding: 8px 12px;
        cursor: pointer;
        font-weight: 700;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .ghostBtn:hover {
        transform: translateY(-1px);
        border-color: rgba(45,90,76,0.3);
        background: rgba(255,255,255,0.78);
        box-shadow: 0 12px 22px -18px var(--shadow);
      }
      .ghostBtn:active { transform: translateY(0) scale(0.985); }
      .theme-dark .ghostBtn { color: var(--ink); border-color: var(--border); }
      .theme-dark .ghostBtn:hover {
        border-color: rgba(116,198,167,0.42);
        background: rgba(17,24,38,0.88);
      }
      .authBtn {
        border: 1px solid var(--accent);
        background: var(--accent);
        color: #f8f7f2;
        border-radius: 10px;
        padding: 8px 14px;
        font-weight: 600;
        cursor: pointer;
      }
      .theme-dark .authBtn { background: var(--accent); color: #f7fbff; border-color: var(--accent); }
      .profileWrap { position: relative; display:flex; align-items:center; gap:8px; }
      .avatarBtn {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid var(--border);
        background: var(--input-bg);
        display: grid;
        place-items: center;
        cursor: pointer;
        color: var(--ink);
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease;
      }
      .avatarBtn:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.32); box-shadow: 0 12px 20px -18px var(--shadow); }
      .avatarBtn:active { transform: translateY(0) scale(0.985); }
      .theme-dark .avatarBtn { color: var(--ink); }
      .theme-dark .avatarBtn:hover { border-color: rgba(116,198,167,0.42); }
      .avatarIcon { width: 20px; height: 20px; }
      .profileMenu {
        position: absolute;
        right: 0;
        top: 46px;
        min-width: 200px;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 12px;
        box-shadow: 0 14px 30px -22px var(--shadow);
        z-index: 10;
      }
      .proPill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--accent-soft);
        border: 1px solid rgba(45,90,76,0.32);
        color: var(--ink);
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 600;
      }
      .profileEmail { font-size: 12px; color: var(--muted); margin-bottom: 10px; }
      .profileMenu .btn { width: 100%; }
      .menuWrap { position: relative; }
      .menuList {
        position: absolute;
        right: 0;
        top: 40px;
        min-width: 200px;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 8px;
        box-shadow: 0 14px 30px -22px var(--shadow);
        display: grid;
        gap: 6px;
        z-index: 12;
      }
      .menuList .btn, .menuList .ghostBtn { width: 100%; text-align: left; }
      .toggleRow { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 0; }
      .toggleRow input[type="checkbox"] { accent-color: var(--accent); width: 18px; height: 18px; }
      .teamRow { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
      .usageBar { height: 8px; border-radius: 999px; background: var(--border-soft); overflow:hidden; }
      .usageFill { height: 100%; background: var(--accent); }
      .printWatermark { display:none; }

      .homeHero {
        border: 1px solid var(--border);
        border-radius: var(--radius-shell);
        padding: clamp(22px, 4vw, 34px);
        background:
          radial-gradient(720px 320px at 100% 0%, rgba(45,90,76,0.12), transparent 62%),
          linear-gradient(135deg, rgba(255,255,255,0.96) 0%, rgba(240,245,242,0.96) 100%);
        display: grid;
        gap: 24px;
      }
      .theme-dark .homeHero {
        background:
          radial-gradient(720px 320px at 100% 0%, rgba(116,198,167,0.14), transparent 62%),
          linear-gradient(135deg, rgba(17,27,23,0.98) 0%, rgba(12,21,17,0.98) 100%);
      }
      .homeHeroContent { display: grid; gap: 12px; }
      .homeEyebrow { font-size: 12px; letter-spacing: 0.28em; text-transform: uppercase; color: var(--muted); }
      .homeTitle { font-size: clamp(2rem, 5vw, 3.8rem); margin: 0; line-height: 1.02; letter-spacing: 0; }
      .homeSubtitle { font-size: 1.05rem; color: var(--muted); margin: 0; max-width: 520px; }
      .homeActions { display:flex; flex-wrap:wrap; gap:10px; margin-top: 6px; }
      .btnPrimary { background: var(--accent); border-color: var(--accent); color: #fff; }
      .btnPrimary:hover {
        border-color: var(--accent);
        background: #244d40;
        box-shadow: 0 18px 28px -20px rgba(45,90,76,0.52);
      }
      .theme-dark .btnPrimary:hover {
        background: #3b7563;
        border-color: #3b7563;
        color: #ffffff;
      }
      .btnDanger { background: #d1584b; border-color: #d1584b; color: #fff; }
      .btnGhost { background: transparent; border-color: var(--border); }
      .homeStats { display:grid; gap:12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
      .homeStat {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: 16px;
      }
      .homeStatLabel { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.12em; }
      .homeStatValue { font-size: 20px; font-weight: 700; margin-top: 6px; }
      .contactTopicStack {
        display: grid;
        gap: 10px;
        align-content: center;
      }
      .contactTopicBox {
        min-height: 56px;
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 0 18px;
        background: var(--card);
        color: var(--ink);
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 18px;
        font-weight: 750;
        text-decoration: none;
      }
      .contactTopicBox:hover { border-color: rgba(45,90,76,0.35); color: var(--accent); }
      .homeTabs { display:flex; gap:10px; flex-wrap:wrap; margin-top: 18px; }
      .homeTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.92);
        color: var(--ink);
        padding: 8px 16px;
        border-radius: 10px;
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 800;
        cursor: pointer;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .theme-dark .homeTab { background: rgba(13,23,19,0.9); border-color: var(--border); color: var(--ink); }
      .homeTab:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.35); box-shadow: 0 10px 18px -18px var(--shadow); }
      .theme-dark .homeTab:hover { border-color: var(--accent); }
      .homeTabActive { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 12px 20px -18px var(--shadow); }
      .theme-dark .homeTabActive { color: #fff; }
      .accountInfoGrid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); margin-top: 4px; }
      .accountField { display:grid; gap:6px; }
      .accountValue { font-size: 18px; font-weight: 700; margin-top: 0; word-break: break-word; }
      .subTabs { display:flex; gap:8px; flex-wrap:wrap; }
      .subTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.88);
        color: var(--ink);
        padding: 6px 12px;
        border-radius: 10px;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition:
          transform var(--motion-quick) var(--ease-quick),
          box-shadow var(--motion-base) var(--ease-standard),
          border-color var(--motion-quick) ease,
          background-color var(--motion-quick) ease,
          color var(--motion-quick) ease;
      }
      .theme-dark .subTab { background: rgba(13,23,19,0.8); }
      .subTab:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.32); box-shadow: 0 10px 18px -18px var(--shadow); }
      .theme-dark .subTab:hover { border-color: rgba(116,198,167,0.4); }
      .subTabActive { background: var(--accent); border-color: var(--accent); color: #fff; }
      .homeGrid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-top: 22px; }
      .homeCard {
        background: var(--card);
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 24px;
        box-shadow: 0 12px 24px -24px var(--shadow);
        transition:
          transform var(--motion-base) var(--ease-quick),
          box-shadow var(--motion-soft) var(--ease-standard),
          border-color var(--motion-base) ease;
      }
      .homeCard:hover { transform: translateY(-2px); box-shadow: 0 18px 30px -26px var(--shadow); border-color: rgba(45,90,76,0.18); }
      .theme-dark .homeCard:hover { border-color: rgba(116,198,167,0.2); }
      .homeCardTitle { margin: 0 0 6px; font-size: 17px; }
      .homeCardText { margin: 0; color: var(--muted); font-size: 15px; }
      .productPreview {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: rgba(255,255,255,0.78);
        box-shadow: 0 24px 48px -38px var(--shadow);
        padding: 16px;
        display: grid;
        gap: 14px;
      }
      .theme-dark .productPreview { background: rgba(17,27,23,0.9); }
      .productPreviewTop,
      .productPreviewRow,
      .productPreviewMetric,
      .productPreviewFooter {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .productPreviewTitle { font-weight: 800; }
      .productPreviewMeta { color: var(--muted); font-size: 12px; }
      .productPreviewTabs { display: flex; gap: 6px; flex-wrap: wrap; }
      .productPreviewTab {
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 4px 8px;
        font-size: 11px;
        color: var(--muted);
        background: var(--surface);
      }
      .productPreviewTab.active { background: var(--accent); border-color: var(--accent); color: #fff; }
      .productPreviewPanel {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 14px;
        display: grid;
        gap: 12px;
      }
      .productPreviewMetric {
        border-bottom: 1px solid var(--border-soft);
        padding-bottom: 10px;
      }
      .productPreviewMetric:last-child { border-bottom: 0; padding-bottom: 0; }
      .productPreviewLabel {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: var(--muted);
      }
      .productPreviewValue {
        font-weight: 800;
        text-align: right;
      }
      .rentBandPreview {
        display: grid;
        gap: 8px;
      }
      .rentBandPreviewRow {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr) auto;
        align-items: center;
        gap: 10px;
        font-size: 12px;
        color: var(--muted);
      }
      .rentBandPreviewTrack {
        height: 8px;
        border-radius: 999px;
        background: var(--border-soft);
        overflow: hidden;
      }
      .rentBandPreviewFill {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--accent);
      }
      .revealBlock {
        opacity: 0;
        transform: translate3d(0, 18px, 0);
        transition:
          opacity var(--motion-reveal) cubic-bezier(0.2, 1, 0.3, 1),
          transform var(--motion-reveal) cubic-bezier(0.2, 1, 0.3, 1);
        transition-delay: var(--reveal-delay, 0ms);
      }
      .revealBlock[data-reveal="left"] { transform: translate3d(-18px, 14px, 0); }
      .revealBlock[data-reveal="right"] { transform: translate3d(18px, 14px, 0); }
      .revealBlock.isVisible { opacity: 1; transform: translate3d(0, 0, 0); }
      .marketingPage { display: grid; gap: 22px; }
      .marketingPageHome { gap: 64px; }
      .marketingHero,
      .marketingSection,
      .marketingCTA {
        position: relative;
        overflow: hidden;
        border-radius: var(--radius-shell);
        border: 1px solid var(--border-soft);
        box-shadow: 0 24px 50px -36px var(--shadow);
      }
      .marketingHero {
        padding: clamp(28px, 5vw, 44px);
        background:
          radial-gradient(560px 320px at 0% 0%, rgba(45,90,76,0.12) 0%, rgba(255,255,255,0) 72%),
          radial-gradient(620px 360px at 100% 0%, rgba(148, 163, 184, 0.16) 0%, rgba(255,255,255,0) 70%),
          linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(242,246,243,0.98) 100%);
      }
      .theme-dark .marketingHero {
        background:
          radial-gradient(560px 320px at 0% 0%, rgba(116,198,167,0.14) 0%, rgba(11,18,28,0) 72%),
          radial-gradient(620px 360px at 100% 0%, rgba(55,75,67,0.42) 0%, rgba(11,18,28,0) 70%),
          linear-gradient(135deg, rgba(17,27,23,0.96) 0%, rgba(8,16,13,0.98) 100%);
      }
      .marketingHeroCompact .marketingTitle { max-width: 12ch; }
      .marketingHeroGrid {
        display: grid;
        gap: clamp(14px, 2vw, 24px);
        align-items: start;
      }
      .marketingHeroCopy,
      .marketingSectionCopy { display: grid; gap: 12px; align-content: start; }
      .marketingHeroAside,
      .marketingPanelGrid,
      .marketingPlans,
      .marketingCardGrid,
      .marketingInfoGrid,
      .marketingChecklistGrid { display: grid; gap: 14px; }
      .marketingHeroAside { align-content: start; gap: 10px; }
      .marketingKicker,
      .marketingSectionEyebrow,
      .marketingCardEyebrow,
      .marketingMetricLabel,
      .marketingPlanBadge,
      .marketingPanelEyebrow,
      .marketingChecklistMark {
        font-size: 11px;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .marketingTitle,
      .marketingSectionTitle,
      .marketingCTATitle {
        font-family: "DM Serif Display", "Inter", serif;
        font-weight: 400;
        line-height: 0.98;
        margin: 0;
        color: var(--ink);
      }
      .marketingTitle {
        font-size: clamp(2.9rem, 6vw, 5.2rem);
        max-width: 11ch;
      }
      .marketingHeroHome .marketingTitle {
        font-size: 4.75rem;
        max-width: 12ch;
      }
      .marketingHeroHome .marketingHeroGrid {
        align-items: center;
        gap: clamp(22px, 4vw, 56px);
      }
      .marketingHeroHome .marketingHeroCopy {
        gap: 14px;
        max-width: 48rem;
      }
      .marketingHeroHome .marketingHeroAside { padding-top: 0; }
      .marketingHeroHome .marketingMicrocopy {
        max-width: 38rem;
        font-size: 1.08rem;
      }
      .marketingHeroHome .marketingHeroButton {
        min-height: 58px;
        padding: 17px 28px;
        font-size: 1.03rem;
      }
      .marketingHeroVisual {
        min-width: 0;
        width: 100%;
      }
      .marketingHeroPreview {
        width: min(100%, 440px);
        margin-inline: auto;
        padding: clamp(16px, 2.4vw, 22px);
      }
      .heroPreviewStatus {
        padding: 5px 9px;
        font-size: 10px;
        letter-spacing: 0.1em;
      }
      .heroRentLow { width: 62%; }
      .heroRentTarget { width: 78%; }
      .heroRentHigh { width: 92%; }
      .heroPreviewChart {
        min-height: 98px;
        padding: 14px;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background:
          linear-gradient(180deg, rgba(45,90,76,0.08), rgba(255,255,255,0.52));
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        align-items: end;
        gap: 8px;
      }
      .theme-dark .heroPreviewChart {
        background: linear-gradient(180deg, rgba(116,198,167,0.08), rgba(13,23,19,0.72));
      }
      .heroPreviewBar {
        display: block;
        min-height: 26px;
        border-radius: 999px 999px 4px 4px;
        background: linear-gradient(180deg, rgba(45,90,76,0.9), rgba(45,90,76,0.36));
      }
      .theme-dark .heroPreviewBar {
        background: linear-gradient(180deg, rgba(116,198,167,0.92), rgba(116,198,167,0.34));
      }
      .heroPreviewBar:nth-child(1) { height: 44%; }
      .heroPreviewBar:nth-child(2) { height: 68%; }
      .heroPreviewBar:nth-child(3) { height: 58%; }
      .heroPreviewBar:nth-child(4) { height: 82%; }
      .heroPreviewBar:nth-child(5) { height: 96%; }
      .heroPreviewFooterNote {
        color: var(--muted);
        font-size: 12px;
      }
      .heroPreviewDelta {
        color: var(--success);
        font-size: 1.1rem;
        font-weight: 800;
      }
      .marketingHeroCompact .marketingTitle {
        font-size: clamp(2.2rem, 4.2vw, 3.65rem);
        max-width: 14ch;
      }
      .marketingSectionTitle { font-size: clamp(2rem, 4vw, 3rem); max-width: 13ch; }
      .marketingCTATitle { font-size: clamp(1.9rem, 3.5vw, 2.8rem); max-width: 16ch; }
      .marketingLead,
      .marketingMicrocopy,
      .marketingSectionLead,
      .marketingPanelText,
      .marketingCTAText,
      .marketingPlanText,
      .marketingCardText {
        margin: 0;
        color: var(--muted);
      }
      .marketingLead { font-size: 1.04rem; max-width: 42rem; }
      .marketingMicrocopy,
      .marketingPlanText { font-size: 14px; }
      .marketingMicrocopy {
        max-width: 33rem;
        font-size: 13px;
        line-height: 1.55;
      }
      .marketingSectionLead,
      .marketingPanelText,
      .marketingCTAText { font-size: 15px; max-width: 38rem; }
      .marketingActionRow {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }
      .marketingActionRowCompact { justify-content: flex-start; }
      .marketingHeroButton,
      .marketingSecondaryButton,
      .marketingPlanButton {
        min-height: 48px;
        padding: 12px 18px;
        border-radius: 14px;
        font-weight: 700;
      }
      .marketingHeroButton {
        min-height: 58px;
        padding: 17px 28px;
        font-size: 1.03rem;
        box-shadow: 0 24px 42px -28px rgba(45,90,76,0.68);
      }
      .theme-dark .marketingHeroButton { box-shadow: 0 18px 38px -26px rgba(45,90,76,0.75); }
      .marketingSecondaryButton,
      .marketingGhostButton { background: rgba(255,255,255,0.7); }
      .theme-dark .marketingSecondaryButton,
      .theme-dark .marketingGhostButton { background: rgba(17,24,38,0.7); }
      .marketingMetricCard,
      .marketingCard,
      .marketingPlanCard,
      .marketingChecklistItem {
        border-radius: var(--radius-card);
        border: 1px solid var(--border-soft);
        background: rgba(255,255,255,0.78);
        box-shadow: 0 18px 34px -30px var(--shadow);
        transition:
          transform var(--motion-base) var(--ease-quick),
          box-shadow var(--motion-soft) var(--ease-standard),
          border-color var(--motion-base) ease,
          background-color var(--motion-base) ease;
      }
      .theme-dark .marketingMetricCard,
      .theme-dark .marketingCard,
      .theme-dark .marketingPlanCard,
      .theme-dark .marketingChecklistItem {
        background: rgba(17,24,38,0.9);
      }
      .marketingMetricCard {
        padding: 18px;
        display: grid;
        gap: 8px;
      }
      .marketingMetricCard:hover,
      .marketingCard:hover,
      .marketingPlanCard:hover {
        transform: translateY(-2px);
        box-shadow: 0 24px 40px -34px var(--shadow);
      }
      .marketingMetricCardCompact {
        min-height: 0;
        padding: 14px 16px;
        gap: 4px;
        border-radius: 18px;
      }
      .marketingMetric-accent {
        background: linear-gradient(145deg, rgba(45,90,76,0.1) 0%, rgba(255,255,255,0.9) 100%);
      }
      .marketingMetric-soft {
        background: linear-gradient(145deg, rgba(99,115,129,0.1) 0%, rgba(255,255,255,0.88) 100%);
      }
      .theme-dark .marketingMetric-accent {
        background: linear-gradient(145deg, rgba(116,198,167,0.1) 0%, rgba(17,27,23,0.95) 100%);
      }
      .theme-dark .marketingMetric-soft {
        background: linear-gradient(145deg, rgba(99,115,129,0.16) 0%, rgba(17,27,23,0.95) 100%);
      }
      .marketingMetricValue,
      .marketingPanelValue,
      .marketingPlanPrice {
        font-size: clamp(1.45rem, 2vw, 2rem);
        font-weight: 700;
        color: var(--ink);
      }
      .marketingMetricDetail { font-size: 14px; color: var(--muted); }
      .marketingMetricCardCompact .marketingMetricValue {
        font-size: 1.02rem;
        line-height: 1.35;
        font-weight: 650;
      }
      .marketingMetricCardCompact .marketingMetricDetail {
        font-size: 12.5px;
      }
      .marketingPlanStandard {
        color: var(--muted);
        text-decoration: line-through;
        font-size: 14px;
        text-align: right;
      }
      .marketingAsideActions {
        display: grid;
        gap: 10px;
      }
      .marketingAsideActions .btn {
        width: 100%;
        justify-content: center;
      }
      .marketingSection {
        padding: clamp(24px, 4vw, 34px);
        background: rgba(255,255,255,0.62);
        backdrop-filter: blur(8px);
      }
      .theme-dark .marketingSection { background: rgba(13,23,19,0.72); }
      .marketingChecklistSection { padding-bottom: 22px; }
      .marketingSectionHeader { display: grid; gap: 10px; margin-bottom: 18px; }
      .marketingSectionHeaderInline {
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: end;
      }
      .marketingSectionGrid { display: grid; gap: 18px; }
      .marketingCardGrid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
      .marketingCardGridWide { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
      .marketingInfoGrid { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
      .marketingCard {
        padding: 18px;
        display: grid;
        gap: 8px;
        min-height: 170px;
      }
      .marketingCardCompact {
        min-height: 0;
        padding: 15px 16px;
        gap: 6px;
        border-radius: 18px;
      }
      .marketingCard-accent {
        background: linear-gradient(145deg, rgba(45,90,76,0.1) 0%, rgba(255,255,255,0.9) 100%);
      }
      .marketingCard-soft {
        background: linear-gradient(145deg, rgba(99,115,129,0.1) 0%, rgba(255,255,255,0.9) 100%);
      }
      .theme-dark .marketingCard-accent {
        background: linear-gradient(145deg, rgba(116,198,167,0.1) 0%, rgba(17,27,23,0.95) 100%);
      }
      .theme-dark .marketingCard-soft {
        background: linear-gradient(145deg, rgba(58,110,167,0.22) 0%, rgba(17,24,38,0.95) 100%);
      }
      .marketingCardTitle,
      .marketingPlanTitle {
        margin: 0;
        font-size: 1.15rem;
        color: var(--ink);
      }
      .marketingCardCompact .marketingCardTitle {
        font-size: 1rem;
        line-height: 1.35;
      }
      .marketingCardCompact .marketingCardText {
        font-size: 13px;
      }
      .marketingChecklistGrid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
      .marketingChecklistItem {
        display: grid;
        gap: 10px;
        padding: 16px;
        position: relative;
        overflow: hidden;
      }
      .marketingChecklistItem::after {
        content: "";
        position: absolute;
        left: 16px;
        right: 16px;
        bottom: 0;
        height: 3px;
        border-radius: 999px;
        background: linear-gradient(90deg, rgba(45,90,76,0.78), rgba(116,198,167,0.22));
        transform: scaleX(0);
        transform-origin: left;
        animation: checklistPulse 3.4s var(--ease-standard) infinite;
      }
      .marketingChecklistItem:nth-child(2)::after { animation-delay: 0.25s; }
      .marketingChecklistItem:nth-child(3)::after { animation-delay: 0.5s; }
      .marketingChecklistItem:nth-child(4)::after { animation-delay: 0.75s; }
      .marketingChecklistMark {
        display: inline-flex;
        width: max-content;
        padding: 3px 8px;
        border: 1px solid var(--border-soft);
        border-radius: 999px;
        background: rgba(95,102,110,0.08);
        cursor: default;
        pointer-events: none;
      }
      .marketingChecklistItem.isDone .marketingChecklistMark {
        color: var(--accent);
        border-color: rgba(44,108,97,0.28);
        background: rgba(44,108,97,0.1);
      }
      .marketingChecklistItem.isDone {
        border-color: rgba(45,90,76,0.3);
        background: rgba(45,90,76,0.08);
      }
      .theme-dark .marketingChecklistItem.isDone {
        border-color: rgba(116,198,167,0.32);
        background: rgba(116,198,167,0.08);
      }
      .marketingComparisonSection {
        padding: clamp(20px, 3vw, 28px);
      }
      .marketingComparisonSection .marketingSectionTitle {
        font-size: clamp(1.7rem, 3vw, 2.35rem);
        max-width: 16ch;
      }
      .marketingComparisonHeader {
        margin-bottom: 12px;
      }
      .marketingComparisonTableWrap {
        overflow-x: auto;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: rgba(255,255,255,0.78);
      }
      .theme-dark .marketingComparisonTableWrap {
        background: rgba(17,24,38,0.86);
      }
      .marketingComparisonTable {
        width: 100%;
        min-width: 620px;
        border-collapse: collapse;
      }
      .marketingComparisonTable th,
      .marketingComparisonTable td {
        padding: 9px 12px;
        border-bottom: 1px solid var(--border-soft);
        text-align: left;
        vertical-align: middle;
      }
      .marketingComparisonTable tr:last-child th,
      .marketingComparisonTable tr:last-child td {
        border-bottom: 0;
      }
      .marketingComparisonTable thead th {
        background: rgba(45,90,76,0.07);
        color: var(--muted);
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .theme-dark .marketingComparisonTable thead th {
        background: rgba(116,198,167,0.08);
      }
      .marketingComparisonTable tbody th {
        width: 34%;
        color: var(--ink);
        font-weight: 700;
      }
      .comparisonCell {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--muted);
        white-space: nowrap;
      }
      .comparisonRentMax {
        background: rgba(45,90,76,0.045);
      }
      .theme-dark .comparisonRentMax {
        background: rgba(116,198,167,0.06);
      }
      .comparisonMark {
        display: inline-grid;
        width: 20px;
        height: 20px;
        flex: 0 0 20px;
        place-items: center;
        border: 1px solid transparent;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 800;
        line-height: 1;
      }
      .comparisonMark.isCheck {
        color: var(--success);
        background: rgba(24,127,90,0.12);
        border-color: rgba(24,127,90,0.28);
      }
      .comparisonMark.isX {
        color: var(--danger);
        background: rgba(181,71,60,0.1);
        border-color: rgba(181,71,60,0.24);
      }
      .marketingSeoSection,
      .marketingFaqSection {
        padding: clamp(22px, 3.5vw, 30px);
      }
      .marketingSeoGrid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 12px;
      }
      .marketingSeoCard,
      .marketingFaqItem {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: rgba(255,255,255,0.72);
        padding: 15px 16px;
      }
      .theme-dark .marketingSeoCard,
      .theme-dark .marketingFaqItem {
        background: rgba(17,24,38,0.86);
      }
      .marketingSeoTitle,
      .marketingFaqItem h3 {
        margin: 0;
        color: var(--ink);
        font-size: 1rem;
        line-height: 1.35;
      }
      .marketingSeoText,
      .marketingFaqItem p {
        margin: 8px 0 0;
        color: var(--muted);
        font-size: 13px;
      }
      .marketingInternalLinks {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 14px;
      }
      .marketingTextLink {
        display: inline-flex;
        align-items: center;
        min-height: 36px;
        border: 1px solid var(--border-soft);
        border-radius: 999px;
        padding: 7px 12px;
        color: var(--accent);
        background: rgba(45,90,76,0.06);
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
      }
      .marketingTextLink:hover {
        border-color: rgba(45,90,76,0.36);
        background: rgba(45,90,76,0.1);
      }
      .marketingFaqList {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      }
      .marketingChecklist {
        display: grid;
        gap: 10px;
        margin-top: 4px;
      }
      .marketingChecklistRow {
        display: grid;
        grid-template-columns: 34px minmax(0, 1fr);
        gap: 12px;
        align-items: start;
      }
      .marketingChecklistRow p {
        margin: 2px 0 0;
        color: var(--ink);
      }
      .marketingChecklistNumber {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid rgba(45,90,76,0.24);
        background: rgba(45,90,76,0.08);
        color: var(--ink);
        display: grid;
        place-items: center;
        font-size: 13px;
        font-weight: 700;
      }
      .theme-dark .marketingChecklistNumber {
        border-color: rgba(116,198,167,0.28);
        background: rgba(116,198,167,0.1);
      }
      .marketingPanel {
        height: 100%;
        padding: 22px;
        border-radius: var(--radius-card);
        border: 1px solid var(--border-soft);
        background:
          radial-gradient(420px 180px at 0% 0%, rgba(45,90,76,0.12) 0%, rgba(255,255,255,0) 72%),
          rgba(255,255,255,0.8);
        display: grid;
        gap: 14px;
      }
      .theme-dark .marketingPanel {
        background:
          radial-gradient(420px 180px at 0% 0%, rgba(116,198,167,0.12) 0%, rgba(11,18,28,0) 72%),
          rgba(17,27,23,0.92);
      }
      .marketingPanelGrid { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
      .marketingCTA {
        padding: clamp(24px, 4vw, 34px);
        background:
          radial-gradient(480px 220px at 0% 0%, rgba(45,90,76,0.12) 0%, rgba(255,255,255,0) 72%),
          linear-gradient(135deg, rgba(232,238,245,0.95) 0%, rgba(255,255,255,0.98) 100%);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
      }
      .theme-dark .marketingCTA {
        background:
          radial-gradient(480px 220px at 0% 0%, rgba(116,198,167,0.14) 0%, rgba(11,18,28,0) 72%),
          linear-gradient(135deg, rgba(19,28,41,0.96) 0%, rgba(11,18,28,0.98) 100%);
      }
      .marketingPlans { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
      .marketingPlanCard {
        padding: 20px;
        display: grid;
        gap: 12px;
        min-height: 100%;
      }
      .marketingPlanCard-accent {
        border-color: rgba(45,90,76,0.32);
        box-shadow: 0 26px 46px -36px rgba(45,90,76,0.5);
      }
      .theme-dark .marketingPlanCard-accent {
        border-color: rgba(116,198,167,0.32);
        box-shadow: 0 26px 46px -36px rgba(116,198,167,0.25);
      }
      .marketingPlanCard-soft {
        border-color: rgba(99,115,129,0.28);
      }
      .marketingPlanTop {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .marketingPlanBadge {
        display: inline-flex;
        align-items: center;
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid var(--border-soft);
        background: rgba(255,255,255,0.65);
      }
      .theme-dark .marketingPlanBadge { background: rgba(17,24,38,0.9); }
      .marketingPlanTop > div:last-child { text-align: right; }
      .marketingPlanNote { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.14em; }
      .marketingFeatureList {
        margin: 0;
        padding-left: 18px;
        color: var(--muted);
        display: grid;
        gap: 10px;
      }
      .marketingPlanSpacer { min-height: 48px; }
      .marketingHeroPricing {
        padding: clamp(22px, 3.5vw, 34px);
      }
      .marketingHeroPricing .marketingHeroGrid {
        max-width: 1440px;
        margin: 0 auto;
        gap: clamp(14px, 2vw, 24px);
      }
      .marketingHeroPricing .marketingHeroCopy {
        max-width: 39rem;
        justify-self: center;
        gap: 10px;
      }
      .marketingHeroPricing .marketingTitle {
        font-size: clamp(2rem, 3.7vw, 3rem);
        max-width: 12ch;
      }
      .marketingHeroPricing .marketingLead {
        max-width: 34rem;
        font-size: 0.99rem;
      }
      .marketingHeroPricing .marketingHeroAside {
        max-width: 32rem;
        width: 100%;
        justify-self: end;
      }
      .heroMega {
        border: 1px solid var(--border);
        border-radius: 26px;
        padding: 36px;
        background:
          radial-gradient(520px 320px at 10% 0%, rgba(45,90,76,0.12) 0%, rgba(255,255,255,0) 70%),
          linear-gradient(135deg, rgba(191,211,236,0.64) 0%, rgba(255,255,255,0.98) 60%);
        display: grid;
        gap: 22px;
      }
      .theme-dark .heroMega {
        background:
          radial-gradient(520px 320px at 10% 0%, rgba(116,198,167,0.14) 0%, rgba(12,16,24,0) 70%),
          linear-gradient(135deg, rgba(58,92,140,0.4) 0%, rgba(10,15,22,0.98) 60%);
      }
      .heroMegaTitle { font-size: clamp(2.6rem, 4.8vw, 4rem); margin: 0; }
      .heroMegaSub { font-size: 1.1rem; color: var(--muted); margin: 0; max-width: 680px; }
      .heroGrid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
      .featureStack { display:grid; gap: 14px; }
      .bigTypeSection {
        margin-top: 26px;
        padding: 30px;
        border-radius: 24px;
        border: 1px solid var(--border);
        background: var(--card);
      }
      .bigType { font-size: clamp(2.1rem, 4vw, 3.2rem); margin: 0 0 10px; }
      .bigTypeSub { color: var(--muted); margin: 0; max-width: 720px; }
      .featureColumns { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); margin-top: 18px; }
      .featureColumns h4 { margin: 0 0 6px; }
      .contactGrid {
        display:grid;
        gap:18px;
        grid-template-columns: minmax(360px, 2fr) repeat(3, minmax(240px, 1fr));
        align-items: stretch;
        margin-top: 22px;
      }
      .contactForm { display:grid; gap:12px; align-content: start; }
      .contactInfoCard { display:grid; gap: 8px; align-content: start; }
      .contactWide { grid-column: span 2; }
      @media (max-width: 1180px) {
        .contactGrid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        .contactForm { grid-column: 1 / -1; }
        .contactWide { grid-column: span 1; }
      }
      @media (max-width: 760px) {
        .contactGrid { grid-template-columns: 1fr; }
        .contactForm { grid-column: auto; }
      }
      .contactField { display:grid; gap:6px; }
      .contactEmailNote { font-size: 15px; line-height: 1.55; }
      .preferencesList { display:grid; gap:10px; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); }
      .preferenceBox {
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 10px 12px;
        background: var(--card);
      }
      .preferenceBox .label { margin-bottom: 4px; }
      .preferenceBox .selectSm { width: 100%; }
      .premiumBanner {
        border-radius: 18px;
        border: 1px solid rgba(116,198,167,0.45);
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background:
          radial-gradient(320px 160px at 0% 0%, rgba(116,198,167,0.2) 0%, rgba(12,16,24,0) 70%),
          linear-gradient(120deg, rgba(18,26,40,0.8) 0%, rgba(10,14,20,0.98) 60%);
        color: #f7fbff;
        box-shadow: 0 20px 50px -30px rgba(0,0,0,0.7);
      }
      .premiumBanner strong { font-weight: 700; }
      .premiumBannerActions { display:flex; gap:10px; }
      .premiumBanner .ghostBtn {
        background: rgba(247,251,255,0.08);
        color: #f7fbff;
        border-color: rgba(247,251,255,0.75);
        font-weight: 600;
      }
      .premiumBanner .ghostBtn:hover {
        background: rgba(247,251,255,0.18);
        border-color: rgba(247,251,255,0.95);
      }
      .lockTag { font-size: 12px; text-transform: uppercase; letter-spacing: 0.14em; color: rgba(247,251,255,0.7); }
      .lockedValue { opacity: 0.45; filter: blur(2px); }
      .limitNote { font-size: 12px; color: var(--muted); margin-top: 6px; }
      .sectionTitle { margin: 0 0 6px; font-size: 20px; }
      .sectionSub { margin: 0 0 18px; color: var(--muted); }
      .sectionEyebrow {
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: var(--muted);
      }
      .sectionRule { border-top: 1px solid var(--border); margin: 16px 0; }
      .snapshotHeader { display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap; }
      .snapshotTitle { margin: 4px 0 0; font-size: 24px; font-weight: 700; }
      .snapshotActions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:flex-end; }
      .snapshotActionsCompact { justify-content: space-between; gap: 8px; }
      .toolbarGroup { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .btnCompact { padding: 6px 10px; font-size: 12px; }
      .inputCompact, .selectCompact { height: 34px; }
      .snapshotLabel { font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted); }
      .metricGrid { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }
      .metricGridCompact { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 12px; }
      .metricCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 16px;
        background: var(--surface);
        transition: transform var(--motion-quick) var(--ease-quick), box-shadow var(--motion-base) var(--ease-standard), border-color var(--motion-quick) ease;
      }
      .metricCard:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.22); box-shadow: 0 16px 26px -24px var(--shadow); }
      .metricValue { font-size: clamp(1.08rem, 1.8vw, 1.45rem); font-weight: 800; letter-spacing: 0; }
      .metricHint { font-size: 12px; color: var(--muted); margin-top: 4px; }
      .cashFlowBridge {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
        margin-top: 12px;
        padding: 14px;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
      }
      .cashFlowStep {
        display: grid;
        gap: 4px;
        min-width: 0;
      }
      .cashFlowStep .label { min-height: 34px; }
      .cashFlowAmount { font-weight: 800; font-variant-numeric: tabular-nums; color: var(--ink); }
      .cashFlowStepFinal {
        padding-left: 10px;
        border-left: 1px solid var(--border);
      }
      .analysisCards { display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 16px; }
      .analysisCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 16px;
        background: var(--surface);
        transition: transform var(--motion-quick) var(--ease-quick), box-shadow var(--motion-base) var(--ease-standard), border-color var(--motion-quick) ease;
      }
      .analysisCard:hover { transform: translateY(-1px); border-color: rgba(45,90,76,0.22); box-shadow: 0 16px 26px -24px var(--shadow); }
      .analysisValue { font-size: clamp(1.08rem, 1.8vw, 1.42rem); font-weight: 800; }
      .analysisHint { font-size: 12px; color: var(--muted); margin-top: 4px; }
      .analysisSplit { display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-top: 16px; }
      .analysisPanel { border: 1px solid var(--border-soft); border-radius: var(--radius-card); padding: 16px; background: var(--surface); }
      .analysisPanelHeader { display:flex; align-items:center; justify-content:space-between; gap: 10px; margin-bottom: 8px; }
      .analysisList { display:grid; gap: 6px; }
      .analysisRow { display:flex; align-items:center; justify-content:space-between; gap: 12px; font-size: 13px; }
      .mixBar { display:flex; height: 10px; border-radius: 999px; overflow:hidden; background: var(--border-soft); }
      .mixSegment { height: 100%; }
      .mixLegend { display:grid; gap: 6px; margin-top: 10px; }
      .mixLegendItem { display:flex; align-items:center; justify-content:space-between; gap: 10px; font-size: 12px; }
      .mixDot { width: 8px; height: 8px; border-radius: 999px; display:inline-block; }
      .gaugeTrack { height: 10px; border-radius: 999px; background: var(--border-soft); overflow:hidden; }
      .gaugeFill { height: 100%; background: var(--accent); }
      .flagList { display:flex; flex-wrap:wrap; gap: 6px; margin-top: 8px; }
      .flagChip { border: 1px solid var(--border); border-radius: 999px; padding: 4px 8px; font-size: 11px; background: rgba(219,165,91,0.15); }
      .breakdownGrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 18px; }
      .breakdownGrid .hr { grid-column: 1 / -1; }
      .breakdownGrid .row { padding: 6px 0; }
      .breakdownWide { grid-column: 1 / -1; }
      .underwritingSplit { display: grid; grid-template-columns: minmax(0, 2fr) minmax(300px, 0.9fr); gap: 32px; align-items: start; min-width: 0; }
      .underwritingWorkspace {
        display: grid;
        grid-template-columns: minmax(0, 1.08fr) minmax(360px, 0.92fr);
        gap: 18px;
        align-items: start;
        min-width: 0;
      }
      @media (min-width: 1380px) {
        .underwritingSplit { grid-template-columns: minmax(0, 2.35fr) minmax(340px, 0.85fr); }
        .underwritingWorkspace { grid-template-columns: minmax(0, 1.2fr) minmax(390px, 0.8fr); }
      }
      .underwritingInputs {
        display: grid;
        gap: 18px;
      }
      .underwritingPanel,
      .underwritingResultsPanel {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 18px;
      }
      .underwritingResultsPanel {
        position: sticky;
        top: 92px;
        display: grid;
        gap: 16px;
      }
      .liveMetricHero {
        border: 1px solid rgba(45,90,76,0.22);
        border-radius: var(--radius-card);
        padding: 16px;
        background: linear-gradient(145deg, rgba(45,90,76,0.1), rgba(255,255,255,0.66));
      }
      .theme-dark .liveMetricHero { background: linear-gradient(145deg, rgba(116,198,167,0.08), rgba(17,27,23,0.66)); }
      .liveMetricValue {
        margin-top: 4px;
        font-size: clamp(1.8rem, 3vw, 2.5rem);
        font-weight: 800;
        line-height: 1;
      }
      .liveMetricMeta {
        color: var(--muted);
        font-size: 13px;
        margin-top: 8px;
      }
      .rentBandGrid {
        display: grid;
        gap: 10px;
      }
      .rentBandRow {
        display: grid;
        grid-template-columns: 76px minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        font-size: 13px;
      }
      .rentBandTrack {
        height: 8px;
        border-radius: 999px;
        background: var(--border-soft);
        overflow: hidden;
      }
      .rentBandFill {
        height: 100%;
        border-radius: inherit;
        background: var(--accent);
      }
      .underwritingResultGrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .underwritingMain { display: grid; gap: 0; min-width: 0; }
      .underwritingSection { display: grid; gap: 0; min-width: 0; }
      .underwritingSectionHeader {
        margin: 32px 0 16px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      .underwritingSection:first-child .underwritingSectionHeader { margin-top: 0; }
      .inputSections { display: grid; gap: 24px; }
      .inputSection { display: grid; gap: 16px; min-width: 0; }
      .inputSectionTitle {
        color: var(--muted);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .inputGrid { display:grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
      .inputGridTwo { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .inputGridThree { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .inputField,
      .fieldStack { display: grid; gap: 8px; min-width: 0; }
      .inputField .inputSm,
      .fieldStack .inputSm,
      .fieldStack .selectSm { width: 100%; }
      .fieldHelp { color: var(--muted); font-size: 12px; margin-top: -6px; }
      .financeGrid { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; }
      .segmentedControl {
        display: inline-flex;
        gap: 4px;
        margin-top: 14px;
        padding: 4px;
        border: 1px solid var(--border);
        border-radius: 12px;
        background: var(--surface);
      }
      .segmentBtn {
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--muted);
        cursor: pointer;
        font-weight: 750;
        padding: 9px 12px;
      }
      .segmentBtn.active {
        background: var(--accent);
        color: #fff;
        box-shadow: 0 10px 18px -16px rgba(45,90,76,0.72);
      }
      .segmentBtn:disabled { cursor: not-allowed; opacity: 0.65; }
      .financeSummaryGrid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        margin-top: 16px;
      }
      .financeSummaryItem {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 12px;
        display: grid;
        gap: 4px;
        min-width: 0;
      }
      .financeSummaryItem strong {
        font-size: 16px;
        overflow-wrap: anywhere;
      }
      .draftInsightPanel {
        position: sticky;
        top: 24px;
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--card);
        padding: 18px;
        box-shadow: 0 16px 28px -24px var(--shadow);
        display: grid;
        gap: 16px;
      }
      .draftMetricList { display: grid; gap: 10px; }
      .livePreviewGrid { display: grid; gap: 10px; }
      .draftMetricRow { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
      .draftMetricRow strong { font-size: 18px; }
      .draftBarMeta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        color: var(--muted);
        font-size: 12px;
      }
      .draftBar { height: 10px; border-radius: 999px; overflow: hidden; display: flex; background: var(--border-soft); }
      .draftBarSegment { height: 100%; min-width: 2px; }
      .analysisRowLeader {
        display: grid;
        grid-template-columns: auto minmax(16px, 1fr) auto;
        align-items: baseline;
        gap: 8px;
      }
      .analysisLeader {
        border-bottom: 1px dotted var(--border);
        transform: translateY(-3px);
      }
      .mutedValue { color: var(--muted); }
      @media (max-width: 900px) {
        .inputGridTwo,
        .inputGridThree,
        .financeGrid,
        .financeSummaryGrid,
        .underwritingSplit,
        .cashFlowBridge { grid-template-columns: 1fr; }
        .cashFlowStep .label { min-height: 0; }
        .cashFlowStepFinal { padding-left: 0; padding-top: 10px; border-left: 0; border-top: 1px solid var(--border); }
        .draftInsightPanel { position: static; }
      }
      @media (max-width: 620px) {
        .addressFieldHeader,
        .analysisActionBar,
        .reportActions,
        .snapshotActionsCompact,
        .toolbarGroup {
          align-items: stretch;
          flex-direction: column;
        }
        .analysisActionBar .btn,
        .autoRow .btn,
        .reportActions .btn,
        .toolbarGroup .btn,
        .toolbarGroup .inputSm,
        .reportSelect {
          width: 100%;
          justify-content: center;
        }
      }
      .breakdownSections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
      .breakdownSection {
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 12px;
        background: var(--card);
      }
      .breakdownSectionWide { grid-column: 1 / -1; }
      .breakdownSectionTitle { margin: 0 0 8px; font-size: 15px; font-weight: 700; }
      .simpleReportList { display: grid; gap: 8px; margin-top: 12px; }
      .simpleReportItem {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto auto;
        gap: 12px;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 10px 12px;
        background: var(--card);
      }
      .simpleReportMain { min-width: 0; }
      .simpleReportTitle { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .simpleReportMeta { color: var(--muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .simpleCompareBox { border: 1px solid var(--border); border-radius: 14px; padding: 12px; background: rgba(44,108,97,0.08); }
      .fieldStack { display: grid; gap: 8px; min-width: 0; }
      .pillRow { display:flex; flex-wrap:wrap; gap:8px; }
      .pillTag {
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
        background: var(--card);
      }
      .chartGrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }
      .chartCard {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        background: var(--surface);
        padding: 16px;
        min-height: 270px;
      }
      .chartTitle {
        font-size: 13px;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: var(--muted);
        font-weight: 800;
        margin-bottom: 10px;
      }
      .chartEmpty {
        border: 1px dashed var(--border);
        border-radius: var(--radius-card);
        padding: 18px;
        color: var(--muted);
        background: var(--surface);
        text-align: center;
      }
      .previewGrid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      }
      .reportMeta { display: grid; gap: 6px; margin-top: 12px; font-size: 13px; }
      .reportRow { display:flex; justify-content:space-between; gap: 10px; }
      .reportActions { display:flex; flex-wrap:wrap; gap:8px; margin-top: 12px; }
      .reportSelect {
        width: clamp(220px, 22vw, 340px);
        flex: 1 1 220px;
      }
      .analysisActionBar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        margin-top: 16px;
      }
      @media (max-width: 620px) {
        .analysisActionBar { align-items: stretch; }
      }
      .premiumCard { display: grid; gap: 12px; }
      .premiumPrice { font-size: 28px; font-weight: 700; }
      .premiumNote { color: var(--muted); font-size: 13px; }
      .featureList { margin: 0; padding-left: 18px; color: var(--muted); display: grid; gap: 8px; }
      .featureList strong { color: var(--ink); }
      .premiumHero {
        border-radius: 28px;
        padding: 32px;
        border: 1px solid var(--border);
        background:
          radial-gradient(420px 240px at 10% 0%, rgba(116,198,167,0.22) 0%, rgba(12,16,24,0) 70%),
          radial-gradient(520px 280px at 100% 0%, rgba(98,255,204,0.4) 0%, rgba(12,16,24,0) 70%),
          linear-gradient(135deg, rgba(60,88,140,0.35) 0%, rgba(18,24,36,0.9) 55%, rgba(8,12,18,1) 100%);
        color: #f7fbff;
        box-shadow: 0 24px 80px -50px rgba(0,0,0,0.7);
      }
      .premiumHero h2 { margin: 0; font-size: clamp(2.4rem, 4.4vw, 3.6rem); }
      .premiumHero p { color: rgba(247,251,255,0.72); }
      .premiumGlow {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(116,198,167,0.18);
        border: 1px solid rgba(116,198,167,0.45);
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 11px;
        font-weight: 600;
      }
      .premiumCTA {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 16px;
      }
      .premiumHero .ghostBtn {
        border-color: rgba(247,251,255,0.5);
        color: #f7fbff;
        background: rgba(247,251,255,0.12);
      }
      .premiumHero .ghostBtn:hover {
        background: rgba(247,251,255,0.2);
      }
      .premiumCTA .btnPrimary {
        background: linear-gradient(120deg, #5fe3ff 0%, #78ffb0 100%);
        border-color: transparent;
        color: #0a0f15;
        font-weight: 700;
        box-shadow: 0 18px 40px -24px rgba(72,255,197,0.9);
      }
      .premiumBadge {
        border-radius: 16px;
        padding: 14px;
        border: 1px solid rgba(116,198,167,0.4);
        background: rgba(10,16,24,0.85);
      }
      .premiumStats { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); margin-top: 20px; }
      .premiumStatValue { font-size: 20px; font-weight: 700; color: #f7fbff; }
      .premiumStatLabel { font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(247,251,255,0.6); }
      .pricingGrid { display: grid; gap: 16px; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 26px; }
      .pricingCard { display: flex; flex-direction: column; gap: 12px; height: 100%; }
      .planHeader { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .planBadge {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        border-radius: 10px;
        border: 1px solid var(--border);
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--muted);
        background: var(--card);
      }
      .planPrice { font-size: 28px; font-weight: 700; }
      .planPriceNote { font-size: 12px; color: var(--muted); letter-spacing: 0.12em; text-transform: uppercase; }
      @media (max-width: 1100px) {
        .pricingGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 620px) {
        .pricingGrid { grid-template-columns: 1fr; }
      }

      .authOverlay {
        position: fixed;
        inset: 0;
        background: rgba(7, 10, 14, 0.6);
        backdrop-filter: blur(6px);
        display: grid;
        place-items: center;
        z-index: 30;
        padding: 24px;
      }
      .authModal {
        width: min(520px, 100%);
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 22px;
        padding: 28px;
        box-shadow: 0 30px 60px -40px var(--shadow);
      }
      .authModal.authModalAuth {
        width: min(430px, 94vw);
        min-height: min(760px, calc(100vh - 48px));
        max-height: calc(100vh - 48px);
        overflow-y: auto;
        padding: 28px 32px;
        display: flex;
        flex-direction: column;
        position: relative;
      }
      @media (max-width: 900px) {
        .authModal.authModalAuth {
          width: min(94vw, 430px);
        }
      }
      @media (max-width: 520px) {
        .authOverlay { padding: 12px; }
        .authModal.authModalAuth {
          min-height: calc(100vh - 24px);
          padding: 24px 22px;
        }
      }
      .authModalHeader { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom: 16px; }
      .authModalTitle { margin: 0; font-size: 20px; }
      .authModalSubtitle { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
      .authModalAuth .authModalHeader {
        display: grid;
        justify-items: center;
        text-align: center;
        gap: 12px;
        margin: 0 0 26px;
      }
      .authCloseButton {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 36px;
        height: 36px;
        border-radius: 12px;
        padding: 0;
        font-size: 20px;
        line-height: 1;
      }
      .authBrandMark {
        width: 52px;
        height: 52px;
        border-radius: 15px;
        display: grid;
        place-items: center;
        background: var(--accent);
        color: #ffffff;
        font-weight: 800;
        letter-spacing: -0.04em;
        box-shadow: 0 14px 28px -20px var(--shadow);
      }
      .authModalAuth .authModalTitle { font-size: 24px; letter-spacing: -0.02em; }
      .authModalAuth .authModalSubtitle { max-width: 320px; line-height: 1.45; }
      .authFormStack {
        display: grid;
        gap: 12px;
      }
      .authSocialButton,
      .authPrimaryButton,
      .authSecondaryButton {
        width: 100%;
        min-height: 44px;
        justify-content: center;
        position: relative;
      }
      .authSocialButton svg {
        position: absolute;
        left: 18px;
        width: 18px;
        height: 18px;
      }
      .googleIdentityButton {
        width: 100%;
        min-height: 44px;
        display: flex;
        justify-content: center;
        overflow: hidden;
      }
      .authDivider {
        position: relative;
        display: grid;
        place-items: center;
        color: transparent;
        font-size: 0;
        margin: 18px 0;
      }
      .authDivider::before {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        height: 1px;
        background: var(--border);
      }
      .authDivider::after {
        content: attr(data-label);
        position: relative;
        padding: 0 12px;
        background: var(--card);
        color: var(--muted);
        font-size: 13px;
      }
      .authModalAuth .cloudInput {
        width: 100%;
        height: 44px;
        font-size: 14px;
      }
      .authActions {
        display: grid;
        gap: 10px;
        margin-top: 14px;
      }
      .authFooter {
        margin-top: auto;
        padding-top: 34px;
        display: grid;
        gap: 16px;
        text-align: center;
      }
      .authSwitchText {
        color: var(--muted);
        font-size: 14px;
      }
      .authSwitchButton {
        color: var(--accent);
        font-weight: 700;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
      }
      .supportCode { color: var(--muted); font-size: 12px; }

      .sidePanelOverlay {
        position: fixed;
        inset: 0;
        background: rgba(7, 10, 14, 0.45);
        backdrop-filter: blur(4px);
        z-index: 28;
      }
      .sidePanel {
        position: fixed;
        top: 0;
        right: 0;
        width: min(520px, 96vw);
        height: 100vh;
        overflow: auto;
        background: var(--card);
        border-left: 1px solid var(--border);
        box-shadow: -28px 0 52px -40px var(--shadow);
        z-index: 29;
        display: grid;
        grid-template-rows: auto 1fr auto;
      }
      .sidePanelHeader {
        padding: 18px 20px;
        border-bottom: 1px solid var(--border-soft);
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .sidePanelBody { padding: 18px 20px; display: grid; gap: 14px; align-content: start; }
      .sidePanelFooter { padding: 16px 20px; border-top: 1px solid var(--border-soft); display: flex; gap: 10px; justify-content: flex-end; }
      .sidePanelTitle { margin: 0; font-size: 20px; }
      .sidePanelSub { margin: 6px 0 0; color: var(--muted); font-size: 13px; }

      .metricLabelWrap { display: inline-flex; align-items: center; gap: 8px; }
      .metricDocLink {
        border: 1px solid var(--border);
        border-radius: 999px;
        padding: 2px 8px;
        font-size: 11px;
        color: var(--muted);
        text-decoration: none;
      }

      .tourCard {
        position: fixed;
        bottom: 24px;
        left: 24px;
        width: min(390px, calc(100vw - 32px));
        z-index: 32;
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        background: var(--card);
        box-shadow: 0 26px 46px -32px var(--shadow);
        padding: 16px;
        display: grid;
        gap: 12px;
        animation: tourIn 260ms var(--ease-quick);
      }
      .tourMeta { font-size: 11px; letter-spacing: 0.12em; color: var(--muted); text-transform: uppercase; }
      .tourTop {
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap: 12px;
      }
      .tourTitle { font-weight: 750; font-size: 16px; }
      .tourBody { color: var(--muted); font-size: 13px; line-height: 1.55; }
      .tourProgress {
        height: 5px;
        border-radius: 999px;
        background: var(--border-soft);
        overflow: hidden;
      }
      .tourProgressFill {
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--accent), rgba(116,198,167,0.9));
        transition: width var(--motion-soft) var(--ease-standard);
      }
      .tourDots { display:flex; gap: 6px; }
      .tourDot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--border);
        transition: transform var(--motion-base) ease, background-color var(--motion-base) ease;
      }
      .tourDot.active {
        background: var(--accent);
        transform: scale(1.25);
      }
      .appLegalFooter {
        margin-top: 28px;
        padding: 18px 0 4px;
        border-top: 1px solid var(--border-soft);
        color: var(--muted);
        font-size: 12px;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .appLegalFooter strong { color: var(--ink); font-weight: 650; }
      .autofillReviewCard {
        margin-top: 14px;
        border: 1px solid rgba(45,90,76,0.26);
        border-radius: var(--radius-card);
        background: linear-gradient(145deg, rgba(45,90,76,0.08), rgba(255,255,255,0.84));
        padding: 16px;
        display: grid;
        gap: 12px;
      }
      .theme-dark .autofillReviewCard {
        background: linear-gradient(145deg, rgba(116,198,167,0.08), rgba(17,24,38,0.86));
        border-color: rgba(116,198,167,0.26);
      }
      .autofillReviewTop {
        display:flex;
        align-items:flex-start;
        justify-content:space-between;
        gap: 14px;
        flex-wrap: wrap;
      }
      .autofillReviewTitle { font-weight: 750; color: var(--ink); }
      .autofillReviewText { margin: 3px 0 0; color: var(--muted); font-size: 13px; line-height: 1.55; }
      .autofillReviewMetrics {
        display:grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
      }
      .autofillReviewMetric {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 12px;
        background: var(--surface);
      }
      .pricingPlansTop { padding-top: clamp(18px, 3vw, 28px); }
      @keyframes tourIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes checklistPulse {
        0%, 18% { transform: scaleX(0); opacity: 0.45; }
        42%, 72% { transform: scaleX(1); opacity: 0.9; }
        100% { transform: scaleX(1); opacity: 0; }
      }

      .npsBox {
        margin-top: 14px;
        border: 1px solid var(--border-soft);
        border-radius: 14px;
        background: rgba(45,90,76,0.08);
        padding: 12px;
        display: grid;
        gap: 10px;
      }
      .npsScale { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 6px; }
      .npsBtn {
        border: 1px solid var(--border);
        border-radius: 8px;
        background: transparent;
        padding: 6px 0;
        font-size: 12px;
        cursor: pointer;
      }
      .npsBtn.active { background: var(--accent); color: #fff; border-color: var(--accent); }

      .passwordMeter {
        margin-top: 8px;
        display: grid;
        gap: 6px;
      }
      .passwordTrack {
        height: 8px;
        border-radius: 999px;
        background: rgba(42, 58, 82, 0.25);
        overflow: hidden;
      }
      .passwordFill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #b5473c 0%, #dba55b 55%, #2D5A4C 100%);
      }
      .passwordHint { font-size: 12px; color: var(--muted); }

      .settingsGrid {
        display: grid;
        gap: 14px;
      }
      .settingsRow {
        display: grid;
        gap: 8px;
      }

      .appBusy .busyGuard {
        position: fixed;
        inset: 0;
        z-index: 40;
        background: rgba(7, 10, 14, 0.28);
        backdrop-filter: blur(2px);
        display: grid;
        place-items: center;
        color: #ffffff;
        font-weight: 600;
        letter-spacing: 0.04em;
      }
      .appBusy .busyGuard::after {
        content: "Processing...";
        background: rgba(10, 15, 22, 0.85);
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 999px;
        padding: 10px 14px;
      }

      @media (min-width: 980px) {
        .homeHero { grid-template-columns: 1.2fr 1fr; align-items: center; }
        .marketingHeroGrid { grid-template-columns: minmax(0, 1.08fr) minmax(320px, 0.92fr); align-items: start; }
        .marketingSectionGrid { grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr); align-items: start; }
        .marketingSectionGridReverse { grid-template-columns: minmax(0, 1.04fr) minmax(0, 0.96fr); }
        .marketingActionRowCompact { justify-content: flex-end; }
      }

      @media (min-width: 900px) {
        .marketingHeroHome .marketingHeroGrid {
          grid-template-columns: minmax(0, 0.95fr) minmax(300px, 0.78fr);
          align-items: center;
        }
        .marketingHeroHome .marketingHeroPreview {
          justify-self: end;
          margin-inline: 0;
        }
      }

      @media (max-width: 1100px) {
        .marketingHeroHome .marketingTitle { font-size: 4rem; }
      }

      @media (max-width: 920px) {
        .topBar { flex-direction: column; align-items:flex-start; }
        .topRight {
          width: 100%;
          margin-left: 0;
          flex-direction: column;
          align-items: stretch;
        }
        .navTabs {
          width: 100%;
          gap: 2px;
          padding: 4px;
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .navTabs::-webkit-scrollbar { display: none; }
        .navBtn {
          flex: 0 0 auto;
          padding: 6px 8px;
          font-size: 12px;
        }
        .topActions { width: 100%; justify-content: flex-end; }
        .topLinks { width: 100%; justify-content: space-between; }
        .marketingSectionHeaderInline {
          grid-template-columns: 1fr;
          align-items: start;
        }
      }
      @media (max-width: 899px) { .marketingHeroVisual { display: none; } }
      @media (max-width: 620px) {
        .marketingHero,
        .marketingSection,
        .marketingCTA { border-radius: 24px; }
        .marketingHeroHome .marketingTitle { font-size: 3rem; }
        .marketingHeroButton,
        .marketingSecondaryButton,
        .marketingGhostButton,
        .marketingPlanButton {
          width: 100%;
          justify-content: center;
        }
        .marketingActionRow { align-items: stretch; }
        .marketingPlanTop { flex-direction: column; }
      }
      .iframeWrap { border: 1px solid var(--border); border-radius: 16px; overflow:hidden; background: var(--card); }
      .theme-dark .iframeWrap { background: var(--card); }
      .iframe { width:100%; height: calc(100vh - 220px); border:0; }

      /* density */
      .dense .card { padding: 14px; }
      .dense .row { padding: 6px 0; }
      .dense .btn, .dense .inputSm, .dense .selectSm { padding: 6px 10px; height: 34px; }

      /* table */
      .tableWrap { overflow:auto; border:1px solid var(--border); border-radius:12px; background: var(--card); }
      .theme-dark .tableWrap { background: var(--card); border-color: var(--border); }
      table { border-collapse: collapse; width: 100%; min-width: 880px; }
      th, td { border-bottom: 1px solid var(--border); padding: 10px 12px; text-align: right; }
      .theme-dark th, .theme-dark td { border-bottom-color: var(--border); color: var(--ink); }
      th:first-child, td:first-child { text-align: left; }
      th.sort { cursor: pointer; user-select: none; }
      .muted { color: var(--muted); }

      /* focus */
      button:focus-visible,
      [role="button"]:focus-visible,
      .btn:focus-visible,
      .ghostBtn:focus-visible,
      .iconBtn:focus-visible,
      .inlineLink:focus-visible,
      .sideNavItem:focus-visible,
      .sideNavToggle:focus-visible,
      .recentItem:focus-visible,
      .searchChip:focus-visible,
      input:focus-visible,
      select:focus-visible,
      textarea:focus-visible,
      summary:focus-visible {
        outline: 3px solid var(--accent);
        outline-offset: 2px;
        box-shadow: 0 0 0 2px rgba(255,255,255,0.6);
      }
      .theme-dark button:focus-visible,
      .theme-dark [role="button"]:focus-visible,
      .theme-dark .btn:focus-visible,
      .theme-dark .ghostBtn:focus-visible,
      .theme-dark .iconBtn:focus-visible,
      .theme-dark .inlineLink:focus-visible,
      .theme-dark .sideNavItem:focus-visible,
      .theme-dark .sideNavToggle:focus-visible,
      .theme-dark .recentItem:focus-visible,
      .theme-dark .searchChip:focus-visible,
      .theme-dark input:focus-visible,
      .theme-dark select:focus-visible,
      .theme-dark textarea:focus-visible,
      .theme-dark summary:focus-visible {
        box-shadow: 0 0 0 2px rgba(10, 15, 22, 0.85);
      }

      .attachmentGrid { display:grid; gap:10px; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
      .attachmentCard { border:1px solid var(--border); border-radius:12px; padding:10px; background: var(--card); display:grid; gap:8px; }
      .attachmentThumb { width:100%; height:120px; object-fit:cover; border-radius:8px; border:1px solid var(--border-soft); background: var(--card); }
      .attachmentMeta { font-size:12px; color: var(--muted); }
      .attachmentTitle { font-weight:600; font-size:13px; }

      .progressTrack { height: 8px; border-radius: 999px; background: rgba(95, 102, 110, 0.18); overflow: hidden; }
      .progressFill { height: 100%; background: var(--accent); transition: width 220ms ease; }
      .exportProgress { display:grid; gap:6px; margin-top: 8px; }

      .printReport { display: none; }
      .printHeader {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 24px;
        border-bottom: 1.5pt solid #1f2937;
        padding-bottom: 18px;
        margin-bottom: 16px;
      }
      .printHeader h1 { margin: 5px 0 6px; font-size: 24pt; line-height: 1.04; letter-spacing: 0; }
      .printHeader p { margin: 0; color: #374151; }
      .printEyebrow { text-transform:uppercase; letter-spacing:0.16em; font-size:8.5pt; color:#374151; font-weight:700; }
      .printMeta { text-align:right; font-size:8.5pt; color:#4b5563; display:grid; gap:4px; align-content:start; white-space: nowrap; }
      .printMeta strong { color:#111827; font-size:10pt; }
      .printSummaryBox {
        border: 1pt solid #d1d5db;
        background: #f9fafb;
        padding: 12px 14px;
        margin: 14px 0 16px;
        break-inside: avoid;
      }
      .printSummaryBox p { margin: 0 0 7px; line-height: 1.48; }
      .printSummaryBox p:last-child { margin-bottom: 0; }
      .printMetricGrid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; margin:14px 0 16px; }
      .printMetric { border:1pt solid #d1d5db; padding:9px 10px; display:grid; gap:3px; min-height: 58px; break-inside: avoid; }
      .printMetric span { color:#4b5563; font-size:7.5pt; text-transform:uppercase; letter-spacing:0.08em; font-weight:700; }
      .printMetric strong { font-size:13pt; line-height:1.15; color:#111827; }
      .printMetric small { color:#6b7280; font-size:7.5pt; line-height:1.25; }
      .printTwoColumn { display:grid; grid-template-columns: 1fr 1fr; gap:16px; align-items:start; }
      .printSection { margin-top:16px; break-inside:avoid; page-break-inside:avoid; }
      .printSection h2 {
        margin:0 0 8px;
        font-size:12.5pt;
        letter-spacing:0.02em;
        color:#111827;
        border-bottom:1pt solid #e5e7eb;
        padding-bottom:5px;
      }
      .printSection h3 { margin:10px 0 5px; font-size:9.5pt; color:#1f2937; }
      .printSection p { margin:0 0 7px; line-height:1.48; }
      .printSection table { width:100%; min-width:0; border-collapse:collapse; font-size:8.7pt; table-layout: fixed; }
      .printSection th, .printSection td { border-bottom:1pt solid #e5e7eb; padding:6px 5px; text-align:left; vertical-align:top; }
      .printSection th { color:#374151; text-transform:uppercase; letter-spacing:0.07em; font-size:7.5pt; font-weight:700; }
      .printSection td:last-child, .printSection th:last-child { text-align:right; font-weight:700; color:#111827; }
      .printSection ul { margin:0; padding-left:16px; }
      .printSection li { margin-bottom:4px; line-height:1.4; }
      .printValuePositive { color:#14532d !important; }
      .printValueNegative { color:#991b1b !important; }
      .printFooter {
        margin-top:20px;
        padding-top:8px;
        border-top:1pt solid #d1d5db;
        display:flex;
        justify-content:space-between;
        gap:12px;
        color:#6b7280;
        font-size:7.5pt;
      }
      .printFooterBrand { color:#374151; font-weight:700; white-space:nowrap; }

      .jobList { display:grid; gap:8px; }
      .jobItem { border:1px solid var(--border); border-radius:12px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
      .jobStatus { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; padding:2px 8px; border-radius:999px; border:1px solid transparent; }
      .jobStatus.running { background: rgba(76,125,177,0.18); border-color: rgba(76,125,177,0.45); }
      .jobStatus.completed { background: rgba(45,90,76,0.16); border-color: rgba(45,90,76,0.4); }
      .jobStatus.error { background: rgba(197,78,78,0.16); border-color: rgba(197,78,78,0.4); }

      .pagination { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
      .pageInfo { font-size:12px; color: var(--muted); }

      .contrastBadge { display:inline-flex; align-items:center; gap:6px; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; border:1px solid transparent; }
      .contrastGood { background: rgba(45,90,76,0.16); border-color: rgba(45,90,76,0.4); }
      .contrastWarn { background: rgba(219,165,91,0.2); border-color: rgba(219,165,91,0.5); }
      .contrastBad { background: rgba(197,78,78,0.18); border-color: rgba(197,78,78,0.45); }


      /* mini-form */
      .mini { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
      .mini input { width: 220px; }

      /* print */
      @media print {
        @page { size: Letter; margin: 0.5in; }
        html, body {
          width: auto !important;
          min-height: auto !important;
          background:#fff !important;
          color:#111827 !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body { font: 9.5pt/1.38 Arial, Helvetica, sans-serif !important; }
        .wrap { display:none !important; }
        .printReport { display:block; font-family: Arial, Helvetica, sans-serif; color:#111827; }
        .printReport * { box-shadow:none !important; }
        .printReport table { min-width:0 !important; }
        .printMetricGrid { grid-template-columns:repeat(4, minmax(0, 1fr)); }
        .printWatermark { display:none !important; }
      }
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        .revealBlock {
          opacity: 1 !important;
          transform: none !important;
          transition: none !important;
        }
      }
    `}</style>
  );
}
/* ------------------------------------------------------------- */

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("RentMax UI error", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="appShell">
          <div className="wrap">
            <div className="card">
              <div className="row" style={{ paddingTop: 0 }}>
                <span className="label">Something went wrong.</span>
              </div>
              <div className="limitNote">
                Try reloading the page or clearing the last action.
              </div>
              <div className="row">
                <button
                  className="btn btnPrimary"
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") window.location.reload();
                  }}
                >
                  Reload
                </button>
                <button
                  className="btn btnSecondary"
                  type="button"
                  onClick={() => this.setState({ hasError: false, error: null })}
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ---------- Utilities ---------- */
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

const normalizeAiPayload = (value) => {
  if (!value) return null;
  if (typeof value === "object") return value;
  const text = String(value || "").trim();
  if (!text) return null;
  try {
    return JSON.parse(text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim());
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
    dealSummary: buckets.dealSummary.join(" ") || lines.slice(0, 2).join(" "),
    keyMetrics: buckets.keyMetrics.map((item) => ({ label: item.split(":")[0] || "Metric", value: item.includes(":") ? item.split(":").slice(1).join(":").trim() : item })),
    strengths: buckets.strengths,
    risks: buckets.risks,
    nextSteps: buckets.nextSteps,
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
  const bits = [];
  const place = [signals.neighborhood, meta?.city, meta?.state].filter(Boolean).join(", ");
  if (place) bits.push(`Location label returned by the data source: ${place}.`);
  if (evidence?.compsUsed) {
    bits.push(`Rent support includes ${evidence.compsUsed} usable nearby rent signal${Number(evidence.compsUsed) === 1 ? "" : "s"} with ${String(evidence.confidenceLevel || "limited").toLowerCase()} confidence.`);
  } else if (meta?.compsCount) bits.push(`Rent support includes ${meta.compsCount} nearby rent signal${Number(meta.compsCount) === 1 ? "" : "s"}.`);
  if (hud?.rent) bits.push(`HUD fair-market benchmark returned ${fmtUSD(toNum(hud.rent))} for ${hud.bedroomKey || "the available bedroom count"}.`);
  if (census?.medianGrossRent) bits.push(`Census ACS area median gross rent returned ${fmtUSD(toNum(census.medianGrossRent))}.`);
  if (meta?.zestimate) bits.push(`A value estimate is available, which makes rent-to-value and cap-rate checks more useful.`);
  if (meta?.rentZestimate) bits.push(`A rent estimate is available for comparison against the reviewed target rent.`);
  if (signals.walkScore) bits.push(`Walkability signal returned: ${signals.walkScore}.`);
  if (signals.transitScore) bits.push(`Transit signal returned: ${signals.transitScore}.`);
  if (signals.schools) bits.push("School data was returned by the property data source; verify boundaries and ratings before relying on it.");
  else bits.push("School quality was not returned by the property data source, so schools should be checked separately.");
  if (signals.crime) bits.push("Crime or safety data was returned by the property data source; verify it against current public sources.");
  else bits.push("Crime/safety data was not returned by the property data source, so safety context should be verified separately.");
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
    : "No separate rent estimate was returned, so the reviewed rent should be checked against live listings and recently leased comps.";
  const valueSignal = meta?.zestimate || meta?.price
    ? `The value signal available to RentMax is ${fmtUSD(toNum(meta.zestimate || meta.price))}.`
    : "No reliable value signal was returned, so price-dependent metrics need extra verification.";
  const dealSummary = [
    `${dealQuality.label}: ${dealQuality.text}`,
    cashFlowPositive
      ? `The current model produces ${fmtUSD(calc.monthlyCashFlow)} in monthly cash flow after vacancy, management, operating expenses, other monthly costs, and debt service.`
      : `The current model is short by ${fmtUSD(Math.abs(calc.monthlyCashFlow))} per month after vacancy, management, operating expenses, other monthly costs, and debt service.`,
    `${rentVsEstimate} ${valueSignal}`,
    areaSignals.length
      ? `Area/data readout: ${areaSignals.join(" ")}`
      : "The property data source did not return enough market context for a useful area readout.",
  ].join(" ");
  const risks = [];
  if (!cashFlowPositive) risks.push("Cash flow is negative with the current rent and expense assumptions.");
  if (!hasPurchase) risks.push("Purchase price is missing, so cap rate and equity projection are limited.");
  if (hasPurchase && !hasFinancing) risks.push("Financing details are incomplete, so mortgage payment may need manual entry.");
  if (calc.expenseRatio != null && calc.expenseRatio > 55) risks.push("Operating expenses look high compared with rent. Verify taxes, insurance, other expenses, and repairs.");
  if (calc.breakEvenRent != null && calc.breakEvenRent > calc.rentMid) risks.push("Break-even rent is above the target rent.");
  if (!meta?.marketSignals?.schools) risks.push("School data was not returned, so school quality and boundaries are unverified.");
  if (!meta?.marketSignals?.crime) risks.push("Crime/safety data was not returned, so safety context is unverified.");
  (evidence?.warnings || []).slice(0, 2).forEach((item) => risks.push(item));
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
    nextSteps: [
      "Confirm rent with active listings and recently leased properties nearby.",
      "Check school boundaries, crime/safety, flood/fire risk, permits, and neighborhood demand from primary or current local sources.",
      "Replace estimates with actual tax, insurance, other expenses, and repair quotes.",
      "Check financing terms before relying on cash-on-cash return.",
    ],
    assumptions: "Cash flow subtracts vacancy, management, operating expenses, other monthly costs, and mortgage/debt payment. Area commentary only uses property-data fields returned to RentMax; missing school/crime/neighborhood facts are flagged instead of invented.",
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
  return [
    `Property data: ${safeSourceLabel(sources.propertyData, "RentMax property data") || (meta?.manual ? "User-entered values" : meta?.source ? "RentMax market data" : "Source unavailable")}`,
    `Rent estimate: ${evidence?.confidenceLevel ? `Rent evidence range (${evidence.confidenceLevel} confidence)` : safeSourceLabel(sources.rentEstimate, "RentMax rent signals") || (meta?.compsCount > 0 ? "nearby rental comps" : meta?.manual ? "User-entered values" : "Source unavailable")}`,
    ...(evidence?.benchmarks?.hud?.rent ? [`HUD benchmark: ${fmtUSD(toNum(evidence.benchmarks.hud.rent))}`] : []),
    ...(evidence?.benchmarks?.census?.medianGrossRent ? [`Census area median gross rent: ${fmtUSD(toNum(evidence.benchmarks.census.medianGrossRent))}`] : []),
    `Assumptions: ${safeSourceLabel(sources.assumptions, "RentMax assumptions") || (meta?.manual ? "User-entered values" : "AI-generated estimate")}`,
    `Date generated: ${formatDate(generatedAt, { dateStyle: "medium", timeStyle: "short" })}`,
  ];
};

function RentEvidencePanel({ evidence }) {
  if (!evidence || typeof evidence !== "object" || !evidence.suggestedRent) return null;
  const confidence = String(evidence.confidenceLevel || "Low");
  const confidenceClass = confidence.toLowerCase();
  const hud = evidence?.benchmarks?.hud;
  const census = evidence?.benchmarks?.census;
  const sources = Array.isArray(evidence.sources) ? evidence.sources.filter(Boolean).slice(0, 4) : [];
  const warnings = Array.isArray(evidence.warnings) ? evidence.warnings.filter(Boolean).slice(0, 2) : [];
  const rangeLow = toNum(evidence.rentLow || evidence.suggestedRent);
  const rangeHigh = toNum(evidence.rentHigh || evidence.suggestedRent);
  return (
    <div className="rentEvidencePanel">
      <div className="rentEvidenceHeader">
        <div>
          <div className="summaryTitle">Rent evidence</div>
          <div className="rentEvidenceValue">{fmtUSD(toNum(evidence.suggestedRent))}/mo</div>
        </div>
        <span className={`rentConfidenceBadge ${confidenceClass}`}>{confidence} confidence</span>
      </div>
      <div className="rentEvidenceRange">
        <span>Likely range</span>
        <strong>{fmtUSD(rangeLow)}-{fmtUSD(rangeHigh)}</strong>
      </div>
      <div className="rentEvidenceStats">
        <span>{Number(evidence.compsUsed || 0)} usable signals</span>
        <span>{Number(evidence.compsAvailable || 0)} available signals</span>
        {Number.isFinite(Number(evidence.confidenceScore)) && <span>{Math.round(Number(evidence.confidenceScore))}/100 score</span>}
      </div>
      {(hud?.rent || census?.medianGrossRent) && (
        <div className="rentEvidenceBenchmarks">
          {hud?.rent && <span>HUD FMR {fmtUSD(toNum(hud.rent))}</span>}
          {census?.medianGrossRent && <span>Census median {fmtUSD(toNum(census.medianGrossRent))}</span>}
        </div>
      )}
      {sources.length > 0 && <div className="rentEvidenceSources">{sources.join(" | ")}</div>}
      {warnings.length > 0 && (
        <div className="rentEvidenceWarnings">
          {warnings.map((warning) => <div key={warning}>{warning}</div>)}
        </div>
      )}
    </div>
  );
}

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

/* ---------- Storage ---------- */
const LS_KEY = "rentmax_scenarios_v1";
const GUEST_ANALYSIS_KEY = "rentmax_guest_analysis_used_v1";
const AUTH_REDIRECT_PATH_KEY = "rentmax_auth_redirect_path_v1";
const AUTH_ERROR_KEY = "rentmax_auth_error_v1";
const loadLS = () => { try { return JSON.parse(safeStorageGet(LS_KEY)) || []; } catch { return []; } };
const saveLS = (arr) => { try { safeStorageSet(LS_KEY, JSON.stringify(arr)); } catch {} };

/* ---------- Defaults ---------- */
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

/**
 * @typedef {"idle" | "searching" | "review" | "found" | "not_found" | "manual" | "error"} LookupStatus
 * @typedef {{ id?: string, label: string, normalized: string, raw?: unknown }} SelectedAddress
 */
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

function PropertyLookupFallback({ value, onChange, onContinue, onRetry, isLoading, readOnly, error }) {
  const setManualField = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  const fields = [
    ["streetAddress", "Street address", "wide", "text"],
    ["city", "City", "", "text"],
    ["state", "State", "", "text"],
    ["zip", "ZIP", "", "text"],
    ["beds", "Beds", "", "numeric"],
    ["baths", "Baths", "", "decimal"],
    ["sqft", "Square feet", "", "numeric"],
    ["targetRent", "Estimated rent", "", "numeric"],
    ["purchasePrice", "Estimated purchase price", "wide", "numeric"],
    ["propertyTaxAnnual", "Taxes", "", "numeric"],
    ["insurance", "Insurance / month", "", "numeric"],
    ["hoa", "Other expenses", "", "numeric"],
    ["maintenance", "Repairs / maintenance", "", "numeric"],
  ];

  return (
    <div className="lookupFallback">
      <div className="lookupFallbackHeader">
        <div>
          <h4 className="lookupFallbackTitle">We couldn’t find full property data for this address. You can enter the details manually.</h4>
          <p className="lookupFallbackText">Manual entry feeds the same underwriting, metrics, saved report, and AI summary views.</p>
          {error ? <div className="summaryError">{error}</div> : null}
        </div>
        {onRetry ? (
          <button className="btn btnSecondary" type="button" onClick={onRetry} disabled={isLoading || readOnly}>
            Try another address
          </button>
        ) : null}
      </div>
      <div className="manualGrid">
        {fields.map(([key, label, className, inputMode]) => (
          <label key={key} className={`fieldStack ${className}`.trim()}>
            <span className="label">{label}</span>
            <input className="inputSm mono" type="text" inputMode={inputMode} value={value?.[key] || ""} onChange={setManualField(key)} disabled={readOnly} />
          </label>
        ))}
      </div>
      <div className="reportActions">
        <button className="btn btnPrimary" type="button" onClick={onContinue} disabled={isLoading || readOnly}>
          Continue with Manual Entry
        </button>
      </div>
    </div>
  );
}

function DraftPreviewPanel({ values, calc, areaLabelShort }) {
  return (
    <aside className="draftInsightPanel livePreviewPanel" data-testid="live-preview">
      <div>
        <div className="sectionEyebrow">Live preview</div>
        <h4 className="structuredTitle">Updates as you type</h4>
        <div className="limitNote">The generated report is still locked until you click Generate Analysis.</div>
      </div>
      <div className="livePreviewGrid">
        <div className="draftMetricRow"><span className="label">Beds / Baths / {areaLabelShort}</span><strong>{`${values.beds || 0} / ${values.baths || 0} / ${values.sqft || 0}`}</strong></div>
        <div className="draftMetricRow"><span className="label">Monthly rent</span><strong>{fmtUSD(calc.rentMid)}</strong></div>
        <div className="draftMetricRow"><span className="label">Purchase price</span><strong>{calc.purchasePrice ? fmtUSD(calc.purchasePrice) : "-"}</strong></div>
        <div className="draftMetricRow"><span className="label">Mortgage</span><strong>{fmtUSD(calc.monthlyDebtService)}</strong></div>
        <div className="draftMetricRow">
          <span className="label">Cash flow</span>
          <strong className={calc.monthlyCashFlow >= 0 ? "pos" : "neg"}>{fmtUSD(calc.monthlyCashFlow)}</strong>
        </div>
        <div className="draftMetricRow"><span className="label">Cap rate</span><strong>{calc.capRate === null ? "-" : fmtPct(calc.capRate)}</strong></div>
        <div className="draftMetricRow"><span className="label">Cash-on-cash</span><strong>{calc.cashOnCash === null ? "-" : fmtPct(calc.cashOnCash)}</strong></div>
      </div>
    </aside>
  );
}

function StructuredAISummary({ summary, metrics, calc, warning, emptyActions = [] }) {
  const normalized = normalizeAiPayload(summary);
  if (!normalized) {
    return (
      <EmptyState
        title="AI summary is not available yet."
        text="Run autofill or enter property details manually to generate a structured report."
        actions={emptyActions}
      />
    );
  }
  const fallbackMetrics = Array.isArray(normalized.keyMetrics) && normalized.keyMetrics.length ? normalized.keyMetrics : metrics;
  const strengths = Array.isArray(normalized.strengths) ? normalized.strengths.filter(Boolean) : [];
  const risks = Array.isArray(normalized.risks) ? normalized.risks.filter(Boolean) : [];
  const areaInsights = Array.isArray(normalized.areaInsights) ? normalized.areaInsights.filter(Boolean) : [];
  const nextSteps = Array.isArray(normalized.nextSteps) ? normalized.nextSteps.filter(Boolean) : [];
  const hasCalc = calc && typeof calc === "object";
  const cashFlow = Number(calc?.monthlyCashFlow);
  const hasCashFlow = Number.isFinite(cashFlow);
  const dealLead = hasCashFlow
    ? cashFlow < 0
      ? `This property is projected to lose ${fmtUSD(Math.abs(cashFlow))}/month.`
      : cashFlow > 0
        ? `This property is projected to produce ${fmtUSD(cashFlow)}/month.`
        : "This property is projected to break even each month."
    : normalized.dealSummary || normalized.summary || "Summary unavailable.";
  const dealExplanation = hasCalc
    ? cashFlow < 0
      ? `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property does not cover vacancy, operating expenses, management, and debt service.`
      : cashFlow > 0
        ? `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property covers vacancy, operating expenses, management, and debt service.`
        : `At the current rent of ${fmtUSD(calc.rentMid)}/month, the property is right around break-even after vacancy, operating expenses, management, and debt service.`
    : normalized.summary || "";
  const summaryMetricCards = hasCalc
    ? [
        { label: "Monthly rent", value: fmtUSD(calc.rentMid), hint: "Reviewed target rent" },
        { label: "Operating expenses", value: fmtUSD(calc.monthlyOperatingExpenses), hint: "Before vacancy and management" },
        { label: "Mortgage payment", value: fmtUSD(calc.monthlyDebtService), hint: "Monthly debt service" },
        { label: "Net cash flow", value: fmtUSD(calc.monthlyCashFlow), hint: "After all monthly costs", tone: calc.monthlyCashFlow >= 0 ? "pos" : "neg" },
        { label: "Cap rate", value: calc.capRate === null ? "-" : fmtPct(calc.capRate), hint: "Before mortgage" },
        { label: "Cash-on-cash", value: calc.cashOnCash === null ? "-" : fmtPct(calc.cashOnCash), hint: "Annual cash flow vs. cash invested" },
      ]
    : (fallbackMetrics || []).slice(0, 6).map((row) => ({ ...row, hint: "" }));
  const fmtDeduction = (value) => (Number(value) > 0 ? `-${fmtUSD(value)}` : fmtUSD(0));
  const cashFlowRows = hasCalc ? [
    { label: "Monthly rent", value: fmtUSD(calc.rentMid) },
    { label: "Vacancy loss", value: fmtDeduction(calc.vacancy) },
    { label: "Operating expenses", value: fmtDeduction(calc.monthlyOperatingExpenses) },
    { label: "Management fee", value: fmtDeduction(calc.mgmtFee) },
    { label: "Mortgage payment", value: fmtDeduction(calc.monthlyDebtService) },
  ] : [];

  return (
    <div className="structuredSummary">
      {warning ? <div className="summaryWarning">{warning}</div> : null}
      <div className="structuredCard structuredCardWide">
        <h4 className="structuredTitle">Deal Summary</h4>
        <p className="dealSummaryLead">{dealLead}</p>
        {dealExplanation
          ? String(dealExplanation).split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph} className="dealSummaryExplanation">{paragraph}</p>
          ))
          : null}
      </div>
      <div className="summaryMetricGrid">
        {summaryMetricCards.map((row) => (
          <div key={row.label} className="summaryMetricCard">
            <span className="label">{row.label}</span>
            <span className={`summaryMetricValue ${row.tone || ""}`.trim()}>{row.value}</span>
            {row.hint ? <span className="summaryMetricHint">{row.hint}</span> : null}
          </div>
        ))}
      </div>
      {hasCalc && (
        <div className="summaryCashFlowCard">
          <h4 className="structuredTitle">Cash Flow Breakdown</h4>
          <div className="summaryCashFlowRows">
            {cashFlowRows.map((row) => (
              <div key={row.label} className="summaryCashFlowRow">
                <span className="label">{row.label}</span>
                <span>{row.value}</span>
              </div>
            ))}
            <div className="summaryCashFlowRow summaryCashFlowNet">
              <span>Net monthly cash flow</span>
              <span className={calc.monthlyCashFlow >= 0 ? "pos" : "neg"}>{fmtUSD(calc.monthlyCashFlow)}</span>
            </div>
          </div>
        </div>
      )}
      {strengths.length ? (
        <div className="structuredCard">
          <h4 className="structuredTitle">Strengths</h4>
          <ul className="structuredList">{strengths.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      ) : (
        <div className="structuredCard summaryTakeawayCard">
          <h4 className="structuredTitle">Current takeaway</h4>
          <p className="structuredText">The property may still have location or appreciation upside, but based on the numbers entered, it does not currently show strong cash flow.</p>
        </div>
      )}
      <div className="summaryInsightGrid">
        {areaInsights.length ? (
          <div className="structuredCard">
            <h4 className="structuredTitle">Market / Area Readout</h4>
            <ul className="structuredList">{areaInsights.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        ) : null}
        <div className="structuredCard">
          <h4 className="structuredTitle">Risks</h4>
          {risks.length ? <ul className="structuredList">{risks.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="structuredText">No material risks were identified from the available data.</p>}
        </div>
        <div className="structuredCard">
          <h4 className="structuredTitle">Suggested Next Steps</h4>
          {nextSteps.length ? <ul className="structuredList">{nextSteps.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="structuredText">Verify inputs, save the report, and compare against another property.</p>}
        </div>
      </div>
    </div>
  );
}

function PrintableReport({ name, values, calc, summary, warnings, sourceLines, generatedAt }) {
  const reportValues = values || {};
  const reportCalc = calc || runCalc(reportValues);
  const normalized = normalizeAiPayload(summary) || buildGeneratedSummary(reportValues, reportCalc);
  const projectionRows = (reportCalc.projection || []).slice(0, 5);
  const address = reportValues?.address || "Address not provided";
  const title = name || reportValues?.address || "Rental Property Report";
  const summaryParagraphs = String(normalized.dealSummary || "Summary unavailable.")
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);
  const uniqueItems = (items) => [...new Set((items || []).filter(Boolean))];
  const riskItems = uniqueItems([...(normalized.risks || []), ...(warnings || [])]).slice(0, 6);
  const strengthItems = uniqueItems(normalized.strengths || []).slice(0, 4);
  const nextStepItems = uniqueItems(normalized.nextSteps || []).slice(0, 5);
  const areaItems = uniqueItems(normalized.areaInsights || []).slice(0, 4);
  const sourceItems = uniqueItems(sourceLines || []).slice(0, 5);
  const monthlyCashFlowClass = reportCalc.monthlyCashFlow >= 0 ? "printValuePositive" : "printValueNegative";
  const downPayment = reportCalc.purchasePrice > 0 ? reportCalc.purchasePrice * (reportCalc.downPct / 100) : 0;
  const closingCosts = reportCalc.purchasePrice > 0 ? reportCalc.purchasePrice * (reportCalc.closingPct / 100) : 0;
  const metricRows = [
    { label: "Net monthly cash flow", value: fmtUSD(reportCalc.monthlyCashFlow), note: "After vacancy, expenses, and debt", tone: monthlyCashFlowClass },
    { label: "Annual cash flow", value: fmtUSD(reportCalc.annualProfit), note: "Projected first-year cash flow", tone: monthlyCashFlowClass },
    { label: "Cap rate", value: reportCalc.capRate === null ? "-" : fmtPct(reportCalc.capRate), note: "NOI divided by purchase price" },
    { label: "Cash-on-cash", value: reportCalc.cashOnCash === null ? "-" : fmtPct(reportCalc.cashOnCash), note: "Annual cash flow on cash invested" },
    { label: "DSCR", value: reportCalc.dscr === null ? "-" : reportCalc.dscr.toFixed(2), note: "NOI divided by annual debt service" },
    { label: "Break-even rent", value: reportCalc.breakEvenRent === null ? "-" : fmtUSD(reportCalc.breakEvenRent), note: "Rent needed to cover monthly costs" },
    { label: "Expense ratio", value: reportCalc.expenseRatio === null ? "-" : fmtPct(reportCalc.expenseRatio), note: "Annual operating costs versus rent" },
    { label: "Gross yield", value: reportCalc.grossYield === null ? "-" : fmtPct(reportCalc.grossYield), note: "Annual rent divided by price" },
  ];
  const operatingRows = [
    ["Gross scheduled monthly rent", fmtUSD(reportCalc.rentMid)],
    ["Vacancy reserve", `-${fmtUSD(reportCalc.vacancy)}`],
    ["Management fee", `-${fmtUSD(reportCalc.mgmtFee)}`],
    ["Effective monthly rent", fmtUSD(reportCalc.effectiveRentMid)],
    ["Property tax", `-${fmtUSD(reportCalc.taxMonthly)}`],
    ["Insurance", `-${fmtUSD(toNum(reportValues.insurance))}`],
    ["Other expenses", `-${fmtUSD(toNum(reportValues.hoa))}`],
    ["Repairs / maintenance", `-${fmtUSD(toNum(reportValues.maintenance))}`],
    ["Other monthly costs", `-${fmtUSD(reportCalc.otherMonthlyCosts)}`],
    ["Monthly operating expenses", `-${fmtUSD(reportCalc.monthlyOperatingExpenses)}`],
    ["Net operating income", fmtUSD(reportCalc.noi / 12)],
  ];
  const financingRows = [
    ["Purchase price", reportCalc.purchasePrice ? fmtUSD(reportCalc.purchasePrice) : "-"],
    ["Down payment", downPayment ? fmtUSD(downPayment) : "-"],
    ["Estimated closing costs", closingCosts ? fmtUSD(closingCosts) : "-"],
    ["Total cash invested", reportCalc.cashInvested ? fmtUSD(reportCalc.cashInvested) : "-"],
    ["Loan amount", reportCalc.loanAmount ? fmtUSD(reportCalc.loanAmount) : "-"],
    ["Interest rate", reportCalc.hasLoanInputs ? fmtPct(reportCalc.ratePct) : "-"],
    ["Loan term", reportCalc.hasLoanInputs ? `${reportCalc.termYears} years` : "-"],
    ["Principal + interest", `-${fmtUSD(reportCalc.monthlyPI)}`],
    ["Total debt payment", `-${fmtUSD(reportCalc.monthlyDebtService)}`],
    ["Net monthly cash flow", fmtUSD(reportCalc.monthlyCashFlow)],
  ];

  return (
    <article className="printReport" aria-hidden="true">
      <header className="printHeader">
        <div>
          <div className="printEyebrow">Rental property underwriting packet</div>
          <h1>{title}</h1>
          <p>{address}</p>
        </div>
        <div className="printMeta">
          <strong>Property analysis</strong>
          <div>Generated {formatDate(generatedAt || new Date(), { dateStyle: "medium", timeStyle: "short" })}</div>
          <div>US Letter print format</div>
        </div>
      </header>

      <section className="printSummaryBox">
        {summaryParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section className="printMetricGrid">
        {metricRows.map(({ label, value, note, tone }) => (
          <div className="printMetric" key={label}>
            <span>{label}</span>
            <strong className={tone || ""}>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
      </section>

      <div className="printTwoColumn">
        <section className="printSection">
          <h2>Property Profile</h2>
          <table>
            <tbody>
              <tr><td>Address</td><td>{address}</td></tr>
              <tr><td>Beds / baths</td><td>{`${reportValues.beds || "-"} / ${reportValues.baths || "-"}`}</td></tr>
              <tr><td>Square feet</td><td>{reportValues.sqft || "-"}</td></tr>
              <tr><td>Target monthly rent</td><td>{fmtUSD(toNum(reportValues.targetRent))}</td></tr>
              <tr><td>Rent range reviewed</td><td>{`${fmtUSD(reportCalc.rentLow)} - ${fmtUSD(reportCalc.rentHigh)}`}</td></tr>
            </tbody>
          </table>
        </section>

        <section className="printSection">
          <h2>Acquisition Snapshot</h2>
          <table>
            <tbody>
              <tr><td>Purchase price</td><td>{reportCalc.purchasePrice ? fmtUSD(reportCalc.purchasePrice) : "-"}</td></tr>
              <tr><td>Down payment</td><td>{downPayment ? fmtUSD(downPayment) : "-"}</td></tr>
              <tr><td>Closing costs</td><td>{closingCosts ? fmtUSD(closingCosts) : "-"}</td></tr>
              <tr><td>Total cash invested</td><td>{reportCalc.cashInvested ? fmtUSD(reportCalc.cashInvested) : "-"}</td></tr>
              <tr><td>Estimated loan amount</td><td>{reportCalc.loanAmount ? fmtUSD(reportCalc.loanAmount) : "-"}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      <section className="printSection">
        <h2>Operating Statement - Monthly</h2>
        <table>
          <thead>
            <tr><th>Line item</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {operatingRows.map(([label, value]) => (
              <tr key={label}><td>{label}</td><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection">
        <h2>Financing And Cash Flow</h2>
        <table>
          <thead>
            <tr><th>Line item</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {financingRows.map(([label, value]) => (
              <tr key={label}><td>{label}</td><td className={label === "Net monthly cash flow" ? monthlyCashFlowClass : ""}>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection printPageBreakAvoid">
        <h2>Projection</h2>
        <table>
          <thead>
            <tr><th>Year</th><th>Annual cash flow</th><th>Projected equity</th><th>Loan balance</th></tr>
          </thead>
          <tbody>
            {projectionRows.map((row) => (
              <tr key={row.year}>
                <td>{row.year}</td>
                <td>{fmtUSD(row.annualCashFlow)}</td>
                <td>{row.equity ? fmtUSD(row.equity) : "-"}</td>
                <td>{row.loanBalance ? fmtUSD(row.loanBalance) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="printSection">
        <h2>Investment Review Notes</h2>
        {strengthItems.length ? (
          <>
            <h3>Strengths</h3>
            <ul>{strengthItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        ) : null}
        <h3>Risks / Verification Items</h3>
        <ul>
          {(riskItems.length ? riskItems : ["Verify rent, taxes, insurance, repairs, vacancy, management fees, and loan terms before using this report for financing or acquisition decisions."]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {areaItems.length ? (
          <>
            <h3>Market / Area Notes</h3>
            <ul>{areaItems.map((item) => <li key={item}>{item}</li>)}</ul>
          </>
        ) : null}
        <h3>Suggested Next Steps</h3>
        <ul>
          {(nextStepItems.length ? nextStepItems : ["Confirm lender terms, verify rent comps, obtain insurance quotes, and review property tax records."]).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h3>Assumptions</h3>
        <p>{normalized.assumptions || "Purchase price is used for return metrics and projection; monthly cash flow uses rent minus operating expenses and debt service."}</p>
      </section>

      <footer className="printFooter">
        <div>
          {sourceItems.length ? sourceItems.join(" | ") : "Figures are based on user-reviewed inputs and available property data."}
          {" "}For review only; verify against leases, lender terms, tax records, insurance quotes, inspections, and local market sources.
        </div>
        <div className="printFooterBrand">Prepared with RentMax AI</div>
      </footer>
    </article>
  );
}

function AppFooter({ onNavigate }) {
  return (
    <footer className="appFooter">
      <div className="footerBrand">
        <div className="footerBrandName">RentMax AI</div>
        <div className="footerTagline">Rental underwriting, rent checks, cash-flow reporting, and saved deal analysis for small landlords.</div>
        <div className="footerCopy">&copy; 2026 RentMax AI. All rights reserved.</div>
      </div>
      <nav className="footerLinks" aria-label="Footer">
        <RoutedLink className="footerLink" view="home" onNavigate={onNavigate}>Home</RoutedLink>
        <RoutedLink className="footerLink" view="rentmax" onNavigate={onNavigate}>RentMax AI</RoutedLink>
        <RoutedLink className="footerLink" view="pricing" onNavigate={onNavigate}>Pricing</RoutedLink>
        <RoutedLink className="footerLink" view="contact" onNavigate={onNavigate}>Contact</RoutedLink>
        <RoutedLink className="footerLink" view="changelog" onNavigate={onNavigate}>Changelog</RoutedLink>
        <RoutedLink className="footerLink" view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>
        <RoutedLink className="footerLink" view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>
        <RoutedLink className="footerLink" view="account" onNavigate={onNavigate}>Account</RoutedLink>
      </nav>
    </footer>
  );
}

function getLegalDocument(page) {
  const common = {
    updated: LEGAL_UPDATED,
    owner: "RentMax AI",
    legalEmail: LEGAL_EMAIL,
    supportEmail: SUPPORT_EMAIL,
  };
  if (page === "terms-and-conditions") {
    return {
      ...common,
      eyebrow: "Terms and Conditions",
      title: "Terms and Conditions",
      intro: "These Terms and Conditions govern access to RentMax AI, including account registration, subscription billing, rental underwriting tools, reports, AI-generated outputs, and related services.",
      sections: [
        {
          title: "Acceptance of Terms",
          paragraphs: [
            "By creating an account, purchasing a subscription, accessing RentMax AI, or using any RentMax feature, you agree to these Terms and Conditions and any additional terms presented with a feature, plan, checkout flow, or integration.",
            "If you purchase a subscription, you agree to these Terms and Conditions, including the billing, renewal, cancellation, access, and refund provisions below.",
          ],
        },
        {
          title: "Eligibility, Accounts, and Security",
          paragraphs: [
            "You must be at least 18 years old and able to form a binding contract to use RentMax AI. You are responsible for keeping your account credentials secure and for all activity that occurs under your account.",
            "You agree to provide accurate account, contact, billing, and profile information and to update it when it changes. RentMax may suspend or restrict access if account information is inaccurate, incomplete, unlawful, or creates a security, billing, fraud, or compliance risk.",
          ],
        },
        {
          title: "Subscriptions, Billing, Renewal, Cancellation, and Refunds",
          paragraphs: [
            "RentMax may offer free, paid, promotional, trial, discounted, enterprise, or other plans at its discretion. We reserve the right to change prices, plan names, features, limits, eligibility, availability, promotional codes, and subscription terms where permitted by law.",
            "Paid subscriptions renew automatically on the billing interval shown at checkout until canceled. You authorize RentMax and its payment processors to charge the payment method associated with your account for recurring subscription fees, applicable taxes, and other disclosed charges.",
            "You may cancel a paid subscription to stop the next renewal charge. Unless otherwise stated or required by law, cancellation does not refund amounts already paid and paid access continues through the end of the then-current billing period.",
            "Payments are not refundable unless required by law or expressly stated otherwise by RentMax in writing. If you believe a billing error occurred, contact contact@rentmaxai.com with your account email and relevant details.",
          ],
        },
        {
          title: "AI Outputs, Underwriting, and Professional Advice",
          paragraphs: [
            "RentMax may generate estimates, summaries, projections, recommendations, rent signals, underwriting analysis, and other AI-assisted outputs. These outputs are informational only and may be incomplete, inaccurate, outdated, or based on assumptions that do not match the property or market.",
            "RentMax is not financial, investment, tax, legal, lending, appraisal, brokerage, property management, real estate, insurance, or other professional advice. RentMax does not guarantee rental income, appreciation, profit, occupancy, cash flow, financing approval, investment success, tax treatment, or any other result.",
            "You are responsible for independently verifying property data, rent estimates, costs, taxes, insurance, other expenses, utilities, repairs, vacancy, property management fees, financing terms, loan assumptions, underwriting inputs, reports, and all other information before making decisions.",
            "You are solely responsible for purchase, sale, lease, financing, pricing, investment, and other property decisions. Consult qualified professionals before relying on analysis for legal, tax, accounting, lending, investment, insurance, appraisal, inspection, or real estate decisions.",
          ],
        },
        {
          title: "Acceptable Use and Prohibited Conduct",
          paragraphs: [
            "You may use RentMax only for lawful purposes and in accordance with these Terms. You may not misuse the platform, interfere with security, attempt to bypass usage limits, scrape or reverse engineer the service, upload malicious code, abuse support channels, impersonate others, or use RentMax to violate law or third-party rights.",
            "You may not use RentMax to make unlawful housing, lending, insurance, employment, credit, or eligibility decisions, or to discriminate against protected classes. You are responsible for complying with fair housing, consumer protection, privacy, advertising, and other applicable laws.",
          ],
        },
        {
          title: "User Content and Platform Rights",
          paragraphs: [
            "You retain ownership of property inputs, saved reports, uploaded files, notes, and other content you submit. You grant RentMax the rights needed to host, process, store, display, analyze, transmit, back up, secure, improve, and provide the service, including use with vendors and AI/model providers where needed for product features.",
            "RentMax and its licensors retain all rights in the platform, software, designs, workflows, trademarks, documentation, templates, analytics, and other service materials. Except as expressly allowed, you may not copy, modify, distribute, sell, lease, sublicense, or create derivative works from RentMax materials.",
          ],
        },
        {
          title: "Availability, Changes, Suspension, and Termination",
          paragraphs: [
            "RentMax may modify, limit, suspend, discontinue, or remove features, plans, integrations, data sources, outputs, or availability at any time where permitted by law. We do not guarantee uninterrupted, error-free, or permanent availability.",
            "RentMax may suspend or terminate accounts, restrict features, preserve records, or take other action where we believe it is reasonably necessary for security, fraud prevention, billing, legal compliance, platform integrity, user protection, or enforcement of these Terms.",
          ],
        },
        {
          title: "Disclaimers and Limitations of Liability",
          paragraphs: [
            "To the extent permitted by applicable law, RentMax is provided on an as-is and as-available basis without warranties of any kind, whether express, implied, statutory, or otherwise, including warranties of accuracy, merchantability, fitness for a particular purpose, title, non-infringement, availability, or reliability.",
            "To the extent permitted by applicable law, RentMax will not be liable for indirect, incidental, special, consequential, exemplary, punitive, or lost-profit damages, or for investment losses, property losses, lost data, lost opportunities, financing outcomes, rent decisions, or reliance on estimates or AI outputs.",
          ],
        },
        {
          title: "Governing Law and Contact",
          paragraphs: [
            "These Terms are governed by the laws of California, without regard to conflict-of-law rules, unless applicable law requires otherwise.",
            "Questions about these Terms and Conditions, subscriptions, billing, cancellation, refunds, or legal requests may be sent to contact@rentmaxai.com.",
          ],
        },
      ],
    };
  }
  if (page === "privacy-policy") {
    return {
      ...common,
      eyebrow: "Privacy Policy",
      title: "Privacy Policy",
      intro: "This Privacy Policy explains how RentMax AI may collect, use, disclose, retain, and protect information when people visit the site, create accounts, use underwriting tools, save reports, contact support, or purchase subscriptions.",
      sections: [
        {
          title: "Information RentMax Collects",
          paragraphs: [
            "RentMax may collect account information such as name, email address, authentication details, profile settings, account identifiers, subscription status, and security information. We may also collect contact form details and support communications.",
            "RentMax may collect subscription and billing-related information, including plan selection, billing status, renewal and cancellation information, payment processor identifiers, invoice information, and payment metadata. Full payment card details are handled by payment processors.",
            "RentMax may collect property search, saved property, saved report, underwriting, uploaded, inputted, prompt, output, notes, export, and AI-analysis data that users submit or generate through the service.",
            "RentMax may collect device, log, usage, analytics, diagnostic, security, fraud-prevention, cookie, and similar technology data, including pages viewed, feature activity, browser and device information, approximate location derived from technical signals, IP address, timestamps, and error events.",
          ],
        },
        {
          title: "Cookies and Similar Technologies",
          paragraphs: [
            "Strictly necessary cookies and browser storage may be required for login, authentication, security, payments, fraud prevention, settings, notices, and core app functionality. These are necessary to provide the service and cannot be disabled through RentMax without affecting the app.",
            "RentMax may use analytics, performance, personalization, advertising, or similar technologies where implemented and where permitted by law. Nonessential tracking should be described accurately in this Policy and offered with any legally required consent or opt-out rights.",
          ],
        },
        {
          title: "How RentMax May Use Information",
          paragraphs: [
            "RentMax may use information to operate the service, authenticate accounts, manage subscriptions, process billing, provide support, secure the platform, prevent fraud and abuse, enforce terms, troubleshoot issues, generate reports, power AI features, personalize workflows, improve products, measure usage, communicate with users, market RentMax, comply with law, and support business operations.",
            "RentMax may use property inputs, underwriting assumptions, uploaded data, prompts, and outputs to provide requested features, generate estimates and summaries, maintain saved reports, improve reliability, and work with vendors or AI/model providers that help operate the service.",
          ],
        },
        {
          title: "How RentMax May Share Information",
          paragraphs: [
            "RentMax may share information with vendors and service providers that support hosting, storage, authentication, security, payments, billing, analytics, support, email delivery, AI/model features, property data, error monitoring, product operations, and other business functions.",
            "RentMax may share information with payment processors, analytics providers where implemented, AI/model providers, hosting providers, legal and compliance advisors, auditors, law enforcement or government authorities where required or permitted, business transfer parties, and others with user direction or where permitted by law.",
            "RentMax reserves the right to use and share information where legally allowed, while preserving legally required rights, notices, opt-outs, deletion/export mechanisms, and consumer privacy protections.",
          ],
        },
        {
          title: "User Rights and California Privacy Rights",
          paragraphs: [
            "Depending on applicable law, users may have rights to request access, correction, deletion, export or portability of personal information, and to opt out of certain sale, sharing, targeted advertising, profiling, or marketing uses. Requests may be sent to contact@rentmaxai.com.",
            "California residents may have rights under California privacy laws, including rights to know, access, delete, correct, limit certain uses, and opt out of certain sale or sharing of personal information where those laws apply. RentMax will not discriminate against users for exercising legally required privacy rights.",
            "RentMax may need to verify a request, confirm authority, preserve information required for legal or security reasons, and deny or limit requests where permitted by law.",
          ],
        },
        {
          title: "Retention and Security",
          paragraphs: [
            "RentMax may retain information as long as reasonably necessary for service operation, business, legal, security, backup, audit, dispute, tax, accounting, product, fraud-prevention, and compliance purposes, unless deletion is required by law.",
            "RentMax uses reasonable administrative, technical, and organizational measures designed to protect information, but no online service, transmission, database, vendor, or AI system is 100% secure.",
          ],
        },
        {
          title: "Children, International Users, and Changes",
          paragraphs: [
            "RentMax is not intended for children or users under 18. Do not use RentMax or submit information if you are under 18.",
            "RentMax is operated from the United States. If you access the service from outside the United States, information may be processed in the United States or other jurisdictions where service providers operate.",
            "RentMax may update this Privacy Policy from time to time. The updated version will be posted with a revised effective or last updated date. Privacy questions and requests may be sent to contact@rentmaxai.com.",
          ],
        },
      ],
    };
  }
  const documents = {
    terms: {
      eyebrow: "Terms",
      title: "Terms of Service",
      intro: "These Terms are a founder-draft agreement for access to RentMax AI. The service is intended for adults using U.S. rental-property analysis tools.",
      sections: [
        {
          title: "Using RentMax AI",
          paragraphs: [
            "You must be at least 18 years old and able to form a binding agreement. You are responsible for the information you enter, the reports you create, and how you use those reports.",
            "RentMax AI may change, pause, or discontinue features as the product improves. We try to keep the service available, but we do not guarantee uninterrupted access.",
          ],
        },
        {
          title: "Accounts and acceptable use",
          paragraphs: [
            "Keep your sign-in information secure and notify us if you believe your account was accessed without permission.",
            "Do not misuse the service, attempt to bypass limits, scrape the product, upload harmful code, interfere with other users, or use RentMax AI for unlawful activity.",
          ],
        },
        {
          title: "Subscriptions and billing",
          paragraphs: [
            "Paid plans renew monthly unless canceled. You can cancel so the next payment does not go through, and you may continue using paid features until the end of the current paid period.",
            "Payments already made are not refundable except where required by law or expressly stated otherwise by RentMax.",
          ],
        },
        {
          title: "No professional advice",
          paragraphs: [
            "RentMax AI provides informational estimates and workflow tools. It is not legal, tax, accounting, lending, investment, appraisal, brokerage, or property-management advice.",
            "Before buying, selling, renting, financing, or changing rent for a property, verify assumptions with qualified professionals and primary source documents.",
          ],
        },
        {
          title: "Limitations",
          paragraphs: [
            "To the fullest extent allowed by law, RentMax AI is provided as-is and as-available. We are not liable for lost profits, lost data, property decisions, investment losses, or indirect damages caused by use of the service.",
            "These Terms are governed by California law, excluding conflict-of-law rules.",
          ],
        },
      ],
    },
    privacy: {
      eyebrow: "Privacy",
      title: "Privacy Policy",
      intro: "This Privacy Policy explains how RentMax AI collects and uses information for a U.S.-focused rental analysis service.",
      sections: [
        {
          title: "Information we collect",
          paragraphs: [
            "We collect account details such as email, name if provided, authentication data, subscription status, and settings. We also collect the property inputs, saved reports, tags, notes, and analysis data you choose to enter or save.",
            "When you contact us, we collect your name, email, and message. When you subscribe, Stripe handles payment details and shares billing status details needed to manage your plan.",
          ],
        },
        {
          title: "How we use information",
          paragraphs: [
            "We use information to provide the app, save and sync reports, manage accounts and subscriptions, respond to messages, prevent abuse, troubleshoot issues, and improve the product.",
            "RentMax AI may use property inputs with service providers to retrieve property signals, generate summaries, and return analysis outputs. Do not enter information you do not want processed for those product functions.",
          ],
        },
        {
          title: "Service providers",
          paragraphs: [
            "Current providers may include Supabase for authentication and saved data, Stripe for billing, Resend for contact email, Vercel for hosting and privacy-focused analytics, OpenAI for AI summaries, and property or market-data API providers for estimates.",
            "RentMax will provide legally required privacy notices, consent options, and opt-out mechanisms for any sale, sharing, targeted advertising, analytics, or personalization tools where applicable.",
          ],
        },
        {
          title: "U.S. privacy rights",
          paragraphs: [
            "Depending on your state, you may have rights to request access, deletion, correction, portability, or an opt-out from certain data uses. Contact us at contact@rentmaxai.com to make a request.",
            "We may need to verify your request before acting on it. We will not discriminate against you for exercising privacy rights required by applicable U.S. law.",
          ],
        },
        {
          title: "Security and retention",
          paragraphs: [
            "We use reasonable safeguards for a small SaaS product, but no online service is perfectly secure. Keep your password private and use a strong password.",
            "We keep information as long as needed to provide the service, comply with law, resolve disputes, and maintain business records. You can request account or data deletion at contact@rentmaxai.com.",
          ],
        },
      ],
    },
    cookies: {
      eyebrow: "Cookies",
      title: "Privacy Policy",
      intro: "RentMax AI uses small, practical browser storage for the app experience and privacy-focused analytics.",
      sections: [
        {
          title: "Essential storage",
          paragraphs: [
            "The app uses localStorage and sessionStorage for things like theme, unit settings, dismissed notices, guest state, saved searches, and draft workflow state.",
            "Supabase authentication may use browser storage to keep you signed in. These items are necessary for account and app functionality.",
          ],
        },
        {
          title: "Analytics",
          paragraphs: [
            "RentMax AI uses Vercel Web Analytics to understand aggregate page activity. Vercel states that Web Analytics is designed without third-party cookies and uses aggregated data.",
            "Optional analytics controls should be made available where required by law or product settings.",
          ],
        },
        {
          title: "Advertising trackers",
          paragraphs: [
            "RentMax AI does not currently use targeted advertising cookies or retargeting pixels.",
            "If targeted ads or similar tracking are added later, they should be connected to legally required consent or opt-out controls before launch.",
          ],
        },
      ],
    },
    "ai-disclaimer": {
      eyebrow: "Disclaimer",
      title: "AI and Financial Disclaimer",
      intro: "RentMax AI is a screening and reporting tool, not a replacement for professional judgment.",
      sections: [
        {
          title: "AI outputs",
          paragraphs: [
            "AI summaries can be incomplete, outdated, or wrong. They depend on user inputs, available data, and model behavior.",
            "Always verify rent, taxes, insurance, other expenses, financing terms, property facts, and local rules before relying on a report.",
          ],
        },
        {
          title: "No investment advice",
          paragraphs: [
            "RentMax AI does not recommend that you buy, sell, rent, finance, or hold any property. Reports are informational only.",
            "Talk with qualified professionals for legal, tax, accounting, appraisal, lending, inspection, brokerage, or investment advice.",
          ],
        },
      ],
    },
    "refund-policy": {
      eyebrow: "Billing",
      title: "Subscription Cancellation",
      intro: "This policy explains the founder-draft billing rule for RentMax AI subscriptions.",
      sections: [
        {
          title: "Cancel anytime",
          paragraphs: [
            "You can cancel a paid plan so the next payment does not go through. After cancellation, paid access continues through the end of the current billing period.",
            "Cancellation does not automatically delete your account or saved data. Contact contact@rentmaxai.com if you need help with account or data requests.",
          ],
        },
        {
          title: "No refunds for paid periods",
          paragraphs: [
            "Because RentMax AI is a SaaS product with immediate access to analysis features, payments already made are not refundable except where required by law.",
            "If you believe there was a billing mistake, contact contact@rentmaxai.com with your account email and a short description.",
          ],
        },
      ],
    },
  };
  return { ...common, ...(documents[page] || documents.terms) };
}

function LegalPage({ page, onNavigate }) {
  const doc = getLegalDocument(page);
  return (
    <div className="legalPage">
      <section className="legalHero">
        <div className="homeEyebrow">{doc.eyebrow}</div>
        <h2 className="homeTitle">{doc.title}</h2>
        <p className="homeSubtitle">{doc.intro}</p>
        <div className="legalFinePrint">Effective date: {doc.updated}. Last updated: {doc.updated}.</div>
      </section>
      {doc.sections.map((section) => (
        <section key={section.title} className="legalSection">
          <h3>{section.title}</h3>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="legalFinePrint">{paragraph}</p>
          ))}
        </section>
      ))}
      <section className="legalSection">
        <h3>Contact</h3>
        <p className="legalFinePrint">
          Questions, privacy requests, billing questions, cancellation questions, and legal notices may be sent to{" "}
          <a className="inlineLegalLink" href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
        </p>
        <p className="legalFinePrint">
          Also review the{" "}
          {page === "privacy-policy" ? (
            <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>
          ) : (
            <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>
          )}
          .
        </p>
      </section>
    </div>
  );
}

function ChangelogPage() {
  const currentRelease = CHANGELOG_RELEASES[0];

  return (
    <div className="legalPage changelogPage">
      <section className="legalHero">
        <div className="homeEyebrow">Changelog</div>
        <h2 className="homeTitle">Product updates</h2>
        <p className="homeSubtitle">
          Major RentMax AI updates, bug fixes, and technical improvements.
        </p>
        <div className="legalFinePrint">
          Current release: Version {currentRelease.version}. Last updated: {CHANGELOG_UPDATED}.
        </div>
      </section>

      <div className="changelogList">
        {CHANGELOG_RELEASES.map((release) => (
          <article key={release.version} className="legalSection changelogRelease">
            <div className="changelogReleaseHeader">
              <div>
                <div className="homeEyebrow">{release.date}</div>
                <h3>Version {release.version}</h3>
              </div>
              {release.badge && <span className="changelogBadge">{release.badge}</span>}
            </div>
            <h4 className="changelogTitle">{release.title}</h4>
            <p className="legalFinePrint">{release.summary}</p>
            <ul className="changelogItems">
              {release.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

function ComparisonMark({ positive }) {
  return (
    <span
      className={`comparisonMark ${positive ? "isCheck" : "isX"}`}
      aria-label={positive ? "Included" : "Missing"}
    >
      {positive ? "✓" : "×"}
    </span>
  );
}

function Home({ onLaunchRentmax, onShowAuth, isSignedIn, showChecklist, checklistItems, onDismissChecklist, onNavigate }) {
  const onboardingComplete = checklistItems.every((item) => item.done);

  return (
    <div className="marketingPage marketingPageHome">
      <RevealBlock className="marketingHero marketingHeroHome" delay={40} startVisible>
        <div className="marketingHeroGrid">
          <div className="marketingHeroCopy">
            <div className="marketingKicker">Built for small landlords</div>
            <h1 className="marketingTitle">
              RentMax AI helps small landlords price rent and see cash flow.
            </h1>
            <p className="marketingMicrocopy">
              Compare local rent, monthly cash flow, and ROI in one calm workflow.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
                Start Analysis
              </button>
              {!isSignedIn ? (
                <button className="ghostBtn marketingGhostButton" type="button" onClick={onShowAuth}>
                  Log in / Sign up
                </button>
              ) : null}
            </div>
          </div>

          <aside className="marketingHeroAside marketingHeroVisual" aria-label="RentMax AI analysis preview">
            <div className="productPreview marketingHeroPreview">
              <div className="productPreviewTop">
                <div>
                  <div className="productPreviewTitle">Duplex underwriting</div>
                  <div className="productPreviewMeta">Rent, cash flow, ROI</div>
                </div>
                <span className="pillTag heroPreviewStatus">Saved</span>
              </div>
              <div className="productPreviewTabs">
                <span className="productPreviewTab active">Rent</span>
                <span className="productPreviewTab">Cash flow</span>
                <span className="productPreviewTab">ROI</span>
              </div>
              <div className="productPreviewPanel">
                <div className="productPreviewMetric">
                  <div>
                    <div className="productPreviewLabel">Recommended rent</div>
                    <div className="productPreviewMeta">Local band checked</div>
                  </div>
                  <div className="productPreviewValue">$2,450</div>
                </div>
                <div className="rentBandPreview">
                  <div className="rentBandPreviewRow">
                    <span>Low</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentLow" /></span>
                    <strong>$2.2k</strong>
                  </div>
                  <div className="rentBandPreviewRow">
                    <span>Target</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentTarget" /></span>
                    <strong>$2.45k</strong>
                  </div>
                  <div className="rentBandPreviewRow">
                    <span>High</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentHigh" /></span>
                    <strong>$2.7k</strong>
                  </div>
                </div>
                <div className="heroPreviewChart" aria-hidden="true">
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                </div>
              </div>
              <div className="productPreviewFooter">
                <span className="heroPreviewFooterNote">Monthly cash flow</span>
                <span className="heroPreviewDelta">+$425</span>
              </div>
            </div>
          </aside>
        </div>
      </RevealBlock>

      {showChecklist && !onboardingComplete ? (
        <RevealBlock className="marketingSection marketingChecklistSection" delay={90}>
          <div className="marketingSectionHeader marketingSectionHeaderInline">
            <div>
              <div className="marketingSectionEyebrow">Quick start</div>
              <h2 className="marketingSectionTitle">Start with one address and one rent decision.</h2>
            </div>
          </div>
          <div className="marketingChecklistGrid">
            {checklistItems.map((item) => (
              <div
                key={item.id}
                className={`marketingChecklistItem ${item.done ? "isDone" : ""}`.trim()}
              >
                <span className="marketingChecklistMark" aria-hidden="true">{item.done ? "Done" : "Next"}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </RevealBlock>
      ) : null}

      <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Platform workflow</div>
          <h2 className="marketingSectionTitle">From rent signal to portfolio decision.</h2>
          <p className="marketingSectionLead">
            RentMax keeps the core rental workflow compact: market-backed rent, operating assumptions, return metrics, saved reports, and portfolio context.
          </p>
        </div>
        <div className="marketingCardGrid marketingCardGridWide">
          <MarketingCard
            eyebrow="RentMax"
            title="Underwrite with the market in view"
            text="Compare rent bands, expenses, financing, and risk flags without switching tools."
            accent="accent"
          />
          <MarketingCard
            eyebrow="Reports"
            title="Save decisions as clean records"
            text="Keep property assumptions, outputs, notes, and exports organized for later review."
          />
          <MarketingCard
            eyebrow="WealthMax"
            title="Track holdings beside properties"
            text="Bring saved rentals and manual positions into one portfolio dashboard."
            accent="soft"
          />
          <MarketingCard
            eyebrow="Consistency"
            title="Move through one unified interface"
            text="RentMax and WealthMax now share navigation, actions, tabs, tables, and loading states."
          />
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingComparisonSection" delay={135}>
        <div className="marketingSectionHeader marketingSectionHeaderInline marketingComparisonHeader">
          <div>
            <div className="marketingSectionEyebrow">Comparison</div>
            <h2 className="marketingSectionTitle">RentMax vs older tools.</h2>
          </div>
          <p className="marketingSectionLead">
            Built for landlords who want faster rent calls, cleaner reports, and better margins.
          </p>
        </div>
        <div className="marketingComparisonTableWrap">
          <table className="marketingComparisonTable">
            <thead>
              <tr>
                <th scope="col">Capability</th>
                <th scope="col">Older tools</th>
                <th scope="col">RentMax AI</th>
              </tr>
            </thead>
            <tbody>
              {HOMEPAGE_COMPARISON_ROWS.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  <td>
                    <span className="comparisonCell">
                      <ComparisonMark positive={false} />
                      <span>{row.older}</span>
                    </span>
                  </td>
                  <td className="comparisonRentMax">
                    <span className="comparisonCell">
                      <ComparisonMark positive />
                      <span>{row.rentmax}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingSeoSection" delay={142}>
        <div className="marketingSeoGrid">
          {HOMEPAGE_SEO_TOPICS.map((topic) => (
            <article className="marketingSeoCard" key={topic.title}>
              <h2 className="marketingSeoTitle">{topic.title}</h2>
              <p className="marketingSeoText">{topic.text}</p>
            </article>
          ))}
        </div>
        <nav className="marketingInternalLinks" aria-label="RentMax AI public pages">
          <RoutedLink className="marketingTextLink" view="rentmax" onNavigate={onNavigate}>Start a rental analysis</RoutedLink>
          <RoutedLink className="marketingTextLink" view="pricing" onNavigate={onNavigate}>Compare pricing</RoutedLink>
          <RoutedLink className="marketingTextLink" view="contact" onNavigate={onNavigate}>Contact support</RoutedLink>
        </nav>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingFaqSection" delay={146}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">FAQ</div>
          <h2 className="marketingSectionTitle">Rental analysis questions.</h2>
        </div>
        <div className="marketingFaqList">
          {HOMEPAGE_FAQS.map((item) => (
            <article className="marketingFaqItem" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={150}>
        <div className="marketingSectionGrid marketingSectionGridReverse">
          <div className="marketingPanel">
            <div className="marketingPanelEyebrow">Decision model</div>
            <div className="marketingPanelValue">Edit once, read everywhere</div>
            <p className="marketingPanelText">
              Every assumption feeds the same live results, saved-report library, comparison charts, and WealthMax real-estate positions.
            </p>
            <div className="marketingPanelGrid">
              <MarketingMetricCard
                label="Inputs"
                value="Property + financing"
                detail="Core assumptions stay grouped and editable."
                tone="accent"
              />
              <MarketingMetricCard
                label="Outputs"
                value="Cash flow + ROI"
                detail="Important results stay visible while you work."
              />
              <MarketingMetricCard
                label="Portfolio"
                value="Holdings + reports"
                detail="Real estate and market assets share one view."
                tone="soft"
              />
            </div>
          </div>

          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">Why it matters</div>
            <h2 className="marketingSectionTitle">Less spreadsheet friction, more underwriting clarity.</h2>
            <p className="marketingSectionLead">
              The app is built for repeated rental decisions: quick enough for screening, structured enough for saved reports, and dense enough for portfolio review.
            </p>
            <div className="marketingInfoGrid">
              <MarketingCard
                eyebrow="Scan"
                title="Important numbers are easier to compare"
                text="Rent, cash flow, cap rate, DSCR, and cash invested sit in a consistent hierarchy."
              />
              <MarketingCard
                eyebrow="Act"
                title="Primary actions are predictable"
                text="Buttons, tabs, active states, and exports use one interaction pattern across modules."
              />
            </div>
          </div>
        </div>
      </RevealBlock>
    </div>
  );
}

function ReportsPage({ reports, onLoadReport, onDeleteReport, globalSearch, onStartReport, loading }) {
  const [reportsTab, setReportsTab] = useState("library");
  const filteredReports = useMemo(() => {
    const terms = String(globalSearch || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (!terms.length) return reports;
    return reports.filter((report) => {
      const hay = [report.name, report.address, ...(report.tags || [])].map(x => String(x || "")).join(" ").toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [reports, globalSearch]);
  const reportStats = useMemo(() => {
    const rents = [];
    const cashFlows = [];
    const caps = [];
    const cocs = [];
    let positiveCf = 0;
    reports.forEach((report) => {
      if (Number.isFinite(report.rent)) rents.push(report.rent);
      if (Number.isFinite(report.cf)) {
        cashFlows.push(report.cf);
        if (report.cf >= 0) positiveCf += 1;
      }
      if (Number.isFinite(report.cap)) caps.push(report.cap);
      if (Number.isFinite(report.coc)) cocs.push(report.coc);
    });
    const avg = (arr) => (arr.length ? arr.reduce((sum, v) => sum + v, 0) / arr.length : null);
    const median = (arr) => {
      if (!arr.length) return null;
      const sorted = [...arr].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    };
    return {
      avgRent: avg(rents),
      avgCashFlow: avg(cashFlows),
      medianCap: median(caps),
      avgCoc: avg(cocs),
      positiveCfPct: reports.length ? (positiveCf / reports.length) * 100 : 0,
    };
  }, [reports]);
  const comparisonChartData = useMemo(() => {
    const sorted = [...reports].sort((a, b) => (b.rent || 0) - (a.rent || 0));
    return sorted.slice(0, 10).map((report) => {
      const safeName = report.name || "Report";
      return {
        name: safeName.length > 14 ? `${safeName.slice(0, 14)}...` : safeName,
        rent: Math.round(report.rent || 0),
        cashFlow: Math.round(report.cf || 0),
        capRate: report.cap == null ? null : Math.round(report.cap * 100) / 100,
        coc: report.coc == null ? null : Math.round(report.coc * 100) / 100,
        noi: Math.round(report.noi || 0),
      };
    });
  }, [reports]);
  const tooltipStyle = { background: "var(--card)", borderColor: "var(--border)", color: "var(--ink)" };
  const tickStyle = { fill: "var(--ink)", fontSize: 11 };
  if (loading) {
    return (
      <section className="homeGrid" style={{ marginTop: 24 }}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <article key={idx} className="homeCard">
            <div className="skeleton" style={{ height: 18, width: "70%", marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 14, width: "90%", marginBottom: 16 }} />
            <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 12, width: "50%", marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 12, width: "65%" }} />
          </article>
        ))}
      </section>
    );
  }
  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Reports library</div>
          <h2 className="homeTitle">Every report, organized and ready.</h2>
          <p className="homeSubtitle">
            Keep your underwriting clean, formal, and ready to share. Reports are built
            from saved properties and include the full financial story.
          </p>
          <div className="pillRow">
            <span className="pillTag">Saved reports</span>
            <span className="pillTag">Share-ready</span>
            <span className="pillTag">CSV + PDF</span>
            <span className="pillTag">AI summary</span>
          </div>
        </div>
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Total reports</div>
            <div className="homeStatValue">{reports.length}</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Latest update</div>
            <div className="homeStatValue">Saved instantly</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Formats</div>
            <div className="homeStatValue">PDF + CSV</div>
          </div>
        </div>
      </section>

      <div className="homeTabs">
        <button
          className={`homeTab ${reportsTab === "library" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setReportsTab("library")}
        >
          Library
        </button>
        <button
          className={`homeTab ${reportsTab === "insights" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setReportsTab("insights")}
        >
          Portfolio Insights
        </button>
      </div>

      {reportsTab === "insights" ? (
        <section className="card" style={{ marginTop: 18 }}>
          <div className="sectionEyebrow">Portfolio insights</div>
          <h3 className="sectionTitle">Comparisons across your properties</h3>
          <div className="sectionSub">A roll-up view of rent, cash flow, and performance benchmarks.</div>

          {reports.length === 0 ? (
            <div className="limitNote" style={{ marginTop: 12 }}>
              Save a report to unlock portfolio comparisons.
            </div>
          ) : (
            <>
              <div className="analysisCards">
                <div className="analysisCard">
                  <div className="label">Average rent</div>
                  <div className="analysisValue">{reportStats.avgRent == null ? "-" : fmtUSD(reportStats.avgRent)}</div>
                  <div className="analysisHint">Across {reports.length} properties</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Average cash flow</div>
                  <div className="analysisValue">{reportStats.avgCashFlow == null ? "-" : fmtUSD(reportStats.avgCashFlow)}</div>
                  <div className="analysisHint">Monthly average</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Median cap rate</div>
                  <div className="analysisValue">{reportStats.medianCap == null ? "-" : fmtPct(Math.round(reportStats.medianCap * 100) / 100)}</div>
                  <div className="analysisHint">Portfolio midpoint</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Positive cash flow</div>
                  <div className="analysisValue">{reports.length ? `${Math.round(reportStats.positiveCfPct)}%` : "-"}</div>
                  <div className="analysisHint">Share of properties</div>
                </div>
                <div className="analysisCard">
                  <div className="label">Average CoC</div>
                  <div className="analysisValue">{reportStats.avgCoc == null ? "-" : fmtPct(Math.round(reportStats.avgCoc * 100) / 100)}</div>
                  <div className="analysisHint">Annual cash-on-cash</div>
                </div>
              </div>

              {comparisonChartData.length > 0 ? (
                <>
                  <div className="chartGrid" style={{ marginTop: 16 }}>
                    <div className="chartCard">
                      <div className="chartTitle">Rent vs Cash Flow</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="rent" name="Rent" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="cashFlow" name="Cash Flow" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="chartCard">
                      <div className="chartTitle">Cap Rate vs CoC %</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="capRate" name="Cap Rate" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="coc" name="CoC" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="chartGrid" style={{ marginTop: 16 }}>
                    <div className="chartCard">
                      <div className="chartTitle">NOI vs Cash Flow</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={comparisonChartData}>
                          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                          <XAxis dataKey="name" tick={tickStyle} />
                          <YAxis tick={tickStyle} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend wrapperStyle={{ color: "var(--ink)", fontSize: 11 }} />
                          <Bar dataKey="noi" name="NOI" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                          <Bar dataKey="cashFlow" name="Cash Flow" fill="var(--accent-2)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="limitNote" style={{ marginTop: 8 }}>
                    Showing the top 10 reports by rent for charts.
                  </div>
                </>
              ) : (
                <div className="chartEmpty" style={{ marginTop: 16 }}>Add reports to see portfolio charts.</div>
              )}

              <div className="tableWrap" style={{ marginTop: 18 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Report</th>
                      <th>Rent</th>
                      <th>Cash Flow</th>
                      <th>Cap %</th>
                      <th>CoC %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((report) => (
                      <tr key={report.id}>
                        <td style={{ textAlign: "left" }}>
                          <div style={{ fontWeight: 600 }}>{report.name}</div>
                          <div className="limitNote">{report.address || "—"}</div>
                        </td>
                        <td className="mono">{fmtUSD(report.rent)}</td>
                        <td className={`mono ${report.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(report.cf)}</td>
                        <td className="mono">{report.cap == null ? "-" : fmtPct(Math.round(report.cap * 100) / 100)}</td>
                        <td className="mono">{report.coc == null ? "-" : fmtPct(Math.round(report.coc * 100) / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      ) : reports.length === 0 ? (
        <section className="card" style={{ marginTop: 24 }}>
          <EmptyState
            title="No saved analyses yet."
            text="Start an underwriting report, then save it here for comparison, exports, and follow-up."
            actions={[{ label: "Start Analysis", primary: true, onClick: onStartReport }]}
          />
        </section>
      ) : (
        <section className="homeGrid">
          {filteredReports.map((report) => (
            <article key={report.id} className="homeCard">
              <h3 className="homeCardTitle">{report.name}</h3>
              <p className="homeCardText">{report.address || "No address saved yet."}</p>
              {report.tags?.length > 0 && (
                <div className="tagWrap" style={{ marginTop: 8 }}>
                  {report.tags.map((tag) => (
                    <span key={tag} className="tagChip">{tag}</span>
                  ))}
                </div>
              )}
              <div className="reportMeta">
                <div className="reportRow">
                  <span className="label">Rent</span>
                  <span className="mono">{fmtUSD(report.rent)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cash Flow</span>
                  <span className={`mono ${report.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(report.cf)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">NOI</span>
                  <span className="mono">{fmtUSD(report.noi)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cap Rate</span>
                  <span className="mono">{report.cap == null ? "-" : fmtPct(Math.round(report.cap * 100) / 100)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Cash-on-cash</span>
                  <span className="mono">{report.coc == null ? "-" : fmtPct(Math.round(report.coc * 100) / 100)}</span>
                </div>
                <div className="reportRow">
                  <span className="label">Last saved</span>
                  <span className="mono">{report.updatedAt ? formatDate(report.updatedAt, { dateStyle: "medium", timeStyle: "short" }) : "—"}</span>
                </div>
              </div>
              <div className="reportActions">
                <button className="btn btnSecondary" type="button" onClick={() => onLoadReport(report.id)}>Load Report</button>
                <button className="btn btnDanger" type="button" onClick={() => onDeleteReport(report.id)}>Delete</button>
              </div>
            </article>
          ))}
          {filteredReports.length === 0 && (
            <EmptyState
              title="No saved analyses match this search."
              text="Try another search term or start a new analysis."
              actions={[{ label: "Start Analysis", primary: true, onClick: onStartReport }]}
            />
          )}
        </section>
      )}
    </div>
  );
}

function PricingPage({
  onStartPro,
  isSignedIn,
  isPro,
  isPremier,
  isEnterprise,
  onRequireAuth,
  onContactSales,
  onNavigate,
}) {
  const isPaid = isPro || isPremier || isEnterprise;
  const showPricingDetails = false;
  const freeLabel = getPlanLabel(PLAN_IDS.FREE);
  const proLabel = getPlanLabel(PLAN_IDS.PRO);
  const premierLabel = getPlanLabel(PLAN_IDS.PREMIER);
  const enterpriseLabel = getPlanLabel(PLAN_IDS.ENTERPRISE);
  const primaryPlans = PRICING_PAGE_PLAN_IDS.map((planId) => {
    const plan = getPlanDefinition(planId);
    const action = (() => {
      if (planId === PLAN_IDS.FREE) return null;
      if (planId === PLAN_IDS.PRO) {
        return {
          label: isEnterprise ? `You're ${enterpriseLabel}` : isPremier ? `${premierLabel} included` : isPro ? `You're ${proLabel}` : isSignedIn ? `Upgrade to ${proLabel}` : "Sign in to upgrade",
          onClick: isSignedIn ? () => onStartPro(PLAN_IDS.PRO) : () => onRequireAuth(PLAN_IDS.PRO),
          disabled: isPaid,
        };
      }
      return {
        label: isEnterprise ? `You're ${enterpriseLabel}` : isPremier ? `You're ${premierLabel}` : isSignedIn ? `Upgrade to ${premierLabel}` : "Sign in to upgrade",
        onClick: isSignedIn ? () => onStartPro(PLAN_IDS.PREMIER) : () => onRequireAuth(PLAN_IDS.PREMIER),
        disabled: isPremier || isEnterprise,
      };
    })();

    return {
      id: plan.id,
      badge: plan.badge,
      price: plan.displayPrice,
      standardPrice: plan.standardPrice,
      note: plan.priceNote,
      title: plan.title,
      description: plan.description,
      features: getPlanMarketingFeatures(plan.id),
      action,
      accent: plan.accent,
    };
  });

  return (
    <div className="marketingPage marketingPagePricing">
      <RevealBlock className="marketingSection pricingPlansTop" delay={70}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Plans</div>
          <h2 className="marketingSectionTitle">Choose a plan.</h2>
          <p className="marketingSectionLead">
            Launch prices are shown beside estimated standard prices for rental analysis software.
          </p>
        </div>
        <div className="marketingPlans">
          {primaryPlans.map((plan, index) => (
            <RevealBlock
              key={plan.id}
              as="article"
              className={`marketingPlanCard marketingPlanCard-${plan.accent}`.trim()}
              delay={100 + (index * 40)}
            >
              <div className="marketingPlanTop">
                <span className="marketingPlanBadge">{plan.badge}</span>
                <div>
                  {plan.standardPrice ? <div className="marketingPlanStandard">{plan.standardPrice}</div> : null}
                  <div className="marketingPlanPrice">{plan.price}</div>
                </div>
              </div>
              <div className="marketingPlanNote">{plan.standardPrice ? "Launch discount" : plan.note} {plan.standardPrice ? `- ${plan.note}` : ""}</div>
              <h3 className="marketingPlanTitle">{plan.title}</h3>
              <p className="marketingPlanText">{plan.description}</p>
              <ul className="marketingFeatureList">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              {plan.action ? (
                <button
                  className="btn btnPrimary marketingPlanButton"
                  type="button"
                  onClick={plan.action.onClick}
                  disabled={plan.action.disabled}
                >
                  {plan.action.label}
                </button>
              ) : (
                <div className="marketingPlanSpacer" />
              )}
            </RevealBlock>
          ))}
        </div>
        <div className="legalMicrocopy">
          Paid plans renew monthly until canceled. Cancel anytime to stop the next payment; prior paid periods are not refundable except where required by law. Purchasing a subscription means agreeing to the{" "}
          <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>{" "}
          and{" "}
          <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>.
        </div>
      </RevealBlock>

      {showPricingDetails && <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionGrid">
          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">How plans change</div>
            <h2 className="marketingSectionTitle">Upgrade when your workflow starts repeating.</h2>
            <p className="marketingSectionLead">
              {freeLabel} works for occasional checks. {proLabel} is the right fit for regular underwriting. {premierLabel} is for busier landlords who want fewer limits.
            </p>
          </div>
          <div className="marketingInfoGrid">
            <MarketingCard
              eyebrow={freeLabel}
              title="Enough for occasional deal checks"
              text="Use it when you want rent, cash flow, and a saved report without committing to a subscription."
            />
            <MarketingCard
              eyebrow={proLabel}
              title="Best fit for active small landlords"
              text="More runs, cleaner outputs, and a smoother workflow when you are making decisions every month."
              accent="accent"
            />
            <MarketingCard
              eyebrow={premierLabel}
              title="Useful when volume picks up"
              text="Use it when limits get in the way or multiple people need the reports."
              accent="soft"
            />
          </div>
        </div>
      </RevealBlock>}

      {showPricingDetails && <RevealBlock className="marketingCTA" delay={150}>
        <div>
          <div className="marketingSectionEyebrow">{enterpriseLabel}</div>
          <h2 className="marketingCTATitle">Need help rolling this out for a small team?</h2>
          <p className="marketingCTAText">
            {enterpriseLabel} stays available for larger organizations that need onboarding, SLAs, and tailored workflows.
          </p>
        </div>
        <div className="marketingActionRow marketingActionRowCompact">
          <button className="btn btnSecondary marketingSecondaryButton" type="button" onClick={onContactSales}>
            Contact sales
          </button>
        </div>
      </RevealBlock>}
    </div>
  );
}

function InsightsPage({ onLaunchRentmax, onViewPricing }) {
  return (
    <div className="marketingPage">
      <RevealBlock className="marketingHero marketingHeroCompact" delay={40} startVisible>
        <div className="marketingHeroGrid">
          <div className="marketingHeroCopy">
            <div className="marketingKicker">Insights</div>
            <h1 className="marketingTitle">See where rents are moving before you list, renew, or buy.</h1>
            <p className="marketingLead">
              Track rent momentum, pricing gaps, vacancy pressure, and yield risk without getting buried in noisy market data.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
                Start Analysis
              </button>
              <button className="btn btnSecondary marketingSecondaryButton" type="button" onClick={onViewPricing}>
                View Pricing
              </button>
            </div>
          </div>

          <div className="marketingHeroAside">
            <MarketingMetricCard
              label="Rent momentum"
              value="Neighborhood shifts"
              detail="See where rents are firming up or cooling off."
              tone="accent"
            />
            <MarketingMetricCard
              label="Vacancy pressure"
              value="Supply signal"
              detail="Spot softer pockets before they drag your assumptions."
            />
            <MarketingMetricCard
              label="Pricing gap"
              value="Comp check"
              detail="Know when your target sits above or below the market."
              tone="soft"
            />
          </div>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={80}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Signals that matter</div>
          <h2 className="marketingSectionTitle">A cleaner market read for real rental decisions.</h2>
          <p className="marketingSectionLead">
            Instead of crowding every signal into one place, Insights keeps the most useful landlord signals in clear blocks you can scan quickly.
          </p>
        </div>
        <div className="marketingCardGrid marketingCardGridWide">
          <MarketingCard
            eyebrow="Rent momentum"
            title="Watch where rents are drifting"
            text="See month-over-month movement and focus on the submarkets that are actually changing."
            accent="accent"
          />
          <MarketingCard
            eyebrow="Comp gap"
            title="Check your rent against nearby listings"
            text="Compare your target against verified comps before you lock in a number."
          />
          <MarketingCard
            eyebrow="Vacancy pressure"
            title="Catch softer pockets early"
            text="Watch when availability starts climbing so you can price more carefully."
            accent="soft"
          />
          <MarketingCard
            eyebrow="Yield guardrail"
            title="See when returns start thinning out"
            text="Pair market shifts with return pressure so a deal does not look better than it is."
          />
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionGrid">
          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">How to use it</div>
            <h2 className="marketingSectionTitle">Turn a market signal into a pricing decision faster.</h2>
            <p className="marketingSectionLead">
              Use Insights to decide when to lean into rent, when to stay conservative, and when a neighborhood deserves a harder second look.
            </p>
            <div className="marketingChecklist">
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">1</span>
                <p>Check rent movement and vacancy before setting the target rent.</p>
              </div>
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">2</span>
                <p>Compare your assumption to local comps and see whether it is stretching.</p>
              </div>
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">3</span>
                <p>Move into underwriting with a clearer view of rent quality and risk.</p>
              </div>
            </div>
          </div>

          <div className="marketingInfoGrid">
            <MarketingCard
              eyebrow="Pricing"
              title="Raise rent with more confidence"
              text="Push when demand is firm and comps support the move."
              accent="accent"
            />
            <MarketingCard
              eyebrow="Renewals"
              title="Know when to stay disciplined"
              text="Back off when vacancy pressure or pricing gaps tell a different story."
            />
            <MarketingCard
              eyebrow="Acquisitions"
              title="Screen neighborhoods faster"
              text="Spot weak rent support before you spend time underwriting the wrong deal."
              accent="soft"
            />
          </div>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingCTA" delay={150}>
        <div>
          <div className="marketingSectionEyebrow">From signal to action</div>
          <h2 className="marketingCTATitle">Use the market read, then underwrite the deal.</h2>
          <p className="marketingCTAText">
            Insights gives you the market context. RentMax AI turns that context into rent, cash flow, and returns.
          </p>
        </div>
        <div className="marketingActionRow marketingActionRowCompact">
          <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
            Start Analysis
          </button>
        </div>
      </RevealBlock>
    </div>
  );
}

function AccountPage({
  user,
  isPro,
  isPremier,
  isEnterprise,
  accountTab,
  onAccountTabChange,
  billingInfo,
  billingStatus,
  billingError,
  usage,
  onRefreshBilling,
  onOpenPortal,
  portalStatus,
  portalError,
  onContactSupport,
  onNavigate,
  emailVerified,
  onResendVerification,
  locale,
  currency,
  unitSystem,
  onLocaleChange,
  onCurrencyChange,
  onUnitSystemChange,
  theme,
  onThemeChange,
  onShowAuth,
  orgs,
  activeOrgId,
  onChangeOrg,
  onAddOrg,
  passwordNew,
  passwordConfirm,
  onPasswordChange,
  onPasswordConfirmChange,
  onUpdatePassword,
  passwordStatus,
  passwordError,
  profileFirstName,
  profileLastName,
  profileIsDirty,
  onProfileFirstNameChange,
  onProfileLastNameChange,
  onSaveProfile,
  profileStatus,
  profileError,
  twoFactorEnabled,
  mfaStatus,
  mfaError,
  mfaQrCode,
  mfaCode,
  onMfaCodeChange,
  onEnableMfa,
  onVerifyMfa,
  onDisableMfa,
  activeSessions,
  onRevokeSession,
  onSignOutOthers,
  onSignOut,
}) {
  const currentPlanId = getEffectivePlanId({ isEnterprise, isPremier, isPro });
  const isPaid = isPaidPlan(currentPlanId);
  const hasPremier = planHasUnlimitedUsage(currentPlanId);
  const planLabel = getPlanLabel(currentPlanId);
  const enterpriseLabel = getPlanLabel(PLAN_IDS.ENTERPRISE);
  const card = billingInfo?.paymentMethod;
  const subscription = billingInfo?.subscription;
  const billingDate = subscription?.current_period_end
    ? formatDate(new Date(subscription.current_period_end * 1000))
    : null;
  const formattedStatus = subscription?.status
    ? subscription.status
        .toString()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "—";
  const hasOtherSessions = (activeSessions || []).some((session) => !session.current);
  const now = new Date();
  const nextReset = formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 1));
  const exportLimit = getUsageLimit(currentPlanId, "exports");
  const autofillLimit = getUsageLimit(currentPlanId, "autofill");
  const exportsLeft = exportLimit === Infinity ? null : Math.max(0, exportLimit - (usage?.exports || 0));
  const autofillLeft = autofillLimit === Infinity ? null : Math.max(0, autofillLimit - (usage?.autofill || 0));
  const exportPct = exportLimit === Infinity ? 0 : Math.min(100, Math.round(((usage?.exports || 0) / exportLimit) * 100));
  const autofillPct = autofillLimit === Infinity ? 0 : Math.min(100, Math.round(((usage?.autofill || 0) / autofillLimit) * 100));
  if (!user) {
    return (
      <div>
        <section className="homeHero">
          <div className="homeHeroContent">
            <div className="homeEyebrow">Account</div>
            <h2 className="homeTitle">Sign in to use RentMax AI.</h2>
            <p className="homeSubtitle">
              Accounts are required for underwriting, saved reports, exports, billing, and security settings.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onShowAuth}>
                Sign in / Create account
              </button>
              <button className="ghostBtn marketingGhostButton" type="button" onClick={() => onNavigate("pricing")}>
                View Pricing
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }
  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Account</div>
          <h2 className="homeTitle">Manage your plan and billing.</h2>
          <p className="homeSubtitle">
            Update your profile, review billing details, or manage your subscription.
          </p>
        </div>
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Plan</div>
            <div className="homeStatValue">{planLabel}</div>
          </div>
        </div>
      </section>

      <div className="homeTabs">
        <button
          className={`homeTab ${accountTab === "user" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("user")}
        >
          User info
        </button>
        <button
          className={`homeTab ${accountTab === "settings" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("settings")}
        >
          Settings
        </button>
        <button
          className={`homeTab ${accountTab === "security" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("security")}
        >
          Security
        </button>
        <button
          className={`homeTab ${accountTab === "subscription" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => onAccountTabChange("subscription")}
        >
          Subscription
        </button>
      </div>

      {accountTab === "subscription" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Subscription</h3>
            {billingStatus === "loading" ? (
              <div className="accountInfoGrid">
                <div className="accountField">
                  <div className="label">Email</div>
                  <div className="skeleton" style={{ height: 18, width: "80%" }} />
                </div>
              </div>
            ) : billingError ? (
              <>
                <div className="limitNote">{billingError}</div>
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnSecondary" type="button" onClick={onRefreshBilling}>
                    Retry
                  </button>
                  <button className="ghostBtn" type="button" onClick={onContactSupport}>
                    Contact support
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="accountInfoGrid">
                  <div className="accountField">
                    <div className="label">Email</div>
                    <div className="accountValue">{user?.email || "—"}</div>
                  </div>
                  <div className="accountField">
                    <div className="label">Status</div>
                    <div className="accountValue">{formattedStatus}</div>
                  </div>
                </div>
                <div className="reportActions" style={{ marginTop: 14 }}>
                  <button className="btn btnPrimary" type="button" onClick={onOpenPortal} disabled={portalStatus === "loading"}>
                    {portalStatus === "loading" ? "Opening..." : "Manage options"}
                  </button>
                </div>
                <div className="limitNote" style={{ marginTop: 8 }}>
                  Stripe billing portal opens for payment updates, invoices, or cancellation.
                </div>
                <div className="legalMicrocopy">
                  Billing is subject to the <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>.
                </div>
                {portalError && (
                  <div style={{ marginTop: 8 }}>
                    <div className="limitNote">{portalError}</div>
                    <div className="reportActions" style={{ marginTop: 8 }}>
                      <button className="btn btnSecondary" type="button" onClick={onOpenPortal}>
                        Try again
                      </button>
                      <button className="ghostBtn" type="button" onClick={onContactSupport}>
                        Contact support
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Billing details</h3>
            <p className="homeCardText">Card on file</p>
            {billingStatus === "loading" ? (
              <div style={{ display: "grid", gap: 8 }}>
                <div className="skeleton" style={{ height: 16, width: "85%" }} />
                <div className="skeleton" style={{ height: 16, width: "65%" }} />
              </div>
            ) : (
              <>
                <div className="limitNote">
                  {card
                    ? `${card.brand?.toUpperCase?.() || "Card"} •••• ${card.last4} exp ${card.exp_month}/${String(card.exp_year).slice(-2)}`
                    : "No card on file."}
                </div>
                <div className="limitNote">
                  {subscription?.cancel_at_period_end
                    ? `Cancels at period end • ${billingDate || "—"}`
                    : billingDate
                      ? `Next renewal • ${billingDate}`
                      : ""}
                </div>
              </>
            )}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Usage limits</h3>
            {hasPremier ? (
              <>
                <p className="homeCardText">
                  Unlimited exports and autofills on {planLabel}.
                </p>
                <div className="limitNote">Usage still refreshes monthly on {nextReset}.</div>
              </>
            ) : (
              <>
                <div className="row" style={{ paddingTop: 0 }}>
                  <span className="label">Exports</span>
                  <span className="mono">{exportsLeft} left</span>
                </div>
                <div className="usageBar"><div className="usageFill" style={{ width: `${exportPct}%` }} /></div>
                <div className="row" style={{ paddingTop: 10 }}>
                  <span className="label">Autofill runs</span>
                  <span className="mono">{autofillLeft} left</span>
                </div>
                <div className="usageBar"><div className="usageFill" style={{ width: `${autofillPct}%` }} /></div>
                <div className="limitNote" style={{ marginTop: 8 }}>
                  {`${planLabel} plan: ${exportLimit} exports + ${autofillLimit} autofills per month.`} Resets {nextReset}.
                </div>
              </>
            )}
          </article>
        </section>
      ) : accountTab === "user" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Name</h3>
            <div className="contactField">
              <label className="label">First name</label>
              <input
                className="inputSm"
                type="text"
                value={profileFirstName}
                onChange={(e) => onProfileFirstNameChange(e.target.value)}
                placeholder="First name"
              />
            </div>
            <div className="contactField">
              <label className="label">Last name</label>
              <input
                className="inputSm"
                type="text"
                value={profileLastName}
                onChange={(e) => onProfileLastNameChange(e.target.value)}
                placeholder="Last name"
              />
            </div>
            {profileIsDirty && (
              <button className="btn btnPrimary" type="button" onClick={onSaveProfile} disabled={profileStatus === "loading"}>
                {profileStatus === "loading" ? "Saving..." : "Save name"}
              </button>
            )}
            {profileError && <div className="limitNote">{profileError}</div>}
            {profileStatus === "success" && <div className="limitNote">Name updated.</div>}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Email</h3>
            <p className="homeCardText">{user?.email || "—"}</p>
            <div className="limitNote">{emailVerified ? "Email verified." : "Email not verified."}</div>
            {!emailVerified && (
              <button className="btn btnSecondary" type="button" onClick={onResendVerification}>
                Resend verification email
              </button>
            )}
            <div className="reportActions" style={{ marginTop: 12 }}>
              <button className="ghostBtn" type="button" onClick={onSignOut}>Sign out</button>
            </div>
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Password</h3>
            <div className="limitNote">Password changes require email verification.</div>
            <div className="contactField">
              <label className="label">New password</label>
              <input
                className="inputSm"
                type="password"
                value={passwordNew}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            <div className="contactField">
              <label className="label">Confirm password</label>
              <input
                className="inputSm"
                type="password"
                value={passwordConfirm}
                onChange={(e) => onPasswordConfirmChange(e.target.value)}
                placeholder="Re-enter new password"
              />
            </div>
            <button className="btn btnPrimary" type="button" onClick={onUpdatePassword} disabled={passwordStatus === "loading"}>
              {passwordStatus === "loading" ? "Updating..." : "Update password"}
            </button>
            {passwordError && <div className="limitNote">{passwordError}</div>}
            {passwordStatus === "success" && <div className="limitNote">Password updated.</div>}
          </article>
        </section>
      ) : accountTab === "security" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Two-factor authentication</h3>
            <div className="limitNote">
              {twoFactorEnabled ? "2FA is enabled for this account." : "2FA is optional and currently disabled."}
            </div>
            {!twoFactorEnabled ? (
              <button className="btn btnPrimary" type="button" onClick={onEnableMfa} disabled={mfaStatus === "loading"}>
                {mfaStatus === "loading" ? "Preparing..." : "Set up 2FA"}
              </button>
            ) : (
              <button className="btn btnDanger" type="button" onClick={onDisableMfa} disabled={mfaStatus === "loading"}>
                {mfaStatus === "loading" ? "Updating..." : "Disable 2FA"}
              </button>
            )}
            {mfaQrCode && !twoFactorEnabled && (
              <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                <div className="limitNote">Scan the QR in your authenticator app, then enter your one-time code.</div>
                <img
                  src={mfaQrCode.startsWith("data:") ? mfaQrCode : `data:image/svg+xml;utf8,${encodeURIComponent(mfaQrCode)}`}
                  alt="2FA setup QR"
                  style={{ width: 180, height: 180, borderRadius: 12, border: "1px solid var(--border)" }}
                />
                <input
                  className="inputSm"
                  type="text"
                  inputMode="numeric"
                  value={mfaCode}
                  onChange={(e) => onMfaCodeChange(e.target.value)}
                  placeholder="123456"
                  maxLength={6}
                />
                <button className="btn btnPrimary" type="button" onClick={onVerifyMfa} disabled={mfaStatus === "loading"}>
                  {mfaStatus === "loading" ? "Verifying..." : "Verify code"}
                </button>
              </div>
            )}
            {mfaError && <div className="limitNote" style={{ marginTop: 8 }}>{mfaError}</div>}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Active sessions</h3>
            <div className="reportActions">
              <button
                className="btn btnSecondary"
                type="button"
                onClick={onSignOutOthers}
                disabled={!hasOtherSessions}
              >
                Sign out other sessions
              </button>
            </div>
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {(activeSessions || []).length === 0 && (
                <div className="limitNote">No sessions found.</div>
              )}
              {(activeSessions || []).map((session) => (
                <div key={session.id} className="row" style={{ paddingTop: 0 }}>
                  <div>
                    <div className="mono">{session.label || "Unknown OS"}</div>
                    <div className="label">
                      Last active {formatDate(session.lastSeenAt, { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                  </div>
                  {session.current ? (
                    <span className="statusPill statusActive">Current</span>
                  ) : (
                    <button className="btn btnSecondary" type="button" onClick={() => onRevokeSession(session.id)}>
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </article>
        </section>
      ) : (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Preferences</h3>
            <div className="preferencesList">
              <div className="preferenceBox contactField">
              <label className="label">Locale</label>
              <select className="selectSm" value={locale} onChange={(e) => onLocaleChange(e.target.value)}>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="fr-FR">Français</option>
                <option value="de-DE">Deutsch</option>
                <option value="es-ES">Español</option>
                <option value="it-IT">Italiano</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <label className="label">Currency</label>
              <select className="selectSm" value={currency} onChange={(e) => onCurrencyChange(e.target.value)}>
                <option value="USD">USD</option>
                <option value="CAD">CAD</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <label className="label">Area units</label>
              <select className="selectSm" value={unitSystem} onChange={(e) => onUnitSystemChange(e.target.value)}>
                <option value="sqft">Square feet</option>
                <option value="sqm">Square meters</option>
              </select>
            </div>
              <div className="preferenceBox contactField">
              <span className="label">Theme</span>
              <select className="selectSm" value={theme} onChange={(e) => onThemeChange(e.target.value)}>
                <option value="device">Device</option>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
            </div>
          </article>

          {isEnterprise && (
            <article className="homeCard">
              <h3 className="homeCardTitle">{enterpriseLabel} support</h3>
              <ul className="featureList">
                <li><strong>Dedicated onboarding</strong> with rollout planning.</li>
                <li><strong>Bulk report setup</strong> for larger lists.</li>
                <li><strong>Security reviews</strong> and compliance alignment.</li>
                <li><strong>Custom SLAs</strong> and escalation paths.</li>
                <li><strong>Data residency</strong> options for regulated teams.</li>
              </ul>
              <div className="limitNote">Your account team will tailor these settings to your rollout.</div>
            </article>
          )}

        </section>
      )}
    </div>
  );
}

function ContactPage({ onNavigate }) {
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactError, setContactError] = useState("");

  const handleContactSubmit = async () => {
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError("Please complete all fields.");
      setContactStatus("error");
      return;
    }

    setContactStatus("sending");
    setContactError("");
    try {
      const endpoint = `${API_BASE}/api/contact`;
      await requestJson(
        endpoint,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: contactName.trim(),
            email: contactEmail.trim(),
            message: contactMessage.trim(),
          }),
        },
        { retries: 2 }
      );

      setContactStatus("sent");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch (err) {
      setContactStatus("error");
      setContactError(supportMessage(err, "Message failed. Try again."));
    }
  };

  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Contact</div>
          <h2 className="homeTitle">Let's build something together.</h2>
          <p className="homeSubtitle">
            Tell us what you need and we’ll route you to the right person on our team.
          </p>
        </div>
        <div className="contactTopicStack">
          <a className="contactTopicBox" href={`mailto:${SUPPORT_EMAIL}?subject=Support request`}>
            Support
          </a>
          <a className="contactTopicBox" href={`mailto:${PARTNERSHIPS_EMAIL}?subject=Partnership inquiry`}>
            Partnerships
          </a>
          <a className="contactTopicBox" href={`mailto:${LEGAL_EMAIL}?subject=Billing question`}>
            Billing
          </a>
          <a className="contactTopicBox" href={`mailto:${LEGAL_EMAIL}?subject=Legal or privacy request`}>
            Legal / Privacy
          </a>
        </div>
      </section>

      <section className="contactGrid">
        <article className="homeCard contactForm">
          <h3 className="homeCardTitle">Send a message</h3>
          <div className="contactField">
            <label className="label">Name</label>
            <input
              className="inputSm"
              type="text"
              placeholder="Your name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>
          <div className="contactField">
            <label className="label">Email</label>
            <input
              className="inputSm"
              type="email"
              placeholder="you@company.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div className="contactField">
            <label className="label">Message</label>
            <textarea
              className="inputSm"
              rows={5}
              style={{ height: 120, resize: "vertical" }}
              placeholder="Tell us what you need."
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
            />
          </div>
          <button
            className="btn btnPrimary"
            type="button"
            disabled={contactStatus === "sending"}
            onClick={handleContactSubmit}
          >
            {contactStatus === "sending" ? "Sending..." : "Send message"}
          </button>
          <div className="legalMicrocopy">
            We use contact form details to respond to your request. See the{" "}
            <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>.
          </div>
          {contactStatus === "sent" && (
            <div className="limitNote">Message sent. We’ll get back to you soon.</div>
          )}
          {contactStatus === "error" && (
            <div className="limitNote">{contactError || "Message failed. Try again."}</div>
          )}
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Partnerships</h3>
          <p className="homeCardText">
            Interested in data partnerships or co-marketing? Let's build something aligned with your
            pipeline.
          </p>
          <div className="limitNote contactEmailNote">Email {PARTNERSHIPS_EMAIL} with a quick overview and timeline.</div>
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Support</h3>
          <p className="homeCardText">Need help with product questions, app access, or report issues? Email the RentMax AI support inbox.</p>
          <div className="limitNote">Email {SUPPORT_EMAIL} for support.</div>
        </article>
        <article className="homeCard contactInfoCard">
          <h3 className="homeCardTitle">Legal and subscriptions</h3>
          <p className="homeCardText">For subscription, privacy, legal, or important account requests, use the priority contact inbox.</p>
          <div className="limitNote">Email {LEGAL_EMAIL} for legal, privacy, or subscription requests.</div>
        </article>
      </section>
    </div>
  );
}

/* ---------- App ---------- */
export default function App() {
  const normalizeThemePreference = (value) => (value === "dark" || value === "light" || value === "device" ? value : "device");
  const prefersReducedMotion = usePrefersReducedMotion();
  const [view, setView] = useState("home");
  const [accountTab, setAccountTab] = useState("user");
  const [rentmaxTab, setRentmaxTab] = useState("autofill");
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "device";
    const stored = safeStorageGet("rentmax_theme");
    return normalizeThemePreference(stored);
  });
  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const resolvedTheme = theme === "device" ? systemTheme : theme;
  const [locale, setLocale] = useState(() => getPref("rentmax_locale", "en-US"));
  const [currency, setCurrency] = useState(() => getPref("rentmax_currency", "USD"));
  const [unitSystem, setUnitSystem] = useState(() => getPref("rentmax_units", "sqft"));
  const [orgs, setOrgs] = useState(() => {
    if (typeof window === "undefined") return [{ id: "org_main", name: "Main" }];
    try {
      const stored = JSON.parse(safeStorageGet("rentmax_orgs") || "null");
      if (Array.isArray(stored) && stored.length) return stored;
    } catch {}
    return [{ id: "org_main", name: "Main" }];
  });
  const [activeOrgId, setActiveOrgId] = useState(() => getPref("rentmax_active_org", "org_main"));
  const [brandingByOrg, setBrandingByOrg] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_branding") || "{}");
    } catch {
      return {};
    }
  });
  const [orgUsersByOrg, setOrgUsersByOrg] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_org_users") || "{}");
    } catch {
      return {};
    }
  });
  const [isOnline, setIsOnline] = useState(() => (typeof window === "undefined" ? true : window.navigator.onLine));
  const [shareModal, setShareModal] = useState(null);
  const [historyModal, setHistoryModal] = useState(null);
  const [mergeModal, setMergeModal] = useState(null);
  const [trashModal, setTrashModal] = useState(false);
  const [quickAddPanelOpen, setQuickAddPanelOpen] = useState(false);
  const [quickAddForm, setQuickAddForm] = useState({ address: "", beds: "", baths: "", sqft: "", targetRent: "" });
  const [tourStep, setTourStep] = useState(() => {
    if (typeof window === "undefined") return 0;
    return safeStorageGet("rentmax_tour_done") === "1" ? -1 : 0;
  });
  const [showNpsPrompt, setShowNpsPrompt] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_nps_done") !== "1";
  });
  const [npsScore, setNpsScore] = useState(null);
  const [npsComment, setNpsComment] = useState("");
  const [npsStatus, setNpsStatus] = useState("idle");
  const [lastExportSnapshot, setLastExportSnapshot] = useState("");
  const [lastExportAt, setLastExportAt] = useState(null);
  const [exportProgress, setExportProgress] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [undoToast, setUndoToast] = useState(null);
  const shouldShowNps = () => {
    if (typeof window === "undefined") return true;
    return safeStorageGet("rentmax_nps_done") !== "1";
  };
  const [exportTemplate, setExportTemplate] = useState(() => getPref("rentmax_export_template", "lender"));
  const [shareTokens, setShareTokens] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(safeStorageGet("rentmax_share_tokens") || "{}");
    } catch {
      return {};
    }
  });
  const [shareContext, setShareContext] = useState(null);
  const [readOnlyNotice, setReadOnlyNotice] = useState("");
  const [globalSearch, setGlobalSearch] = useState(() => {
    if (typeof window === "undefined") return "";
    return safeStorageGet("rentmax_global_search") || "";
  });
  const [savedSearches, setSavedSearches] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_saved_searches") || "[]");
    } catch {
      return [];
    }
  });
  const [rentmaxMenuOpen, setRentmaxMenuOpen] = useState(false);
  const globalSearchRef = useRef(null);
  const undoTimerRef = useRef(null);
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

  const [autofillStatus, setAutofillStatus] = useState("idle");
  const [autofillError, setAutofillError] = useState("");
  /** @type {[LookupStatus, React.Dispatch<React.SetStateAction<LookupStatus>>]} */
  const [lookupStatus, setLookupStatus] = useState("idle");
  const [lookupError, setLookupError] = useState("");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [manualPropertyData, setManualPropertyData] = useState(EMPTY_MANUAL_PROPERTY_DATA);
  const [lookupStep, setLookupStep] = useState(0);
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [aiSummaryData, setAiSummaryData] = useState(null);
  const [aiSummaryError, setAiSummaryError] = useState("");
  const [autofillMeta, setAutofillMeta] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(!supabase);
  const [guestAnalysisUsed, setGuestAnalysisUsed] = useState(() => safeStorageGet(GUEST_ANALYSIS_KEY) === "1");

  // Keep values as strings (sticky focus lives in Inputs.jsx)
  const [form, setForm] = useState({ ...DEFAULTS });
  const [analysisSnapshot, setAnalysisSnapshot] = useState(null);
  const [analysisGeneratedAt, setAnalysisGeneratedAt] = useState(null);
  const [analysisWarnings, setAnalysisWarnings] = useState([]);
  const [analysisNotice, setAnalysisNotice] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [notesStatus, setNotesStatus] = useState("idle");
  const [attachmentStatus, setAttachmentStatus] = useState("idle");
  const [attachmentError, setAttachmentError] = useState("");

  // Sticky focus (required by Inputs.jsx)
  const [activeField, setActiveField] = useState(null);
  const [selection, setSelection] = useState({ start: null, end: null });
  const guardReadOnly = (message = "This shared report is read-only.") => {
    if (!isReadOnly) return false;
    setReadOnlyNotice(message);
    return true;
  };
  const requireSignedIn = (message = "Create an account or sign in to continue.") => {
    if (user) return false;
    setAuthMode("signin");
    setAuthError(message);
    setShowAuthModal(true);
    return true;
  };
  const requireGuestAnalysisAvailable = () => {
    if (user || !guestAnalysisUsed) return false;
    setAuthMode("signin");
    setAuthError("You used your free guest analysis. Create an account or sign in to generate more reports.");
    setShowAuthModal(true);
    return true;
  };
  const markGuestAnalysisUsed = () => {
    if (user) return;
    setGuestAnalysisUsed(true);
    safeStorageSet(GUEST_ANALYSIS_KEY, "1");
  };
  const setField = (key, value, selStart, selEnd) => {
    if (guardReadOnly()) return;
    setForm((f) => ({ ...f, [key]: value }));
    setActiveField(key);
    const start = typeof selStart === "number" ? selStart : null;
    const end = typeof selEnd === "number" ? selEnd : start;
    setSelection({ start, end });
  };
  const setFieldExternal = (key, value) => {
    if (guardReadOnly()) return;
    setForm((f) => ({ ...f, [key]: value }));
  };
  const clearStickyFocus = () => {
    setActiveField(null);
    setSelection({ start: null, end: null });
  };

  const validViews = ["home", "rentmax", "reports", "insights", "pricing", "contact", "changelog", "account", ...LEGAL_VIEW_IDS];
  const protectedViews = new Set(["reports", "insights"]);
  const normalizePath = (path) => {
    const trimmed = String(path || "").replace(/^\/+|\/+$/g, "");
    if (!trimmed) {
      return { view: "home" };
    }
    if (trimmed === "rentmax-ai" || trimmed === "underwriting") {
      return { view: "rentmax", redirectPath: "/rentmax" };
    }
    if (trimmed === "premium") {
      return { view: "pricing", redirectPath: "/pricing" };
    }

    const [root] = trimmed.split("/");
    if (LEGAL_ROUTE_REDIRECTS[root]) {
      const view = LEGAL_ROUTE_REDIRECTS[root];
      return { view, redirectPath: getViewPath(view) };
    }
    if (root === "home") {
      return { view: "home", redirectPath: "/" };
    }
    if (root === "wealthmax") {
      return { view: "home", redirectPath: "/" };
    }

    return {
      view: validViews.includes(root) ? root : "home",
    };
  };
  const getPathForView = (nextView) => {
    return getViewPath(nextView);
  };
  const getPostAuthRedirectPath = () => {
    if (typeof window === "undefined") return "/rentmax";
    const path = window.location.pathname || "/";
    const search = window.location.search || "";
    if (path === "/auth/callback") return "/rentmax";
    if (path === "/" || path === "/home") return "/rentmax";
    return `${path}${search}`;
  };
  const getAuthCallbackUrl = () => {
    if (typeof window === "undefined") return undefined;
    return `${window.location.origin}/auth/callback`;
  };
  const setPage = (next) => {
    if (!validViews.includes(next)) return;
    if (protectedViews.has(next) && !user) {
      setRentmaxMenuOpen(false);
      setAuthMode("signin");
      setAuthError("Create an account or sign in to use RentMax AI.");
      setShowAuthModal(true);
      return;
    }
    setView(next);
    setRentmaxMenuOpen(false);
    if (typeof window !== "undefined") {
      const nextPath = getPathForView(next);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }
  };
  const addOrg = () => {
    const name = window.prompt("Organization name");
    if (!name) return;
    const id = `org_${Date.now()}`;
    const next = [...orgs, { id, name: name.trim() }];
    setOrgs(next);
    setActiveOrgId(id);
    logEvent("org.create", { id, name: name.trim() });
  };
  const logEvent = () => {};
  const makeTimelineEntry = (type, detail = {}) => ({
    id: generateSecureId(),
    type,
    detail,
    at: new Date().toISOString(),
    actor: user?.email || "account",
  });
  const appendTimeline = (scenario, entry) => {
    const timeline = Array.isArray(scenario?.timeline) ? scenario.timeline : [];
    return [entry, ...timeline].slice(0, 60);
  };
  const addOrgUser = () => {
    const name = window.prompt("User name");
    if (!name) return;
    const email = window.prompt("Email address") || "";
    const role = window.prompt("Role (Admin, Analyst, Viewer)", "Analyst") || "Analyst";
    const entry = {
      id: generateSecureId(),
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || "Analyst",
    };
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      return { ...prev, [activeOrgId]: [entry, ...list] };
    });
    logEvent("org.user.add", { name: entry.name, email: entry.email, role: entry.role });
  };
  const updateOrgUserRole = (id, role) => {
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      const next = list.map((u) => (u.id === id ? { ...u, role } : u));
      return { ...prev, [activeOrgId]: next };
    });
    logEvent("org.user.role", { id, role });
  };
  const removeOrgUser = (id) => {
    const ok = window.confirm("Remove this user from the organization?");
    if (!ok) return;
    setOrgUsersByOrg((prev) => {
      const list = prev[activeOrgId] || [];
      return { ...prev, [activeOrgId]: list.filter((u) => u.id !== id) };
    });
    logEvent("org.user.remove", { id });
  };
  const openShare = (id) => {
    setShareModal({ id, role: "viewer", link: "" });
  };
  const generateShareLink = () => {
    if (!shareModal?.id) return;
    if (typeof window === "undefined" || !window.crypto) {
      console.error("Secure randomness not available for share token.");
      return;
    }
    let token = "";
    if (window.crypto.randomUUID) {
      token = window.crypto.randomUUID();
    } else {
      const arr = new Uint8Array(16);
      window.crypto.getRandomValues(arr);
      token = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
    }
    const entry = { id: shareModal.id, role: shareModal.role, orgId: activeOrgId };
    setShareTokens((prev) => ({ ...prev, [token]: entry }));
    const url = `${window.location.origin}/rentmax?share=${token}`;
    setShareModal((prev) => ({ ...prev, link: url }));
    logEvent("report.share", { id: shareModal.id, role: shareModal.role });
  };
  const addSavedSearch = () => {
    const q = globalSearch.trim();
    if (!q) return;
    if (savedSearches.includes(q)) return;
    setSavedSearches((prev) => [q, ...prev].slice(0, 8));
  };
  const removeSavedSearch = (q) => {
    setSavedSearches((prev) => prev.filter((x) => x !== q));
  };



  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_saved_searches", JSON.stringify(savedSearches));
  }, [savedSearches]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_global_search", globalSearch);
  }, [globalSearch]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_locale", locale);
    window.__rentmax_locale = locale;
  }, [locale]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_currency", currency);
    window.__rentmax_currency = currency;
  }, [currency]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_units", unitSystem);
  }, [unitSystem]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_theme", theme);
  }, [theme]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("theme-dark", "theme-light");
    root.classList.add(resolvedTheme === "dark" ? "theme-dark" : "theme-light");
    return () => {
      root.classList.remove("theme-dark", "theme-light");
    };
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => setSystemTheme(media.matches ? "dark" : "light");
    updateSystemTheme();
    media.addEventListener("change", updateSystemTheme);
    return () => media.removeEventListener("change", updateSystemTheme);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_orgs", JSON.stringify(orgs));
  }, [orgs]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_active_org", activeOrgId);
  }, [activeOrgId]);

  useEffect(() => {
    if (!orgs.find((org) => org.id === activeOrgId)) {
      setActiveOrgId(orgs[0]?.id || "org_main");
    }
  }, [orgs, activeOrgId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_branding", JSON.stringify(brandingByOrg));
  }, [brandingByOrg]);


  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_org_users", JSON.stringify(orgUsersByOrg));
  }, [orgUsersByOrg]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_export_template", exportTemplate);
  }, [exportTemplate]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_share_tokens", JSON.stringify(shareTokens));
  }, [shareTokens]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const seo = getSeoForView(view);
    const robots = NOINDEX_VIEWS.has(view) ? "noindex, nofollow" : "index, follow, max-image-preview:large";

    document.title = seo.title;
    upsertLink("canonical", seo.canonicalUrl);
    upsertMeta("name", "description", seo.description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", seo.title);
    upsertMeta("property", "og:description", seo.description);
    upsertMeta("property", "og:type", seo.type === "website" ? "website" : "article");
    upsertMeta("property", "og:url", seo.canonicalUrl);
    upsertMeta("property", "og:image", seo.imageUrl);
    upsertMeta("property", "og:image:secure_url", seo.imageUrl);
    upsertMeta("property", "og:image:type", "image/png");
    upsertMeta("property", "og:image:width", "1200");
    upsertMeta("property", "og:image:height", "630");
    upsertMeta("property", "og:image:alt", "RentMax AI rental property analysis dashboard preview");
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", seo.title);
    upsertMeta("name", "twitter:description", seo.description);
    upsertMeta("name", "twitter:image", seo.imageUrl);
    upsertMeta("name", "twitter:image:alt", "RentMax AI rental property analysis dashboard preview");
    upsertJsonLd("rentmax-structured-data", buildStructuredData(view, seo));
  }, [view]);

  useEffect(() => {
    if (lookupStatus !== "searching") {
      setLookupStep(0);
      return undefined;
    }
    const interval = window.setInterval(() => {
      setLookupStep((step) => Math.min(LOOKUP_STEPS.length - 1, step + 1));
    }, 3600);
    return () => window.clearInterval(interval);
  }, [lookupStatus]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyPath = () => {
      const next = normalizePath(window.location.pathname);
      setView(next.view);
      if (next.redirectPath && window.location.pathname !== next.redirectPath) {
        window.history.replaceState({}, "", next.redirectPath);
      }
    };
    applyPath();
    window.addEventListener("popstate", applyPath);
    return () => window.removeEventListener("popstate", applyPath);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [prefersReducedMotion, view]);


  useEffect(() => {
    if (!mapboxToken) {
      setAddressSuggestions([]);
      return;
    }
    const query = String(form.address || "").trim();
    if (query.length < 4) {
      setAddressSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          query
        )}.json?access_token=${mapboxToken}&autocomplete=true&types=address&limit=5&country=us`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        const next = features
          .filter(isUsMapboxFeature)
          .map((item) => ({
            id: item?.id,
            label: item?.place_name,
            raw: item,
          }))
          .filter((item) => item.label);
        setAddressSuggestions(next);
      } catch (error) {
        if (error?.name === "AbortError") return;
        setAddressSuggestions([]);
      }
    }, 250);

    return () => {
      controller.abort();
      clearTimeout(handle);
    };
  }, [form.address, mapboxToken]);

  /* ----- Scenarios (save/load/rename/delete/import/export) ----- */
  const [scenarios, setScenarios] = useState([]);
  const [scenarioName, setScenarioName] = useState("Property 1");
  const [selectedId, setSelectedId] = useState("");
  const [scenariosLoaded, setScenariosLoaded] = useState(false);
  const scenariosForOrg = useMemo(() => {
    return scenarios.filter((s) => (s.orgId || "org_main") === activeOrgId && !s.deletedAt);
  }, [scenarios, activeOrgId]);
  const deletedScenariosForOrg = useMemo(() => {
    return scenarios.filter((s) => (s.orgId || "org_main") === activeOrgId && s.deletedAt);
  }, [scenarios, activeOrgId]);
  const selectedScenario = useMemo(() => scenarios.find((s) => s.id === selectedId) || null, [scenarios, selectedId]);
  const orgUsers = useMemo(() => {
    return orgUsersByOrg[activeOrgId] || [];
  }, [orgUsersByOrg, activeOrgId]);
  const activeUserRole = useMemo(() => {
    if (shareContext?.role === "viewer") return "Viewer";
    const email = String(user?.email || "").toLowerCase();
    const member = orgUsers.find((entry) => String(entry?.email || "").toLowerCase() === email);
    if (member?.role) return member.role;
    return user ? "Admin" : "Analyst";
  }, [shareContext?.role, user, orgUsers]);
  const canExport = activeUserRole !== "Viewer";
  const isReadOnly = shareContext?.role === "viewer" || (user && activeUserRole === "Viewer");
  useEffect(() => {
    if (!authChecked) return;
    if (!user) {
      setScenarios([]);
      setScenariosLoaded(true);
      return;
    }
    const arr = loadLS();
    const normalized = Array.isArray(arr)
      ? arr.map((s) => ({
          ...s,
          updatedAt: s.updatedAt || s.createdAt || new Date().toISOString(),
          tags: Array.isArray(s.tags) ? s.tags : [],
          history: Array.isArray(s.history) ? s.history : [],
          notes: typeof s.notes === "string" ? s.notes : "",
          attachments: Array.isArray(s.attachments) ? s.attachments : [],
          timeline: Array.isArray(s.timeline) ? s.timeline : [],
          propertyMeta: s.propertyMeta || null,
          aiSummary: typeof s.aiSummary === "string" ? s.aiSummary : "",
          aiSummaryData: s.aiSummaryData || null,
          deletedAt: s.deletedAt || null,
          deletedBy: s.deletedBy || "",
          orgId: s.orgId || activeOrgId,
        }))
      : [];
    setScenarios(normalized);
    setScenariosLoaded(true);
  }, [authChecked, user?.id]);

  useEffect(() => {
    if (selectedId && scenariosForOrg.some((s) => s.id === selectedId)) return;
    setSelectedId(scenariosForOrg[0]?.id || "");
  }, [scenariosForOrg, selectedId]);

  useEffect(() => {
    const scenario = scenarios.find((s) => s.id === selectedId);
    setNotesDraft(scenario?.notes || "");
    setNotesStatus("idle");
  }, [selectedId, scenarios]);

  useEffect(() => {
    if (lastSavedSnapshot) return;
    setLastSavedSnapshot(JSON.stringify(form));
  }, []);

  const [authMode, setAuthMode] = useState("signin");
  const [authFirstName, setAuthFirstName] = useState("");
  const [authLastName, setAuthLastName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [authStatus, setAuthStatus] = useState("idle");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const googleButtonRef = useRef(null);
  const [cloudStatus, setCloudStatus] = useState("idle");
  const [cloudError, setCloudError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [reportActionsMenuOpen, setReportActionsMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const [showPremiumBanner, setShowPremiumBanner] = useState(false);
  const [showChecklist, setShowChecklist] = useState(() => {
    return true;
  });
  const [compareEver, setCompareEver] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_compare_used") === "1";
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (compareEver) {
      safeStorageSet("rentmax_compare_used", "1");
    }
  }, [compareEver]);
  const [usageTick, setUsageTick] = useState(0);
  const [proStatusNote, setProStatusNote] = useState("");
  const [billingInfo, setBillingInfo] = useState(null);
  const [billingStatus, setBillingStatus] = useState("idle");
  const [billingError, setBillingError] = useState("");
  const [portalStatus, setPortalStatus] = useState("idle");
  const [portalError, setPortalError] = useState("");
  const [passwordNew, setPasswordNew] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("idle");
  const [passwordError, setPasswordError] = useState("");
  const [profileFirstName, setProfileFirstName] = useState("");
  const [profileLastName, setProfileLastName] = useState("");
  const [profileSavedName, setProfileSavedName] = useState({ first: "", last: "" });
  const [profileStatus, setProfileStatus] = useState("idle");
  const [profileError, setProfileError] = useState("");
  const [mfaStatus, setMfaStatus] = useState("idle");
  const [mfaError, setMfaError] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    return safeStorageGet("rentmax_2fa_enabled") === "1";
  });
  const [activeSessions, setActiveSessions] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_active_sessions") || "[]");
    } catch {
      return [];
    }
  });
  const getOrCreateSessionId = () => {
    if (typeof window === "undefined") return "";
    const existing = safeStorageGet("rentmax_session_id");
    if (existing) return existing;
    const next = generateSecureId("sess");
    safeStorageSet("rentmax_session_id", next);
    return next;
  };
  const upsertCurrentSession = () => {
    if (typeof window === "undefined") return;
    const currentId = getOrCreateSessionId();
    const label = getSessionLabel();
    const lastSeenAt = new Date().toISOString();
    setActiveSessions((prev) => {
      const filtered = Array.isArray(prev) ? prev.filter((item) => item.id !== currentId) : [];
      const next = [
        {
          id: currentId,
          label,
          lastSeenAt,
          current: true,
        },
        ...filtered.map((item) => ({ ...item, current: false })),
      ];
      return next.slice(0, 12);
    });
  };

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }
    // Check initial session (this parses the URL hash from OAuth redirects)
    supabase.auth.getSession()
      .then(({ data }) => {
        setUser(data?.session?.user || null);
      })
      .catch((error) => {
        console.error("Supabase session check failed:", error);
      })
      .finally(() => {
        setAuthChecked(true);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setAuthChecked(true);
    });
    return () => data.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      setShowAuthModal(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authChecked || user) return;
    if (!protectedViews.has(view)) return;
    setAuthMode("signin");
    setAuthError("Create an account or sign in to use RentMax AI.");
    setShowAuthModal(true);
    setView("home");
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.history.replaceState({}, "", "/");
    }
  }, [authChecked, user, view]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_active_sessions", JSON.stringify(activeSessions));
  }, [activeSessions]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!user) return;
    upsertCurrentSession();
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!user) return;
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        upsertCurrentSession();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    const interval = window.setInterval(() => {
      upsertCurrentSession();
    }, 60000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(interval);
    };
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (twoFactorEnabled) safeStorageSet("rentmax_2fa_enabled", "1");
    else safeStorageRemove("rentmax_2fa_enabled");
  }, [twoFactorEnabled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (tourStep === -1) safeStorageSet("rentmax_tour_done", "1");
  }, [tourStep]);

  useEffect(() => {
    setBillingInfo(null);
    setBillingStatus("idle");
    setBillingError("");
    setPortalStatus("idle");
    setPortalError("");
  }, [user?.id]);

  useEffect(() => {
    if (!user || !activeOrgId) return;
    setOrgUsersByOrg((prev) => {
      const current = prev[activeOrgId];
      if (Array.isArray(current) && current.length) return prev;
      const meta = user?.user_metadata || {};
      const fallbackName = user?.email ? user.email.split("@")[0] : "Owner";
      const name = meta.full_name || `${meta.first_name || ""} ${meta.last_name || ""}`.trim() || fallbackName;
      const entry = { id: user.id || `user_${Date.now()}`, name, email: user.email || "", role: "Admin" };
      return { ...prev, [activeOrgId]: [entry] };
    });
  }, [user, activeOrgId]);

  useEffect(() => {
    if (!user) {
      setProfileFirstName("");
      setProfileLastName("");
      setProfileSavedName({ first: "", last: "" });
      setProfileStatus("idle");
      setProfileError("");
      return;
    }
    const meta = user?.user_metadata || {};
    let nextFirst = meta.first_name || "";
    let nextLast = meta.last_name || "";
    if (!nextFirst && !nextLast && meta.full_name) {
      const parts = String(meta.full_name).trim().split(" ");
      nextFirst = parts.shift() || "";
      nextLast = parts.join(" ");
    }
    setProfileFirstName(nextFirst);
    setProfileLastName(nextLast);
    setProfileSavedName({ first: nextFirst, last: nextLast });
    setProfileStatus("idle");
    setProfileError("");
  }, [user]);

  useEffect(() => {
    if (!user) {
      setTwoFactorEnabled(false);
      setMfaFactorId("");
      setMfaQrCode("");
      setMfaCode("");
      setMfaStatus("idle");
      setMfaError("");
      return;
    }
    if (view !== "account" || accountTab !== "security") return;
    refreshMfaState();
  }, [user, view, accountTab]);

  useEffect(() => {
    if (!showAuthModal) {
      setAuthError("");
      setAuthInfo("");
      setShowResendVerification(false);
      return;
    }
    setAuthMode("signin");
    setAuthInfo("");
    setShowResendVerification(false);
  }, [showAuthModal]);

  useEffect(() => {
    if (authMode !== "signin") {
      setShowResendVerification(false);
    }
  }, [authMode]);

  const activeBillingPlan = useMemo(() => {
    if (!user) return PLAN_IDS.FREE;
    const subscription = billingInfo?.subscription;
    const status = subscription?.status || null;
    const active = status && ["active", "trialing", "past_due"].includes(status);
    if (active) {
      return normalizePlanId(subscription?.plan, PLAN_IDS.FREE);
    }
    return PLAN_IDS.FREE;
  }, [user, billingInfo]);

  const isEnterprise = useMemo(() => {
    return activeBillingPlan === PLAN_IDS.ENTERPRISE;
  }, [activeBillingPlan]);

  const isPremier = useMemo(() => {
    if (isEnterprise) return false;
    return activeBillingPlan === PLAN_IDS.PREMIER;
  }, [activeBillingPlan, isEnterprise]);

  const isPro = useMemo(() => {
    if (isEnterprise || isPremier) return false;
    return activeBillingPlan === PLAN_IDS.PRO;
  }, [activeBillingPlan, isEnterprise, isPremier]);

  const currentPlanId = getEffectivePlanId({ isEnterprise, isPremier, isPro });
  const isPaid = isPaidPlan(currentPlanId);
  const hasPremier = planHasUnlimitedUsage(currentPlanId);
  const planLabel = getPlanLabel(currentPlanId);
  const proPlanLabel = getPlanLabel(PLAN_IDS.PRO);
  const premierPlanLabel = getPlanLabel(PLAN_IDS.PREMIER);
  const nextUpgradePlanLabel = currentPlanId === PLAN_IDS.PRO ? premierPlanLabel : proPlanLabel;
  const autofillLimitReachedMessage = currentPlanId === PLAN_IDS.PRO
    ? `Autofill limit reached. Upgrade to ${nextUpgradePlanLabel} for unlimited runs.`
    : `Autofill limit reached. Upgrade to ${nextUpgradePlanLabel} for more.`;
  const exportLimitReachedMessage = currentPlanId === PLAN_IDS.PRO
    ? `${planLabel} export limit reached. Upgrade to ${nextUpgradePlanLabel} for unlimited exports.`
    : `${planLabel} export limit reached. Upgrade to ${nextUpgradePlanLabel} for more exports.`;

  const clearLocalPlans = () => {
    if (typeof window === "undefined") return;
    Object.values(PLAN_LOCAL_STORAGE_KEYS).forEach((key) => safeStorageRemove(key));
    setUsageTick((t) => t + 1);
  };

  const markPlan = async (planId) => {
    const normalizedPlanId = normalizePlanId(planId);
    if (typeof window !== "undefined") {
      Object.values(PLAN_LOCAL_STORAGE_KEYS).forEach((key) => safeStorageRemove(key));
    }
    setUsageTick((t) => t + 1);
    setShowPremiumBanner(false);
  };

  const usageKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `rentmax_usage_${now.getFullYear()}-${month}`;
  };
  const readUsage = () => {
    if (typeof window === "undefined") return { exports: 0, autofill: 0 };
    try {
      const raw = safeStorageGet(usageKey());
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        exports: Number(parsed.exports) || 0,
        autofill: Number(parsed.autofill) || 0,
      };
    } catch {
      return { exports: 0, autofill: 0 };
    }
  };
  const writeUsage = (next) => {
    if (typeof window === "undefined") return;
    safeStorageSet(usageKey(), JSON.stringify(next));
    setUsageTick((t) => t + 1);
  };
  const usage = useMemo(() => readUsage(), [usageTick]);

  const canUseUsage = (field, limit, onBlocked) => {
    if (limit === Infinity) return true;
    const current = readUsage();
    if (current[field] >= limit) {
      if (onBlocked) onBlocked();
      if (user) setShowPremiumBanner(true);
      return false;
    }
    return true;
  };
  const incrementUsage = (field, limit) => {
    if (limit === Infinity) return;
    const current = readUsage();
    const next = { ...current, [field]: current[field] + 1 };
    writeUsage(next);
  };
  const consumeUsage = (field, limit, onBlocked) => {
    const ok = canUseUsage(field, limit, onBlocked);
    if (!ok) return false;
    incrementUsage(field, limit);
    return true;
  };

  const startJob = (type, label, meta = {}) => {
    const id = generateSecureId();
    const entry = {
      id,
      type,
      label,
      status: "running",
      progress: 0,
      startedAt: new Date().toISOString(),
      meta,
    };
    setJobs((prev) => [entry, ...prev].slice(0, 8));
    return id;
  };
  const updateJob = (id, patch) => {
    setJobs((prev) => prev.map((job) => (job.id === id ? { ...job, ...patch } : job)));
  };
  const finishJob = (id, status = "completed") => {
    updateJob(id, { status, progress: 100, finishedAt: new Date().toISOString() });
    setTimeout(() => {
      setJobs((prev) => prev.filter((job) => job.id !== id));
    }, 6000);
  };
  const startExportProgress = (label) => {
    const id = generateSecureId();
    setExportProgress({ id, label, pct: 8 });
    const t1 = setTimeout(() => setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 45 } : prev)), 200);
    const t2 = setTimeout(() => setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 75 } : prev)), 550);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      setExportProgress((prev) => (prev?.id === id ? { ...prev, pct: 100 } : prev));
      setTimeout(() => {
        setExportProgress((prev) => (prev?.id === id ? null : prev));
      }, 900);
    };
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = safeSessionGet("rentmax_dismissed_login_prompt");
    if (dismissed || user) return;
    const timer = window.setTimeout(() => {
      const dismissedNow = safeSessionGet("rentmax_dismissed_login_prompt");
      if (!dismissedNow && !user) setShowAuthModal(true);
    }, 60000);
    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = safeSessionGet("rentmax_dismissed_premium_banner");
    if (dismissed || hasPremier || !user || view === "pricing") return;
    const timer = window.setTimeout(() => {
      if (!hasPremier && user && view !== "pricing") setShowPremiumBanner(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [hasPremier, user, view]);

  useEffect(() => {
    if (hasPremier || !user || view === "pricing") setShowPremiumBanner(false);
  }, [hasPremier, user, view]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "error") {
      const message = safeStorageGet(AUTH_ERROR_KEY)
        || "Google sign-in could not be completed. Check the Supabase redirect URL settings and try again.";
      safeStorageRemove(AUTH_ERROR_KEY);
      setAuthMode("signin");
      setAuthError(message);
      setShowAuthModal(true);
      params.delete("auth");
      const next = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
      return;
    }
    if (params.get("account") !== "1") return;
    setPage("account");
    params.delete("account");
    const next = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, []);

  useEffect(() => {
    if (view !== "account") return;
    setAccountTab(user ? "user" : "settings");
  }, [view, user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get("checkout");
    const legacyPaid = params.get("paid") === "1";
    if (checkoutStatus !== "success" && checkoutStatus !== "canceled" && !legacyPaid) return;

    const cleanupCheckoutParams = () => {
      params.delete("paid");
      params.delete("tier");
      params.delete("checkout");
      params.delete("session_id");
      const next = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
    };

    if (checkoutStatus === "canceled") {
      setProStatusNote("Checkout canceled. No plan changes were made.");
      cleanupCheckoutParams();
      return;
    }

    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to refresh your billing status.");
      return;
    }

    setPage("account");
    setAccountTab("subscription");
    setProStatusNote("Checkout complete. Refreshing your billing status.");
    loadBillingInfo().then((refreshed) => {
      setProStatusNote(refreshed ? "Checkout complete. Billing status refreshed." : "Checkout complete. Billing status did not refresh yet.");
      cleanupCheckoutParams();
    });
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!scenariosLoaded) return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("share");
    if (!token) return;
    const entry = shareTokens[token];
    if (!entry) return;
    setShareContext(entry);
    if (entry.orgId) setActiveOrgId(entry.orgId);
    setPage("rentmax");
    loadScenario(entry.id);
    params.delete("share");
    const next = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, [shareTokens, scenariosLoaded]);

  useEffect(() => {
    if (!isReadOnly) setReadOnlyNotice("");
  }, [isReadOnly]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/auth/callback") return;
    if (!supabase) return;
    const completeOAuthCallback = async () => {
      const fail = (message) => {
        safeStorageSet(AUTH_ERROR_KEY, message || "Google sign-in could not be completed.");
        window.location.replace("/?auth=error");
      };
      const waitForSession = async () => {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          if (data?.session?.user) return data.session;
          await new Promise((resolve) => window.setTimeout(resolve, 250));
        }
        return null;
      };

      try {
        const queryParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const authError = queryParams.get("error_description")
          || hashParams.get("error_description")
          || queryParams.get("error")
          || hashParams.get("error");
        if (authError) {
          fail(authError);
          return;
        }

        const code = queryParams.get("code");
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        if (code && typeof supabase.auth.exchangeCodeForSession === "function") {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken && typeof supabase.auth.setSession === "function") {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        }

        const session = await waitForSession();
        if (!session) {
          fail(`Google sign-in returned to RentMax, but no session was created. Add ${getAuthCallbackUrl()} to Supabase Auth redirect URLs and try again.`);
          return;
        }

        const redirectPath = safeStorageGet(AUTH_REDIRECT_PATH_KEY) || "/rentmax";
        safeStorageRemove(AUTH_REDIRECT_PATH_KEY);
        window.location.replace(redirectPath.startsWith("/") ? redirectPath : "/rentmax");
      } catch (error) {
        fail(getSupabaseAuthErrorMessage(error));
      }
    };
    completeOAuthCallback();
  }, []);

  useEffect(() => {
    if (!user) return;
    if (billingStatus !== "idle" || billingInfo) return;
    loadBillingInfo();
  }, [user?.id, billingStatus, billingInfo]);

  useEffect(() => {
    if (view !== "account") return;
    if (!user) return;
    if (accountTab !== "subscription") return;
    if (billingStatus !== "idle" || billingInfo) return;
    loadBillingInfo();
  }, [view, user, accountTab, billingStatus, billingInfo]);

  useEffect(() => {
    if (isEnterprise && view === "pricing") {
      setPage("account");
    }
  }, [isEnterprise, view]);

  const handleGoogleCredential = async (response) => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    const token = response?.credential;
    if (!token) {
      setAuthError("Google did not return an ID token. Try again.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    if (typeof window !== "undefined") {
      safeStorageSet(AUTH_REDIRECT_PATH_KEY, getPostAuthRedirectPath());
    }
    try {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token,
      });
      if (error) setAuthError(getSupabaseAuthErrorMessage(error));
      else {
        setAuthInfo("");
        setShowAuthModal(false);
      }
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  useEffect(() => {
    if (!showAuthModal || user) return undefined;
    const target = googleButtonRef.current;
    if (!target) return undefined;

    target.innerHTML = "";
    if (!GOOGLE_CLIENT_ID) return undefined;

    let canceled = false;
    loadGoogleIdentityScript()
      .then((google) => {
        if (canceled || !google?.accounts?.id || !googleButtonRef.current) return;
        const buttonTarget = googleButtonRef.current;
        const width = Math.max(200, Math.min(400, Math.round(buttonTarget.getBoundingClientRect().width || 360)));
        buttonTarget.innerHTML = "";
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
          ux_mode: "popup",
        });
        google.accounts.id.renderButton(buttonTarget, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: authMode === "signup" ? "signup_with" : "continue_with",
          shape: "rectangular",
          logo_alignment: "left",
          width,
        });
      })
      .catch((error) => {
        if (!canceled) {
          setAuthError(error?.message || "Google sign-in failed to load.");
        }
      });

    return () => {
      canceled = true;
      if (target) target.innerHTML = "";
    };
  }, [showAuthModal, user, authMode]);

  const signInWithEmail = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: authPassword,
      });
      if (error) setAuthError(getSupabaseAuthErrorMessage(error));
      else {
        setAuthInfo("");
        setShowAuthModal(false);
      }
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const signInWithMagicLink = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim()) {
      setAuthError("Enter your email first.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    setShowResendVerification(false);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: authEmail.trim(),
        options: {
          emailRedirectTo: getAuthCallbackUrl(),
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      setAuthInfo("Sign-in link sent. Check your inbox to continue.");
      setShowResendVerification(true);
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const signUpWithEmail = async () => {
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password.");
      return;
    }
    if (authPassword.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    const first = authFirstName.trim();
    const last = authLastName.trim();
    try {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password: authPassword,
        options: {
          data: {
            first_name: first || undefined,
            last_name: last || undefined,
            full_name: (first || last) ? `${first} ${last}`.trim() : undefined,
          },
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      if (!data?.session) {
        setAuthMode("signin");
        setAuthInfo("Verification email sent. Confirm your email before signing in.");
        return;
      }
      setShowAuthModal(false);
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };

  const resendVerificationEmail = async (emailArg) => {
    const email = String(emailArg || authEmail || user?.email || "").trim();
    if (!supabase) {
      setAuthError(supabaseConfigError || "Supabase is not configured.");
      return;
    }
    if (!email) {
      setAuthError("Enter your email first.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthInfo("");
    try {
      const resendFn = supabase.auth?.resend;
      if (typeof resendFn !== "function") {
        setAuthError("Verification resend is unavailable.");
        return;
      }
      const { error } = await resendFn({
        type: "signup",
        email,
        options: {
          emailRedirectTo: getAuthCallbackUrl(),
        },
      });
      if (error) {
        setAuthError(getSupabaseAuthErrorMessage(error));
        return;
      }
      setAuthInfo("Verification email resent.");
    } catch (error) {
      setAuthError(getSupabaseAuthErrorMessage(error));
    } finally {
      setAuthStatus("idle");
    }
  };


  const signOut = async () => {
    if (!supabase) return;
    const currentId =
      typeof window !== "undefined" ? safeStorageGet("rentmax_session_id") : null;
    await supabase.auth.signOut();
    if (currentId) {
      setActiveSessions((prev) => prev.filter((session) => session.id !== currentId));
    }
    clearLocalPlans();
  };

  const revokeSession = (sessionId) => {
    if (!sessionId) return;
    const ok = window.confirm("Revoke this session?");
    if (!ok) return;
    setActiveSessions((prev) => prev.filter((session) => session.id !== sessionId));
  };

  const signOutOtherSessions = async () => {
    const ok = window.confirm("Sign out all other sessions?");
    if (!ok) return;
    const currentId =
      typeof window !== "undefined" ? safeStorageGet("rentmax_session_id") : null;
    setActiveSessions((prev) => prev.filter((session) => session.id === currentId));
    const signOutFn = supabase?.auth?.signOut;
    if (typeof signOutFn === "function") {
      try {
        await signOutFn({ scope: "others" });
      } catch {}
    }
  };

  const refreshMfaState = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.listFactors !== "function") return;
    const { data, error } = await mfaApi.listFactors();
    if (error) return;
    const all = Array.isArray(data?.all) ? data.all : [];
    const totp = Array.isArray(data?.totp) ? data.totp : [];
    const factors = [...all, ...totp];
    const verified = factors.find((item) => item.status === "verified");
    setTwoFactorEnabled(Boolean(verified));
    setMfaFactorId(verified?.id || factors[0]?.id || "");
  };

  const enableMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.enroll !== "function") {
      setMfaError("MFA is unavailable in this environment.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    setMfaQrCode("");
    try {
      const { data, error } = await mfaApi.enroll({
        factorType: "totp",
        friendlyName: "RentMax AI Authenticator",
      });
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to start 2FA setup.");
        return;
      }
      setMfaFactorId(data?.id || "");
      setMfaQrCode(data?.totp?.qr_code || data?.totp?.uri || "");
      setMfaStatus("idle");
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to start 2FA setup.");
    }
  };

  const verifyMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi) {
      setMfaError("MFA is unavailable in this environment.");
      return;
    }
    if (!mfaFactorId || !mfaCode.trim()) {
      setMfaError("Enter the 6-digit code to verify.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    try {
      let error = null;
      if (typeof mfaApi.challengeAndVerify === "function") {
        const res = await mfaApi.challengeAndVerify({
          factorId: mfaFactorId,
          code: mfaCode.trim(),
        });
        error = res?.error || null;
      } else if (typeof mfaApi.challenge === "function" && typeof mfaApi.verify === "function") {
        const challenge = await mfaApi.challenge({ factorId: mfaFactorId });
        if (challenge?.error) {
          error = challenge.error;
        } else {
          const verifyRes = await mfaApi.verify({
            factorId: mfaFactorId,
            challengeId: challenge?.data?.id,
            code: mfaCode.trim(),
          });
          error = verifyRes?.error || null;
        }
      } else {
        error = { message: "MFA verification methods are unavailable." };
      }
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to verify 2FA.");
        return;
      }
      setMfaStatus("success");
      setMfaCode("");
      setTwoFactorEnabled(true);
      await refreshMfaState();
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to verify 2FA.");
    }
  };

  const disableMfa = async () => {
    const mfaApi = supabase?.auth?.mfa;
    if (!mfaApi || typeof mfaApi.unenroll !== "function") {
      setTwoFactorEnabled(false);
      setMfaQrCode("");
      setMfaCode("");
      return;
    }
    if (!mfaFactorId) {
      setMfaError("No factor to disable.");
      return;
    }
    setMfaStatus("loading");
    setMfaError("");
    try {
      const { error } = await mfaApi.unenroll({ factorId: mfaFactorId });
      if (error) {
        setMfaStatus("error");
        setMfaError(error.message || "Unable to disable 2FA.");
        return;
      }
      setTwoFactorEnabled(false);
      setMfaFactorId("");
      setMfaQrCode("");
      setMfaCode("");
      setMfaStatus("success");
    } catch (error) {
      setMfaStatus("error");
      setMfaError(error?.message || "Unable to disable 2FA.");
    }
  };

  const loadBillingInfo = async () => {
    if (!user) return;
    setBillingStatus("loading");
    setBillingError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/billing-info`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ email: user.email, userId: user.id }),
        },
        { retries: 2, cacheKey: `billing:${user.id}`, cacheTtlMs: 30000 }
      );
      setBillingInfo(data);
      logEvent("billing.info", { status: data?.subscription?.status || "unknown" });
      const status = data?.subscription?.status || null;
      const active = status && ["active", "trialing", "past_due"].includes(status);
      const planFromStripe = data?.subscription?.plan || null;
      if (!active) {
        clearLocalPlans();
      } else if (planFromStripe && supabase && user) {
        await markPlan(planFromStripe);
      }
      setBillingStatus("idle");
      return true;
    } catch (err) {
      setBillingStatus("error");
      const message = supportMessage(err, "Unable to load billing info.");
      setBillingError(message);
      logEvent("billing.error", { error: message });
      return false;
    }
  };

  const openBillingPortal = async () => {
    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to manage billing.");
      return;
    }
    setPortalStatus("loading");
    setPortalError("");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/create-portal-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ email: user.email, userId: user.id }),
        },
        { retries: 2 }
      );
      if (data?.url) {
        logEvent("billing.portal.open", {});
        window.location.href = data.url;
      } else {
        throw new Error("Unable to open billing portal.");
      }
      setPortalStatus("idle");
    } catch (err) {
      setPortalStatus("error");
      const message = supportMessage(err, "Unable to open billing portal.");
      setPortalError(message);
      logEvent("billing.portal.error", { error: message });
    }
  };

  const updatePassword = async () => {
    if (!supabase || !user) {
      setPasswordError("Sign in to update your password.");
      return;
    }
    if (!passwordNew || passwordNew.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }
    if (passwordNew !== passwordConfirm) {
      setPasswordError("Passwords do not match.");
      return;
    }
    setPasswordStatus("loading");
    setPasswordError("");
    const { error } = await supabase.auth.updateUser({ password: passwordNew });
    if (error) {
      setPasswordStatus("error");
      setPasswordError(error.message);
      return;
    }
    setPasswordStatus("success");
    setPasswordNew("");
    setPasswordConfirm("");
  };

  const updateProfile = async () => {
    if (!supabase || !user) {
      setProfileError("Sign in to update your profile.");
      return;
    }
    if (!profileFirstName.trim() || !profileLastName.trim()) {
      setProfileError("Enter your first and last name.");
      return;
    }
    setProfileStatus("loading");
    setProfileError("");
    const first = profileFirstName.trim();
    const last = profileLastName.trim();
    const { error } = await supabase.auth.updateUser({
      data: {
        first_name: first,
        last_name: last,
        full_name: `${first} ${last}`.trim(),
      },
    });
    if (error) {
      setProfileStatus("error");
      setProfileError(error.message);
      return;
    }
    setProfileSavedName({ first, last });
    setProfileStatus("success");
  };

  const syncToCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to sync.");
      return;
    }
    const jobId = startJob("sync", "Sync to cloud", { count: scenarios.length });
    setCloudStatus("loading");
    setCloudError("");
    const payload = scenarios.map((s) => ({
      user_id: user.id,
      scenario_id: s.id,
      name: s.name,
      values: s.values,
      created_at: s.createdAt,
      updated_at: new Date().toISOString(),
      tags: Array.isArray(s.tags) ? s.tags : [],
      history: Array.isArray(s.history) ? s.history : [],
      org_id: s.orgId || activeOrgId,
    }));
    const { error } = await supabase
      .from("rentmax_scenarios")
      .upsert(payload, { onConflict: "user_id,scenario_id" });
    setCloudStatus("idle");
    if (error) {
      setCloudError(error.message);
      finishJob(jobId, "error");
      return;
    }
    finishJob(jobId);
  };

  const loadFromCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to load.");
      return;
    }
    const jobId = startJob("sync", "Load from cloud");
    setCloudStatus("loading");
    setCloudError("");
    const { data, error } = await supabase
      .from("rentmax_scenarios")
      .select("scenario_id,name,values,created_at,updated_at,tags,history,org_id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setCloudStatus("idle");
    if (error) {
      setCloudError(error.message);
      finishJob(jobId, "error");
      return;
    }
    const next = (data || []).map((row) => ({
      id: row.scenario_id,
      name: row.name,
      values: row.values || {},
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at,
      tags: Array.isArray(row.tags) ? row.tags : [],
      history: Array.isArray(row.history) ? row.history : [],
      notes: typeof row.notes === "string" ? row.notes : "",
      attachments: Array.isArray(row.attachments) ? row.attachments : [],
      timeline: Array.isArray(row.timeline) ? row.timeline : [],
      deletedAt: row.deleted_at || null,
      deletedBy: row.deleted_by || "",
      orgId: row.org_id || activeOrgId,
    }));
    setScenarios(next);
    saveLS(next);
    setSelectedId(next[0]?.id || "");
    finishJob(jobId);
  };

  const runAutofill = async (addr, selected = null) => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const address = (addr || form.address || "").trim();
    if (!address) {
      setAutofillError("Enter an address first.");
      setLookupError("Enter an address first.");
      return;
    }
    const unsupportedMessage = getUnsupportedAutofillMessage(address, selected?.raw || null);
    if (unsupportedMessage) {
      setAutofillStatus("error");
      setLookupStatus("error");
      setAutofillError(unsupportedMessage);
      setLookupError(unsupportedMessage);
      logEvent("autofill.blocked", { address, reason: "unsupported_country" });
      return;
    }
    const selectedPayload = selected || makeSelectedAddress(address);
    setSelectedAddress(selectedPayload);
    const ok = canUseUsage("autofill", autofillLimit, () =>
      setAutofillError(autofillLimitReachedMessage)
    );
    if (!ok) {
      logEvent("autofill.blocked", { address, reason: "limit" });
      return;
    }
    setAutofillStatus("loading");
    setLookupStatus("searching");
    setAutofillError("");
    setLookupError("");
    setAiSummaryError("");
    setAiSummary("");
    setAiSummaryData(null);
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("");
    setManualPropertyData(makeManualDefaults(address));
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    try {
      const qs = new URLSearchParams({ address }).toString();
      const { data: json } = await requestJson(
        `${API_BASE}/api/estimates?${qs}`,
        { signal: controller.signal },
        {
          retries: 3,
          baseDelayMs: 400,
          maxDelayMs: 4500,
          cacheKey: `autofill:${address.toLowerCase()}`,
          cacheTtlMs: 1000 * 60 * 20,
        }
      );
      window.clearTimeout(timeout);
      const hasSpecs = hasUsablePropertySpecs(json);
      const dataAvailability = json?.dataAvailability || {};
      if (!json || (!hasSpecs && !json?.estRent && !json?.rentEstimate && !json?.rent)) {
        const message = "We couldn’t find full property data for this address. You can enter the details manually.";
        setLookupStatus("not_found");
        setAutofillStatus("error");
        setLookupError(message);
        setAutofillError(message);
        setManualPropertyData(makeManualDefaults(address, json || {}));
        setAutofillMeta(null);
        return;
      }
      const nextMeta = extractAutofillMeta(json);
      setAutofillMeta(nextMeta);

      if (json?.beds != null) setFieldExternal("beds", String(json.beds));
      if (json?.baths != null) setFieldExternal("baths", String(json.baths));
      if (json?.sqft != null) setFieldExternal("sqft", String(json.sqft));

      const rentEstimate =
        json?.rentEvidence?.suggestedRent ??
        json?.estRent ??
        json?.rentEstimate ??
        json?.rent ??
        null;

      if (rentEstimate != null) setFieldExternal("targetRent", String(rentEstimate));

      const priceEstimate =
        json?.zestimate ??
        json?.price ??
        json?.homeValue ??
        json?.propertyValue ??
        null;

      if (priceEstimate != null) {
        const normalized = Number.isFinite(priceEstimate) ? priceEstimate : toNum(priceEstimate);
        if (Number.isFinite(normalized)) {
          setFieldExternal("purchasePrice", maskThousands(String(normalized)));
        }
      }
      if (dataAvailability.propertyData === false || !hasSpecs) {
        const firstWarning = Array.isArray(json?.warnings) ? json.warnings[0] : null;
        const message = typeof firstWarning === "string"
          ? firstWarning
          : firstWarning?.message || "Property specs were incomplete. Add the missing details manually to finish the analysis.";
        setLookupStatus("manual");
        setLookupError(message);
        setManualPropertyData(makeManualDefaults(address, json));
      } else {
        setLookupStatus("found");
        setLookupError("");
      }
      setAiSummary("");
      setAiSummaryData(null);
      setAiSummaryError("");
      setAutofillStatus("success");
      setAnalysisNotice("Autofill is ready. Review the fields, edit anything that looks off, then generate the analysis.");
      setRentmaxTab("underwrite");
      incrementUsage("autofill");
      logEvent("autofill.success", { address });
    } catch (err) {
      window.clearTimeout(timeout);
      setAutofillStatus("error");
      const isMissingAutofillConfig = err?.code === "CONFIG_RAPIDAPI_KEY_MISSING";
      const message = isMissingAutofillConfig
        ? "Autofill is not configured yet. Enter the property details manually or contact support."
        : err?.name === "AbortError"
          ? "Lookup took too long. You can retry or continue with manual entry."
          : supportMessage(err, "Autofill failed.");
      const issue = isMissingAutofillConfig ? "manual" : getLookupIssue(err);
      setLookupStatus(issue);
      setLookupError(message);
      setAutofillError(message);
      setAiSummary("");
      setAiSummaryData(null);
      setAutofillMeta(null);
      setManualPropertyData(makeManualDefaults(address));
      logEvent("autofill.error", { address, error: message });
    }
  };

  const continueWithManualEntry = () => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const streetAddress = String(manualPropertyData.streetAddress || "").trim();
    const city = String(manualPropertyData.city || "").trim();
    const state = String(manualPropertyData.state || "").trim().toUpperCase();
    const zip = String(manualPropertyData.zip || "").trim();
    const address = [streetAddress, city, [state, zip].filter(Boolean).join(" ")]
      .filter(Boolean)
      .join(", ");
    const nextValues = {
      ...form,
      address: address || selectedAddress?.label || form.address,
      beds: manualPropertyData.beds || form.beds,
      baths: manualPropertyData.baths || form.baths,
      sqft: manualPropertyData.sqft || form.sqft,
      targetRent: manualPropertyData.targetRent || form.targetRent || "0",
      purchasePrice: manualPropertyData.purchasePrice || form.purchasePrice,
      propertyTaxAnnual: manualPropertyData.propertyTaxAnnual || form.propertyTaxAnnual,
      insurance: manualPropertyData.insurance || form.insurance,
      hoa: manualPropertyData.hoa || form.hoa,
      maintenance: manualPropertyData.maintenance || form.maintenance,
    };
    setForm(nextValues);
    const manualCalc = runCalc(nextValues);
    const manualMeta = {
      source: "manual",
      matchedAddress: address || selectedAddress?.label || "",
      manual: true,
      dataAvailability: { propertyData: false, rentComps: Boolean(autofillMeta?.compsCount), manualData: true },
      sources: {
        propertyData: "User-entered values",
        rentEstimate: autofillMeta?.compsCount ? "nearby rental comps plus user-entered values" : "User-entered values",
        assumptions: "User-entered values",
      },
      generatedAt: new Date().toISOString(),
      compsCount: autofillMeta?.compsCount || 0,
    };
    setAutofillMeta(manualMeta);
    setAiSummaryData(buildManualAiSummary(nextValues, manualCalc, Boolean(autofillMeta?.compsCount)));
    setAiSummary("Manual analysis generated from user-entered property details.");
    setAiSummaryError("");
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("Manual details were added. Review the fields, then generate the analysis.");
    setLookupStatus("manual");
    setLookupError("");
    setAutofillStatus("success");
    setRentmaxTab("underwrite");
    logEvent("autofill.manual_continue", { address: nextValues.address });
  };

  const saveScenario = () => {
    if (requireSignedIn("Create an account or sign in to save reports.")) return;
    if (guardReadOnly()) return;
    const reportValues = analysisReady ? analysisValues : form;
    const nextErrors = {};
    if (!String(reportValues.address || "").trim()) {
      nextErrors.address = "Add an address before saving a report.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }
    setFormErrors({});
    const nextIndex = scenarios.length + 1;
    const fallbackName = `Property ${nextIndex}`;
    const name = (scenarioName || fallbackName).trim() || fallbackName;
    const id = `${Date.now()}`;
    const nowIso = new Date().toISOString();
    const item = {
      id,
      name,
      values: reportValues,
      propertyMeta: autofillMeta ? { ...autofillMeta } : null,
      aiSummary,
      aiSummaryData,
      createdAt: nowIso,
      updatedAt: nowIso,
      tags: [],
      history: [],
      notes: "",
      attachments: [],
      timeline: [makeTimelineEntry("create", { name })],
      deletedAt: null,
      deletedBy: "",
      orgId: activeOrgId,
    };
    const next = [item, ...scenarios];
    setScenarios(next); saveLS(next); setSelectedId(id);
    setLastSavedSnapshot(JSON.stringify(reportValues));
    setLastSavedAt(new Date().toISOString());
    if (shouldShowNps()) {
      setShowNpsPrompt(true);
      setNpsStatus("idle");
    }
    logEvent("report.create", { id, name });
  };
  const loadScenario = (id) => {
    const item = scenariosForOrg.find((s) => s.id === id) || scenarios.find((s) => s.id === id && !s.deletedAt);
    if (!item) return;
    const loadedValues = normalizeSavedValues(item.values || {});
    setForm(loadedValues); setSelectedId(id); setScenarioName(item.name || "");
    setAnalysisSnapshot({ ...loadedValues });
    setAnalysisGeneratedAt(item.updatedAt || item.createdAt || new Date().toISOString());
    setAnalysisWarnings([]);
    setAnalysisNotice("");
    setAutofillMeta(item.propertyMeta || null);
    setAiSummary(item.aiSummary || "");
    setAiSummaryData(item.aiSummaryData || normalizeAiPayload(item.aiSummary || ""));
    setAiSummaryError("");
    setLookupStatus(item.propertyMeta?.manual ? "manual" : item.propertyMeta ? "found" : "idle");
    setLookupError("");
    setSelectedAddress(loadedValues.address ? makeSelectedAddress(loadedValues.address) : null);
    setLastSavedSnapshot(JSON.stringify(loadedValues));
    setLastSavedAt(item.createdAt || null);
    setFormErrors({});
    setRentmaxTab("analysis");
    if (activeField) setActiveField(activeField);
    logEvent("report.view", { id: item.id, name: item.name });
  };
  const queueUndo = (ids, label) => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoToast({ ids, label });
    undoTimerRef.current = setTimeout(() => {
      setUndoToast(null);
    }, 7000);
  };
  const restoreScenarios = (ids) => {
    if (!ids || ids.length === 0) return;
    const next = scenarios.map((s) => ids.includes(s.id)
      ? { ...s, deletedAt: null, deletedBy: "", timeline: appendTimeline(s, makeTimelineEntry("restore")) }
      : s);
    setScenarios(next);
    saveLS(next);
    setUndoToast(null);
  };
  const purgeScenarios = (ids) => {
    if (!ids || ids.length === 0) return;
    const ok = window.confirm("Permanently delete these reports? This cannot be undone.");
    if (!ok) return;
    const next = scenarios.filter((s) => !ids.includes(s.id));
    setScenarios(next);
    saveLS(next);
    setUndoToast(null);
  };
  const softDeleteScenarios = (ids, reason = "delete") => {
    if (!ids || ids.length === 0) return;
    const nowIso = new Date().toISOString();
    const next = scenarios.map((s) => ids.includes(s.id)
      ? {
          ...s,
          deletedAt: nowIso,
          deletedBy: user?.email || "",
          timeline: appendTimeline(s, makeTimelineEntry("delete", { reason })),
        }
      : s);
    setScenarios(next);
    saveLS(next);
    setSelectedId((prev) => (ids.includes(prev) ? (next.find((s) => !s.deletedAt)?.id || "") : prev));
    queueUndo(ids, ids.length > 1 ? `${ids.length} reports deleted` : "Report deleted");
    ids.forEach((id) => logEvent("report.delete", { id }));
  };
  const deleteScenario = () => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const scenario = scenarios.find((s) => s.id === selectedId);
    const ok = window.confirm(`Delete "${scenario?.name || "this report"}"? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios([selectedId], "single");
  };
  const deleteReportById = (id) => {
    if (guardReadOnly()) return;
    const scenario = scenarios.find((s) => s.id === id);
    const ok = window.confirm(`Delete "${scenario?.name || "this report"}"? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios([id], "single");
  };
  const renameScenario = () => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const name = (scenarioName || "Report").trim();
    const next = scenarios.map((s) => s.id === selectedId
      ? { ...s, name, timeline: appendTimeline(s, makeTimelineEntry("rename", { from: s.name, to: name })) }
      : s);
    setScenarios(next); saveLS(next);
    logEvent("report.rename", { id: selectedId, name });
  };
  const updateScenarioById = (id, updater) => {
    if (guardReadOnly()) return;
    const next = scenarios.map((s) => {
      if (s.id !== id) return s;
      const patch = typeof updater === "function" ? updater(s) : updater;
      return { ...s, ...patch, values: patch?.values ? patch.values : s.values };
    });
    setScenarios(next); saveLS(next);
  };
  const duplicateScenario = (id) => {
    const s = scenarios.find((x) => x.id === id);
    if (!s) return;
    if (guardReadOnly()) return;
    const copy = {
      ...s,
      id: `${Date.now()}`,
      name: `${s.name} (copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: Array.isArray(s.history) ? [...s.history] : [],
      timeline: [makeTimelineEntry("duplicate", { from: s.id, name: s.name })],
      deletedAt: null,
      deletedBy: "",
      orgId: s.orgId || activeOrgId,
    };
    const next = [copy, ...scenarios];
    setScenarios(next); saveLS(next);
    logEvent("report.duplicate", { id, newId: copy.id });
  };
  const pushHistory = (scenario) => {
    const history = Array.isArray(scenario.history) ? scenario.history : [];
    const entry = {
      id: generateSecureId(),
      name: scenario.name,
      values: scenario.values,
      savedAt: new Date().toISOString(),
    };
    return [entry, ...history].slice(0, 20);
  };
  const updateCurrentScenario = () => {
    if (requireSignedIn("Create an account or sign in to save reports.")) return;
    if (guardReadOnly()) return;
    const reportValues = analysisReady ? analysisValues : form;
    if (!selectedId) {
      saveScenario();
      return;
    }
    updateScenarioById(selectedId, (s) => ({
      ...s,
      name: (scenarioName || s.name || "Report").trim(),
      values: reportValues,
      propertyMeta: autofillMeta ? { ...autofillMeta } : null,
      aiSummary,
      aiSummaryData,
      history: pushHistory(s),
      timeline: (() => {
        const changes = diffSnapshots(s.values || {}, reportValues || {});
        if (changes.length === 0) return s.timeline;
        return appendTimeline(
          s,
          makeTimelineEntry("update", {
            count: changes.length,
            changes: changes.slice(0, 4),
          })
        );
      })(),
      updatedAt: new Date().toISOString(),
    }));
    setLastSavedSnapshot(JSON.stringify(reportValues));
    setLastSavedAt(new Date().toISOString());
    if (shouldShowNps()) {
      setShowNpsPrompt(true);
      setNpsStatus("idle");
    }
    logEvent("report.update", { id: selectedId });
  };
  const restoreScenarioVersion = (scenarioId, versionId) => {
    const scenario = scenarios.find((s) => s.id === scenarioId);
    if (!scenario) return;
    if (guardReadOnly()) return;
    const history = Array.isArray(scenario.history) ? scenario.history : [];
    const version = history.find((h) => h.id === versionId);
    if (!version) return;
    updateScenarioById(scenarioId, (s) => ({
      ...s,
      values: version.values,
      history: pushHistory(s),
      timeline: appendTimeline(s, makeTimelineEntry("restore", { versionId })),
      updatedAt: new Date().toISOString(),
    }));
    if (selectedId === scenarioId) {
      const restoredValues = normalizeSavedValues(version.values || {});
      setForm(restoredValues);
      setAnalysisSnapshot({ ...restoredValues });
      setAnalysisGeneratedAt(new Date().toISOString());
      setAnalysisWarnings([]);
      setAnalysisNotice("");
      setScenarioName(scenario.name || "");
      setLastSavedSnapshot(JSON.stringify(restoredValues));
      setLastSavedAt(new Date().toISOString());
    }
    logEvent("report.restore", { id: scenarioId, versionId });
  };

  const openQuickAddPanel = () => {
    if (guardReadOnly()) return;
    setQuickAddPanelOpen(true);
    setQuickAddForm({ address: "", beds: "", baths: "", sqft: "", targetRent: "" });
  };
  const saveQuickAddProperty = () => {
    if (guardReadOnly()) return;
    const address = String(quickAddForm.address || "").trim();
    if (!address) {
      setReadOnlyNotice("Address is required to quick add a property.");
      return;
    }
    const values = {
      ...DEFAULTS,
      ...quickAddForm,
      address,
      targetRent: String(quickAddForm.targetRent || "0"),
    };
    const id = `${Date.now()}`;
    const name = address.split(",")[0] || `Property ${scenarios.length + 1}`;
    const item = {
      id,
      name,
      values,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
      history: [],
      notes: "",
      attachments: [],
      timeline: [makeTimelineEntry("create", { name, source: "quick_add" })],
      deletedAt: null,
      deletedBy: "",
      orgId: activeOrgId,
    };
    const next = [item, ...scenarios];
    setScenarios(next);
    saveLS(next);
    setSelectedId(id);
    setScenarioName(name);
    setForm(values);
    setAnalysisSnapshot(null);
    setAnalysisGeneratedAt(null);
    setAnalysisWarnings([]);
    setAnalysisNotice("Quick add saved the draft. Open it, fill the missing numbers, then generate the analysis.");
    setLastSavedSnapshot(JSON.stringify(values));
    setLastSavedAt(new Date().toISOString());
    setQuickAddPanelOpen(false);
    logEvent("report.quick_add", { id, name });
  };

  const saveNotes = () => {
    if (!selectedId) {
      setNotesStatus("error");
      return;
    }
    if (guardReadOnly()) return;
    updateScenarioById(selectedId, (s) => ({
      ...s,
      notes: notesDraft,
      timeline: appendTimeline(s, makeTimelineEntry("notes.update", { length: notesDraft.length })),
      updatedAt: new Date().toISOString(),
    }));
    setNotesStatus("saved");
    setTimeout(() => setNotesStatus("idle"), 1200);
  };

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });

  const optimizeImageFile = async (file) => {
    const rawUrl = await readFileAsDataUrl(file);
    const img = new Image();
    const loaded = new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Unable to load image."));
    });
    img.src = rawUrl;
    await loaded;
    const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round((img.width || 1) * scale);
    canvas.height = Math.round((img.height || 1) * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
    const optimizedUrl = canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
    return {
      dataUrl: optimizedUrl,
      width: canvas.width,
      height: canvas.height,
      optimized: scale < 1 || file.size > MAX_ATTACHMENT_BYTES * 0.6,
    };
  };

  const addAttachments = async (files) => {
    if (!files || files.length === 0) return;
    if (!selectedId) {
      setAttachmentError("Save a report before adding attachments.");
      return;
    }
    if (guardReadOnly()) return;
    setAttachmentStatus("loading");
    setAttachmentError("");
    const created = [];
    for (const file of Array.from(files)) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setAttachmentError(`"${file.name}" is too large. Limit ${formatBytes(MAX_ATTACHMENT_BYTES)}.`);
        continue;
      }
      try {
        let payload = { dataUrl: "", width: null, height: null, optimized: false };
        const isImage = file.type?.startsWith("image/");
        if (isImage) {
          payload = await optimizeImageFile(file);
        } else {
          payload.dataUrl = await readFileAsDataUrl(file);
        }
        created.push({
          id: generateSecureId(),
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          addedAt: new Date().toISOString(),
          kind: isImage ? "image" : "file",
          ...payload,
        });
      } catch (error) {
        setAttachmentError(`Unable to attach "${file.name}".`);
      }
    }
    if (created.length) {
      updateScenarioById(selectedId, (s) => ({
        ...s,
        attachments: [...created, ...(Array.isArray(s.attachments) ? s.attachments : [])],
        timeline: appendTimeline(s, makeTimelineEntry("attachments.add", { count: created.length })),
        updatedAt: new Date().toISOString(),
      }));
    }
    setAttachmentStatus("idle");
  };

  const removeAttachment = (attachmentId) => {
    if (!selectedId) return;
    if (guardReadOnly()) return;
    const ok = window.confirm("Remove this attachment?");
    if (!ok) return;
    updateScenarioById(selectedId, (s) => ({
      ...s,
      attachments: (Array.isArray(s.attachments) ? s.attachments : []).filter((a) => a.id !== attachmentId),
      timeline: appendTimeline(s, makeTimelineEntry("attachments.remove", { id: attachmentId })),
      updatedAt: new Date().toISOString(),
    }));
  };

  // JSON import/export for reports
  const exportJSON = () => {
    if (requireSignedIn("Create an account or sign in to export reports.")) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!isPaid) {
      setShowPremiumBanner(true);
      alert(`JSON exports are ${proPlanLabel} only.`);
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Exporting JSON");
    const jobId = startJob("export", "Export reports JSON", { format: "json" });
    const blob = new Blob([JSON.stringify(scenariosForOrg, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.json";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("reports_json");
    logEvent("report.export_json", { count: scenariosForOrg.length });
    finishProgress();
    finishJob(jobId);
  };
  const importJSON = (file) => {
    if (!file) return;
    if (requireSignedIn("Create an account or sign in to import reports.")) return;
    if (guardReadOnly()) return;
    const jobId = startJob("import", "Import reports JSON", { format: "json" });
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) {
          finishJob(jobId, "error");
          return;
        }
        const normalized = arr.map((s) => ({
          ...s,
          updatedAt: s.updatedAt || s.createdAt || new Date().toISOString(),
          tags: Array.isArray(s.tags) ? s.tags : [],
          history: Array.isArray(s.history) ? s.history : [],
          notes: typeof s.notes === "string" ? s.notes : "",
          attachments: Array.isArray(s.attachments) ? s.attachments : [],
          timeline: Array.isArray(s.timeline) ? s.timeline : [],
          deletedAt: s.deletedAt || null,
          deletedBy: s.deletedBy || "",
          orgId: s.orgId || activeOrgId,
        }));
        setScenarios(normalized); saveLS(normalized); setSelectedId(normalized[0]?.id || "");
        logEvent("report.import_json", { count: normalized.length });
        finishJob(jobId);
      } catch {
        finishJob(jobId, "error");
      }
    };
    reader.readAsText(file);
  };
  const fileJsonRef = useRef(null);

  /* ----- Bulk CSV Import (map -> preview -> import) ----- */
  const [csvMap, setCsvMap] = useState(null);
  const [csvSkipInvalid, setCsvSkipInvalid] = useState(true);
  const fileCsvRef = useRef(null);
  const fileAttachmentRef = useRef(null);

  const parseCSV = (text) => {
    const rows = [];
    const lines = text.replace(/\r/g, "").split("\n").filter(Boolean);
    const header = splitCSVLine(lines[0]);
    for (let i = 1; i < lines.length; i++) {
      const cells = splitCSVLine(lines[i]);
      const obj = {};
      header.forEach((h, idx) => (obj[h] = cells[idx] ?? ""));
      rows.push(obj);
    }
    return { header, rows };
  };
  const splitCSVLine = (line) => {
    const out = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inQ) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else {
        if (c === '"') inQ = true;
        else if (c === ",") { out.push(cur); cur = ""; }
        else cur += c;
      }
    }
    out.push(cur);
    return out.map(s => s.trim());
  };

  const guessMap = (headers) => {
    const want = ["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears","closingCostPct","otherMonthlyCosts"];
    const m = {};
    headers.forEach(h => {
      const k = h.toLowerCase().replace(/[^a-z0-9]/g,"");
      const hit =
        (k.includes("address") && "address") ||
        (k === "bed" || k.includes("beds") ? "beds" : null) ||
        (k.includes("bath") ? "baths" : null) ||
        (k.includes("sqft") || k.includes("squarefeet") ? "sqft" : null) ||
        (k.includes("rent") ? "targetRent" : null) ||
        (k.includes("vac") ? "vacancyRatePct" : null) ||
        (k.includes("mgmt") || k.includes("manage") ? "mgmtFeePct" : null) ||
        (k.includes("ins") ? "insurance" : null) ||
        (k === "hoa" ? "hoa" : null) ||
        (k.includes("maint") ? "maintenance" : null) ||
        (k.includes("mort") && k.includes("pi") ? "mortgagePI" : null) ||
        (k.includes("tax") ? "propertyTaxAnnual" : null) ||
        (k.includes("price") ? "purchasePrice" : null) ||
        (k.includes("down") ? "downPct" : null) ||
        (k.includes("rate") ? "ratePct" : null) ||
        (k.includes("term") ? "termYears" : null) ||
        (k.includes("closing") ? "closingCostPct" : null) ||
        (k.includes("other") ? "otherMonthlyCosts" : null);
      if (hit) m[hit] = h;
    });
    if (!m.targetRent) m.targetRent = headers.find(h => /rent/i.test(h)) || headers[0];
    return m;
  };

  const onImportCSV = (file) => {
    if (!file) return;
    if (requireSignedIn("Create an account or sign in to import reports.")) return;
    if (guardReadOnly()) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { header, rows } = parseCSV(String(reader.result || ""));
      setCsvMap({ headers: header, rows, map: guessMap(header) });
    };
    reader.readAsText(file);
  };

  const csvValidation = useMemo(() => {
    if (!csvMap) return null;
    const required = ["address", "targetRent"];
    const missingMap = required.filter((key) => !csvMap.map?.[key]);
    const missingRows = csvMap.rows.filter((row) => {
      return required.some((key) => {
        const header = csvMap.map?.[key];
        if (!header) return true;
        return !String(row?.[header] || "").trim();
      });
    });
    return {
      missingMap,
      missingRowsCount: missingRows.length,
      validRowsCount: csvMap.rows.length - missingRows.length,
      total: csvMap.rows.length,
    };
  }, [csvMap]);

  const commitCsvImport = () => {
    if (!csvMap) return;
    if (guardReadOnly()) return;
    const jobId = startJob("import", "Import CSV rows", { format: "csv" });
    if (csvValidation?.missingMap?.length) {
      alert(`Map required columns: ${csvValidation.missingMap.join(", ")}`);
      finishJob(jobId, "error");
      return;
    }
    const { rows, map } = csvMap;
    const next = [...scenarios];
    const required = ["address", "targetRent"];
    const validRows = rows.filter((row) => {
      return required.every((key) => {
        const header = map?.[key];
        return header && String(row?.[header] || "").trim();
      });
    });
    if (validRows.length !== rows.length && !csvSkipInvalid) {
      alert("Some rows are missing required fields. Enable 'Skip invalid rows' to continue.");
      finishJob(jobId, "error");
      return;
    }
    validRows.forEach((r) => {
      const vals = { ...DEFAULTS };
      Object.entries(map).forEach(([key, header]) => {
        if (!header) return;
        vals[key] = String(r[header] ?? "");
      });
      const name = (vals.address || `Imported ${Date.now() % 10000}`).trim();
      const id = generateSecureId();
      const nowIso = new Date().toISOString();
      next.unshift({
        id,
        name,
        values: vals,
        createdAt: nowIso,
        updatedAt: nowIso,
        tags: [],
        history: [],
        notes: "",
        attachments: [],
        timeline: [makeTimelineEntry("import_csv", { name })],
        deletedAt: null,
        deletedBy: "",
        orgId: activeOrgId,
      });
    });
    setScenarios(next); saveLS(next); setCsvMap(null);
    logEvent("report.import_csv", { count: validRows.length });
    finishJob(jobId);
  };

  /* ----- CSV/Print ----- */
  const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rememberExportSnapshot = (kind) => {
    setLastExportSnapshot(JSON.stringify(analysisValues));
    setLastExportAt(new Date().toISOString());
    if (selectedId) {
      updateScenarioById(selectedId, (s) => ({
        ...s,
        timeline: appendTimeline(s, makeTimelineEntry("export", { kind })),
        updatedAt: new Date().toISOString(),
      }));
    }
    logEvent("report.export.snapshot", { kind });
  };
  const downloadCSV = () => {
    if (requireSignedIn("Create an account or sign in to export reports.")) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!analysisReady) {
      setAnalysisNotice("Generate the analysis before exporting.");
      setRentmaxTab("financing");
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Exporting CSV");
    const jobId = startJob("export", "Export report CSV", { format: "csv" });
    const h = [
      "Address","Beds","Baths","SqFt","TargetRent","VacancyRatePct","MgmtFeePct",
      "InsuranceMonthly","OtherExpenses","Maintenance","MortgagePI","PropertyTaxAnnual",
      "PurchasePrice","DownPct","RatePct","TermYears","ClosingCostPct","OtherMonthlyCosts",
      "SuggestedRentLow","SuggestedRentMid","SuggestedRentHigh",
      "VacancyMonthly","MgmtFeeMonthly","EffectiveRentMid",
      "PropertyTaxMonthly","OtherFixedCosts","MonthlyPI",
      "MonthlyCashFlow","AnnualProfit","NOI","CapRatePct","CashOnCashPct",
      "ExportTemplate"
    ];
    const values = analysisValues;
    const c = runCalc(values);
    const vals = [
      values.address, values.beds, values.baths, values.sqft, values.targetRent, values.vacancyRatePct, values.mgmtFeePct,
      values.insurance, values.hoa, values.maintenance, values.mortgagePI, values.propertyTaxAnnual,
      values.purchasePrice, values.downPct, values.ratePct, values.termYears, values.closingCostPct, values.otherMonthlyCosts,
      Math.round(c.rentLow), Math.round(c.rentMid), Math.round(c.rentHigh),
      Math.round(c.vacancy), Math.round(c.mgmtFee), Math.round(c.effectiveRentMid),
      Math.round(c.taxMonthly), Math.round(c.otherFixed), Math.round(c.monthlyPI),
      Math.round(c.monthlyCashFlow), Math.round(c.annualProfit), Math.round(c.noi),
      c.capRate==null?"":(Math.round(c.capRate*100)/100),
      c.cashOnCash==null?"":(Math.round(c.cashOnCash*100)/100),
      exportTemplate
    ];
    const content = h.join(",") + "\n" + vals.map(csvEscape).join(",") + "\n";
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_export.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("report_csv");
    logEvent("report.export_csv", { template: exportTemplate });
    finishProgress();
    finishJob(jobId);
  };
  const printPDF = () => {
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    if (!analysisReady) {
      setAnalysisNotice("Generate the analysis before exporting a PDF.");
      setRentmaxTab("financing");
      return;
    }
    if (!user && !guestAnalysisUsed) {
      setAnalysisNotice("Generate your free guest analysis before exporting the PDF report.");
      setRentmaxTab("financing");
      return;
    }
    const ok = consumeUsage("exports", exportLimit, () =>
      alert(exportLimitReachedMessage)
    );
    if (!ok) return;
    const finishProgress = startExportProgress("Preparing PDF");
    const jobId = startJob("export", "Export report PDF", { format: "pdf" });
    rememberExportSnapshot("print_pdf");
    logEvent("report.export_pdf", { template: exportTemplate });
    window.print();
    finishProgress();
    finishJob(jobId);
  };

  /* ----- Stripe Checkout ----- */
  async function startCheckout(tier = PLAN_IDS.PRO) {
    const checkoutTier = getCheckoutPlanId(tier);
    if (!user) {
      setShowAuthModal(true);
      setAuthError(getUpgradeAuthMessage(checkoutTier));
      return;
    }
    if (checkoutTier === PLAN_IDS.PRO && isPaid) {
      alert(`You're already ${planLabel}.`);
      return;
    }
    if (checkoutTier === PLAN_IDS.PREMIER && (isPremier || isEnterprise)) {
      alert(`You're already ${planLabel}.`);
      return;
    }
    try {
      logEvent("billing.checkout.start", { plan: checkoutTier });
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token || "";
      const { data } = await requestJson(
        `${API_BASE}/api/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            email: user?.email || "",
            userId: user?.id || "",
            tier: checkoutTier,
          }),
        },
        { retries: 2 }
      );
      if (data?.url) {
        window.location.href = data.url; // Redirect to Stripe Checkout
      } else {
        alert("Unable to start checkout");
        logEvent("billing.checkout.error", { error: "Missing checkout URL" });
      }
    } catch (err) {
      const message = supportMessage(err, "Checkout error");
      alert(message);
      logEvent("billing.checkout.error", { error: message });
    }
  }

  const copyToClipboard = async (value) => {
    const text = String(value ?? "");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
  };

  /* ----- Keyboard power (save, quick switch, esc clear, nudges) ----- */
  const selectRef = useRef(null);
  useEffect(() => {
    const steps = {
      targetRent: 25, insurance: 25, hoa: 25, maintenance: 25,
      mortgagePI: 50, propertyTaxAnnual: 100, sqft: 50, beds: 1, baths: 1,
      purchasePrice: 1000, otherMonthlyCosts: 25, downPct: 1, ratePct: 0.125, termYears: 1,
      vacancyRatePct: 1, mgmtFeePct: 1, closingCostPct: 0.25
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault(); updateCurrentScenario(); return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        try {
          if (globalSearchRef.current) globalSearchRef.current.focus();
          else selectRef.current?.focus();
        } catch {}
        return;
      }
      if (e.key === "Escape" && activeField) {
        e.preventDefault(); setFieldExternal(activeField, ""); return;
      }
      if (!activeField || !(activeField in steps)) return;
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      e.preventDefault();
      const mult = e.shiftKey ? 5 : 1;
      const step = steps[activeField] * mult;
      const cur = toNum(form[activeField]);
      const next = e.key === "ArrowUp" ? cur + step : Math.max(0, cur - step);
      setFieldExternal(activeField, String(next));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeField, form, scenarios]);

  /* ----- Calculations ----- */
  const draftCalc = useMemo(() => runCalc(form), [form]);
  const analysisValues = analysisSnapshot || form;
  const calc = useMemo(() => runCalc(analysisValues), [analysisValues]);
  const analysisReady = Boolean(analysisSnapshot);
  const analysisIsStale = analysisReady && JSON.stringify(form) !== JSON.stringify(analysisSnapshot);

  const generateAnalysis = async () => {
    if (requireGuestAnalysisAvailable()) return;
    if (guardReadOnly()) return;
    const { errors, warnings } = validateAnalysisValues(form, draftCalc);
    setFormErrors(errors);
    setAnalysisWarnings(warnings);
    if (Object.keys(errors).length > 0) {
      setAnalysisNotice("Fix the highlighted fields before generating the analysis.");
      if (errors.address) setRentmaxTab("autofill");
      else if (errors.targetRent || errors.vacancyRatePct || errors.mgmtFeePct || errors.insurance || errors.hoa || errors.maintenance || errors.propertyTaxAnnual) setRentmaxTab("underwrite");
      else setRentmaxTab("financing");
      return;
    }
    const snapshot = { ...form };
    const localSummary = buildGeneratedSummary(snapshot, draftCalc, autofillMeta);
    setAnalysisSnapshot(snapshot);
    setAnalysisGeneratedAt(new Date().toISOString());
    markGuestAnalysisUsed();
    setAiSummaryData(localSummary);
    setAiSummary("Generated from the reviewed RentMax AI inputs and available property data.");
    setAiSummaryError("");
    setAnalysisNotice("");
    setRentmaxTab("ai-summary");
    logEvent("analysis.generate", { address: snapshot.address || "", warnings: warnings.length });
    try {
      const { data: json } = await requestJson(
        `${API_BASE}/api/analyze-report`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            values: snapshot,
            calc: draftCalc,
            meta: autofillMeta,
            warnings,
          }),
        },
        {
          retries: 1,
          baseDelayMs: 500,
          maxDelayMs: 2000,
        }
      );
      if (json?.analysis) {
        setAiSummaryData(json.analysis);
        setAiSummary(json.fallback ? "Generated from RentMax fallback analysis." : "Generated by RentMax AI from reviewed inputs and available property data.");
      }
      if (json?.warning) {
        setAiSummaryError(json.warning);
      }
    } catch (err) {
      logEvent("analysis.ai_unavailable", { error: supportMessage(err, "AI analysis unavailable.") });
    }
  };

  /* ----- Portfolio (table) ----- */
  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [currentPage, setCurrentPage] = useState(() => {
    const stored = Number(getPref("rentmax_report_page", 1));
    return Number.isFinite(stored) && stored > 0 ? stored : 1;
  });
  const [pageSize, setPageSize] = useState(() => {
    const stored = Number(getPref("rentmax_report_page_size", 10));
    return Number.isFinite(stored) && stored > 0 ? stored : 10;
  });
  const [serverSortEnabled, setServerSortEnabled] = useState(() => getPref("rentmax_server_sort", "0") === "1");
  const [serverSortStatus, setServerSortStatus] = useState("idle");
  const [serverSortError, setServerSortError] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const [viewsMenuOpen, setViewsMenuOpen] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState(() => {
    const defaults = { name: true, address: true, rent: true, cf: true, noi: true, cap: true, coc: true, tags: true, actions: true, select: true, compare: true };
    if (typeof window === "undefined") {
      return defaults;
    }
    try {
      const stored = JSON.parse(safeStorageGet("rentmax_report_columns") || "null");
      return { ...defaults, ...(stored || {}) };
    } catch {
      return defaults;
    }
  });
  const [savedViews, setSavedViews] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(safeStorageGet("rentmax_saved_views") || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_columns", JSON.stringify(columnVisibility));
  }, [columnVisibility]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_saved_views", JSON.stringify(savedViews));
  }, [savedViews]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_page", String(currentPage));
  }, [currentPage]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_report_page_size", String(pageSize));
  }, [pageSize]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    safeStorageSet("rentmax_server_sort", serverSortEnabled ? "1" : "0");
  }, [serverSortEnabled]);
  const [inlineEdit, setInlineEdit] = useState(null);
  const columnDefs = [
    { key: "name", label: "Report", sortable: "name", always: true },
    { key: "address", label: "Address", sortable: "address" },
    { key: "rent", label: "Rent", sortable: "rent" },
    { key: "cf", label: "Cash Flow", sortable: "cf" },
    { key: "noi", label: "NOI", sortable: "noi" },
    { key: "cap", label: "Cap %", sortable: "cap" },
    { key: "coc", label: "CoC %", sortable: "coc" },
    { key: "tags", label: "Tags" },
    { key: "actions", label: "Actions", always: true },
    { key: "select", label: "Select" },
    { key: "compare", label: "Compare" },
  ];
  const visibleColumnCount = columnDefs.filter((col) => col.always || columnVisibility[col.key]).length;
  const toggleColumn = (key) => {
    setColumnVisibility((cols) => {
      if (key === "name" || key === "actions") return cols;
      return { ...cols, [key]: !cols[key] };
    });
  };
  const saveCurrentView = () => {
    const name = window.prompt("Name this view");
    if (!name) return;
    const next = [{ name, filter, sortKey, sortDir, columns: columnVisibility }, ...savedViews].slice(0, 8);
    setSavedViews(next);
  };
  const applyView = (view) => {
    if (!view) return;
    setFilter(view.filter || "");
    setSortKey(view.sortKey || "createdAt");
    setSortDir(view.sortDir || "desc");
    if (view.columns) setColumnVisibility(view.columns);
  };
  const deleteView = (name) => {
    setSavedViews((prev) => prev.filter((v) => v.name !== name));
  };
  const startInlineEdit = (id, field, value) => {
    if (guardReadOnly()) return;
    setInlineEdit({ id, field, value: String(value ?? "") });
  };
  const commitInlineEdit = () => {
    if (!inlineEdit) return;
    if (guardReadOnly()) {
      setInlineEdit(null);
      return;
    }
    const clean = inlineEdit.value.trim();
    if (inlineEdit.field === "name") {
      updateScenarioById(inlineEdit.id, { name: clean || "Untitled" });
    }
    if (inlineEdit.field === "address") {
      updateScenarioById(inlineEdit.id, (s) => ({
        ...s,
        values: { ...s.values, address: clean },
      }));
    }
    setInlineEdit(null);
  };
  const sortArrow = (key) => (sortKey === key ? (sortDir === "asc" ? "↑" : "↓") : "");
  const onSort = (key) => {
    setSortKey(key);
    setSortDir((d) => (sortKey === key ? (d === "asc" ? "desc" : "asc") : "desc"));
  };
  useEffect(() => {
    if (!serverSortEnabled) {
      setServerSortStatus("idle");
      setServerSortError("");
      return;
    }
    if (!supabase || !user) {
      setServerSortStatus("unavailable");
      setServerSortError("Connect an account to enable server-side sorting.");
      return;
    }
    const serverMap = { name: "name", createdAt: "created_at", updatedAt: "updated_at" };
    const column = serverMap[sortKey];
    if (!column) {
      setServerSortStatus("idle");
      setServerSortError("Server sorting supports name, created date, and updated date.");
      return;
    }
    setServerSortStatus("loading");
    setServerSortError("");
    supabase
      .from("rentmax_scenarios")
      .select("scenario_id,org_id")
      .eq("user_id", user.id)
      .eq("org_id", activeOrgId)
      .order(column, { ascending: sortDir === "asc" })
      .then(({ data, error }) => {
        if (error) {
          setServerSortStatus("error");
          setServerSortError(error.message || "Server sorting failed.");
          return;
        }
        const order = (data || []).map((row) => row.scenario_id);
        setScenarios((prev) => {
          const map = new Map(prev.map((s) => [s.id, s]));
          const sorted = order.map((id) => map.get(id)).filter(Boolean);
          const remainder = prev.filter((s) => !order.includes(s.id));
          const next = [...sorted, ...remainder];
          saveLS(next);
          return next;
        });
        setServerSortStatus("idle");
      });
  }, [serverSortEnabled, sortKey, sortDir, user, activeOrgId]);

  const portfolio = useMemo(() => {
    const terms = [filter, globalSearch]
      .join(" ")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    let rows = scenariosForOrg.map((s) => {
      const k = runCalc(s.values);
      const hay = [s.name, s.values.address, ...(Array.isArray(s.tags) ? s.tags : [])]
        .map((x) => String(x || ""))
        .join(" ")
        .toLowerCase();
      return {
        id: s.id,
        name: s.name,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt || s.createdAt,
        address: s.values.address,
        tags: Array.isArray(s.tags) ? s.tags : [],
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
        _hay: hay,
      };
    });

    if (terms.length) {
      rows = rows.filter(r => terms.every((t) => r._hay.includes(t)));
    }

    rows.sort((a,b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const A = a[sortKey]; const B = b[sortKey];
      if (A == null && B != null) return 1;
      if (A != null && B == null) return -1;
      if (A == null && B == null) return 0;
      if (typeof A === "string") return dir * A.localeCompare(B);
      return dir * (A - B);
    });

    return rows;
  }, [scenariosForOrg, filter, globalSearch, sortKey, sortDir]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, globalSearch, sortKey, sortDir, pageSize]);

  const totalPages = Math.max(1, Math.ceil(portfolio.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pagedPortfolio = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return portfolio.slice(start, start + pageSize);
  }, [portfolio, currentPage, pageSize]);

  useEffect(() => {
    setSelectedIds((ids) => ids.filter((id) => scenarios.some((s) => s.id === id && !s.deletedAt)));
  }, [scenarios]);
  useEffect(() => {
    setCompareIds((ids) => ids.filter((id) => scenarios.some((s) => s.id === id && !s.deletedAt)));
  }, [scenarios]);

  const reportList = useMemo(() => {
    return scenariosForOrg.map((s) => {
      const k = runCalc(s.values);
      return {
        id: s.id,
        name: s.name,
        updatedAt: s.updatedAt || s.createdAt,
        address: s.values.address,
        tags: Array.isArray(s.tags) ? s.tags : [],
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
      };
    });
  }, [scenariosForOrg]);
  const reportsLoading = !scenariosLoaded;

  const recentReports = useMemo(() => {
    return [...scenariosForOrg]
      .sort((a, b) => {
        const A = a.updatedAt || a.createdAt;
        const B = b.updatedAt || b.createdAt;
        const aTime = A ? new Date(A).getTime() : 0;
        const bTime = B ? new Date(B).getTime() : 0;
        return bTime - aTime;
      })
      .slice(0, 3);
  }, [scenariosForOrg]);
  const chartRef = useRef(null);
  const [chartsVisible, setChartsVisible] = useState(false);

  const chartData = useMemo(() => {
    return portfolio.slice(0, 10).map((row) => ({
      name: row.name.length > 14 ? `${row.name.slice(0, 14)}...` : row.name,
      cashFlow: Math.round(row.cf || 0),
      capRate: row.cap == null ? null : Math.round(row.cap * 100) / 100,
    }));
  }, [portfolio]);

  const expenseMix = useMemo(() => {
    const items = [
      { label: "Debt service", value: calc.monthlyPI, color: "#1E3D34" },
      { label: "Taxes", value: calc.taxMonthly, color: "#b08b5b" },
      { label: "Ops + other", value: calc.otherFixed, color: "#2D5A4C" },
    ];
    const total = items.reduce((sum, item) => sum + item.value, 0);
    return {
      total,
      items: items.map((item) => ({
        ...item,
        pct: total > 0 ? (item.value / total) * 100 : 0,
      })),
    };
  }, [calc]);

  useEffect(() => {
    if (chartsVisible) return;
    if (typeof window === "undefined") return;
    if (!chartRef.current) return;
    if (!("IntersectionObserver" in window)) {
      setChartsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setChartsVisible(true);
        }
      },
      { rootMargin: "160px" }
    );
    observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, [chartsVisible]);

  const toggleCompare = (id) => {
    setCompareIds((ids) => {
      if (ids.includes(id)) return ids.filter(x => x !== id);
      if (ids.length >= 2) return [ids[1], id];
      return [...ids, id];
    });
  };
  const clearCompare = () => setCompareIds([]);
  useEffect(() => {
    if (compareIds.length >= 2) {
      setCompareEver(true);
    }
  }, [compareIds]);

  const portfolioCSV = () => {
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    const finishProgress = startExportProgress("Exporting portfolio");
    const jobId = startJob("export", "Export portfolio CSV", { format: "csv" });
    // ⚡ Bolt Performance Optimization: Replace chained .map() and .join() array
    // operations with a single-pass loop and direct string concatenation.
    // This minimizes intermediate memory allocations and CPU overhead for large lists.
    let content = "Report,Address,Rent,MonthlyCF,NOI,CapRate%,CoC%,CreatedAt\n";
    for (let i = 0; i < portfolio.length; i++) {
      const r = portfolio[i];
      const cap = r.cap == null ? "" : (Math.round(r.cap * 100) / 100);
      const coc = r.coc == null ? "" : (Math.round(r.coc * 100) / 100);
      content += csvEscape(r.name) + "," + csvEscape(r.address) + "," +
                 csvEscape(Math.round(r.rent)) + "," + csvEscape(Math.round(r.cf)) + "," +
                 csvEscape(Math.round(r.noi)) + "," + csvEscape(cap) + "," +
                 csvEscape(coc) + "," + csvEscape(r.createdAt) + "\n";
    }
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("portfolio_csv");
    logEvent("report.export_portfolio_csv", { count: portfolio.length });
    finishProgress();
    finishJob(jobId);
  };
  const toggleSelect = (id) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };
  const selectAll = () => setSelectedIds(portfolio.map((r) => r.id));
  const clearSelected = () => setSelectedIds([]);
  const deleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (guardReadOnly()) return;
    const ok = window.confirm(`Delete ${selectedIds.length} reports? You can undo from Trash.`);
    if (!ok) return;
    softDeleteScenarios(selectedIds, "bulk");
    setSelectedIds([]);
    logEvent("report.bulk_delete", { count: selectedIds.length });
  };
  const exportSelected = () => {
    if (selectedIds.length === 0) return;
    if (!canExport) {
      setReadOnlyNotice("Your role does not allow exports.");
      return;
    }
    const finishProgress = startExportProgress("Exporting selection");
    const jobId = startJob("export", "Export selected reports", { format: "csv" });
    // ⚡ Bolt Performance Optimization: Replace O(N*M) Array.includes() inside filter
    // and chained .map()/.join() operations with an O(1) Set lookup and single-pass string
    // concatenation. This avoids intermediate array allocations and reduces garbage collection.
    const selectedSet = new Set(selectedIds);
    let content = "Report,Address,Rent,MonthlyCF,NOI,CapRate%,CoC%,CreatedAt\n";
    let rowsCount = 0;
    for (let i = 0; i < portfolio.length; i++) {
      const r = portfolio[i];
      if (selectedSet.has(r.id)) {
        rowsCount++;
        const cap = r.cap == null ? "" : (Math.round(r.cap * 100) / 100);
        const coc = r.coc == null ? "" : (Math.round(r.coc * 100) / 100);
        content += csvEscape(r.name) + "," + csvEscape(r.address) + "," +
                   csvEscape(Math.round(r.rent)) + "," + csvEscape(Math.round(r.cf)) + "," +
                   csvEscape(Math.round(r.noi)) + "," + csvEscape(cap) + "," +
                   csvEscape(coc) + "," + csvEscape(r.createdAt) + "\n";
      }
    }
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_selected_reports.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
    rememberExportSnapshot("selected_csv");
    logEvent("report.export_selected_csv", { count: rowsCount });
    finishProgress();
    finishJob(jobId);
  };
  const addTagToScenario = (id, tag) => {
    if (guardReadOnly()) return;
    const clean = String(tag || "").trim();
    if (!clean) return;
    updateScenarioById(id, (s) => {
      const tags = Array.isArray(s.tags) ? s.tags : [];
      if (tags.map(t => t.toLowerCase()).includes(clean.toLowerCase())) return s;
      return { ...s, tags: [...tags, clean] };
    });
  };
  const removeTagFromScenario = (id, tag) => {
    if (guardReadOnly()) return;
    updateScenarioById(id, (s) => {
      const tags = Array.isArray(s.tags) ? s.tags : [];
      return { ...s, tags: tags.filter((t) => t !== tag) };
    });
  };
  const addTagToSelected = () => {
    if (selectedIds.length === 0) return;
    if (guardReadOnly()) return;
    const tag = window.prompt("Tag name");
    if (!tag) return;
    selectedIds.forEach((id) => addTagToScenario(id, tag));
  };
  const openMergeModal = () => {
    if (selectedIds.length !== 2) return;
    setMergeModal({ ids: [...selectedIds], primaryId: selectedIds[0] });
  };
  const applyMerge = () => {
    if (!mergeModal?.ids || mergeModal.ids.length !== 2) return;
    if (guardReadOnly()) return;
    const [idA, idB] = mergeModal.ids;
    const primaryId = mergeModal.primaryId || idA;
    const secondaryId = primaryId === idA ? idB : idA;
    const primary = scenarios.find((s) => s.id === primaryId);
    const secondary = scenarios.find((s) => s.id === secondaryId);
    if (!primary || !secondary) return;
    const ok = window.confirm(`Merge "${secondary.name}" into "${primary.name}"?`);
    if (!ok) return;
    const mergedValues = { ...(secondary.values || {}) };
    Object.entries(primary.values || {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined && String(value) !== "") {
        mergedValues[key] = value;
      }
    });
    const mergedTags = Array.from(new Set([...(primary.tags || []), ...(secondary.tags || [])]));
    const mergedNotes = primary.notes
      ? secondary.notes
        ? `${primary.notes}\n\n---\n\n${secondary.notes}`
        : primary.notes
      : secondary.notes || "";
    const mergedAttachments = [
      ...(Array.isArray(primary.attachments) ? primary.attachments : []),
      ...(Array.isArray(secondary.attachments) ? secondary.attachments : []),
    ];
    const mergedHistory = [
      ...(Array.isArray(primary.history) ? primary.history : []),
      ...(Array.isArray(secondary.history) ? secondary.history : []),
    ].slice(0, 30);
    const mergedTimeline = [
      ...(Array.isArray(primary.timeline) ? primary.timeline : []),
      ...(Array.isArray(secondary.timeline) ? secondary.timeline : []),
    ];
    updateScenarioById(primaryId, (s) => ({
      ...s,
      values: mergedValues,
      tags: mergedTags,
      notes: mergedNotes,
      attachments: mergedAttachments,
      history: mergedHistory,
      timeline: appendTimeline(
        { ...s, timeline: mergedTimeline },
        makeTimelineEntry("merge", { from: secondaryId, fromName: secondary.name })
      ),
      updatedAt: new Date().toISOString(),
    }));
    softDeleteScenarios([secondaryId], "merge");
    setMergeModal(null);
  };

  /* ----- Right-card finance inputs (masked on blur) ----- */
  const maskOnBlur = (key) => (e) => setFieldExternal(key, maskThousands(e.target.value));
  const unmaskOnFocus = (key) => (e) => {
    clearStickyFocus();
    setFieldExternal(key, String(e.target.value).replace(/,/g,""));
  };
  const setMortgageMode = (mode) => {
    if (guardReadOnly()) return;
    setForm((f) => ({
      ...f,
      useLoan: mode,
      ...(mode === "1" ? {
        downPct: String(f.downPct || "").trim() ? f.downPct : DEFAULTS.downPct,
        ratePct: String(f.ratePct || "").trim() ? f.ratePct : DEFAULTS.ratePct,
        termYears: String(f.termYears || "").trim() ? f.termYears : DEFAULTS.termYears,
      } : {}),
    }));
  };

  const structuredSummaryMetrics = useMemo(() => ([
    { label: "Monthly rent", value: fmtUSD(calc.rentMid) },
    { label: "OpEx before vacancy/mgmt", value: fmtUSD(calc.monthlyOperatingExpenses) },
    { label: "Mortgage payment", value: fmtUSD(calc.monthlyDebtService) },
    { label: "Monthly cash flow", value: fmtUSD(calc.monthlyCashFlow) },
    { label: "Cap rate", value: calc.capRate === null ? "-" : fmtPct(calc.capRate) },
    ...(calc.cashOnCash === null ? [] : [{ label: "Cash-on-cash", value: fmtPct(calc.cashOnCash) }]),
  ]), [calc]);
  const reportSourceLines = useMemo(() => getSourceFooter(autofillMeta), [autofillMeta]);
  const incompleteDataWarning = autofillMeta?.manual || autofillMeta?.dataAvailability?.propertyData === false
    ? "Some values are estimated because full property data was unavailable."
    : "";
  const riskFlags = useMemo(() => {
    const flags = [];
    if (calc.monthlyCashFlow < 0) flags.push("Negative cash flow");
    if (calc.breakEvenOcc != null && calc.breakEvenOcc > 0.9) flags.push("Break-even occupancy above 90%");
    if (calc.expenseRatio != null && calc.expenseRatio > 50) flags.push("OpEx ratio above 50%");
    return flags;
  }, [calc]);

  const _renderSummaryLine = (line, idx) => {
    const isBullet = line.startsWith("-") || line.startsWith("•");
    const cleaned = line.replace(/^[-•]\s*/, "");
    const parts = cleaned.split(/:\s+/, 2);
    const hasLabel = parts.length === 2 && parts[0].length < 40;
    const className = `summaryLine${isBullet ? " summaryBullet" : ""}`;
    return (
      <p key={`${idx}-${cleaned.slice(0, 12)}`} className={className}>
        {hasLabel ? (
          <>
            <span className="summaryLabel">{parts[0]}:</span> {parts[1]}
          </>
        ) : (
          cleaned
        )}
      </p>
    );
  };

  const inlineErrors = useMemo(() => {
    const errs = {};
    const rent = toNum(form.targetRent);
    const vac = toNum(form.vacancyRatePct);
    const mgmt = toNum(form.mgmtFeePct);
    if (rent < 0) errs.targetRent = "Target rent must be 0 or more.";
    if (vac < 0 || vac > 100) errs.vacancyRatePct = "Vacancy must be between 0 and 100.";
    if (mgmt < 0 || mgmt > 100) errs.mgmtFeePct = "Management fee must be between 0 and 100.";
    return errs;
  }, [form]);

  const currentSnapshot = useMemo(() => {
    return JSON.stringify(form);
  }, [form]);
  const isDirty = lastSavedSnapshot && currentSnapshot !== lastSavedSnapshot;
  const hasCurrentInput = useMemo(() => {
    const formChanged = Object.keys(DEFAULTS).some(
      (key) => String(form[key] ?? "") !== String(DEFAULTS[key] ?? "")
    );
    return formChanged || Boolean(autofillMeta);
  }, [form, autofillMeta]);
  const showCurrentInCompare = analysisReady || (hasCurrentInput && (!selectedId || isDirty));
  const currentComparison = useMemo(() => {
    if (!showCurrentInCompare) return null;
    const sourceValues = analysisReady ? analysisValues : form;
    const k = analysisReady ? calc : runCalc(form);
    const name = (scenarioName || "").trim() || "Current property";
    const address = String(sourceValues.address || "").trim();
    return {
      id: "current",
      name,
      address,
      rent: toNum(sourceValues.targetRent),
      cf: k.monthlyCashFlow,
      cap: k.capRate,
      dscr: k.dscr,
      coc: k.cashOnCash,
      updatedAt: null,
    };
  }, [showCurrentInCompare, analysisReady, analysisValues, form, calc, scenarioName]);
  const comparisonPortfolio = useMemo(() => {
    const rows = [];
    if (currentComparison) rows.push(currentComparison);
    const byId = new Map(scenariosForOrg.map((s) => [s.id, s]));
    const selectedCompareRows = compareIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((s) => {
        const k = runCalc(s.values || {});
        return {
          id: s.id,
          name: s.name,
          address: s.values?.address || "",
          rent: toNum(s.values?.targetRent),
          cf: k.monthlyCashFlow,
          cap: k.capRate,
          dscr: k.dscr,
          coc: k.cashOnCash,
          updatedAt: s.updatedAt || s.createdAt,
        };
      });
    const fallbackRows = selectedCompareRows.length ? selectedCompareRows : portfolio;
    fallbackRows.forEach((row) => {
      if (rows.length >= 8) return;
      if (rows.some((existing) => existing.id === row.id)) return;
      rows.push(row);
    });
    return rows;
  }, [portfolio, currentComparison, compareIds, scenariosForOrg]);
  const analysisChartData = useMemo(() => {
    return comparisonPortfolio.map((row) => ({
      name: row.name.length > 12 ? `${row.name.slice(0, 12)}...` : row.name,
      rent: Math.round(row.rent || 0),
      cashFlow: Math.round(row.cf || 0),
      capRate: row.cap == null ? null : Math.round(row.cap * 100) / 100,
      dscr: row.dscr == null ? null : Math.round(row.dscr * 100) / 100,
      coc: row.coc == null ? null : Math.round(row.coc * 100) / 100,
    }));
  }, [comparisonPortfolio]);
  const incomeExpenseChartData = useMemo(() => ([
    { name: "Monthly rent", amount: Math.round(calc.rentMid || 0) },
    { name: "Vacancy + Mgmt", amount: Math.round((calc.vacancy || 0) + (calc.mgmtFee || 0)) },
    { name: "OpEx", amount: Math.round(calc.monthlyOperatingExpenses || 0) },
    { name: "Mortgage", amount: Math.round(calc.monthlyDebtService || 0) },
    { name: "Cash flow", amount: Math.round(calc.monthlyCashFlow || 0) },
  ]), [calc]);
  const projectionChartData = useMemo(() => (
    (calc.projection || []).map((row) => ({
      year: `Year ${row.year}`,
      cashFlow: Math.round(row.annualCashFlow || 0),
      equity: Math.round(row.equity || 0),
      loanBalance: Math.round(row.loanBalance || 0),
    }))
  ), [calc]);
  const comparisonRows = useMemo(() => {
    const byId = new Map(scenariosForOrg.map((s) => [s.id, s]));
    const rows = [];
    if (currentComparison) rows.push(currentComparison);
    const baseIds = compareIds.length
      ? compareIds
      : currentComparison
        ? []
        : selectedId
          ? [selectedId]
          : [];
    baseIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .forEach((s) => {
        const k = runCalc(s.values || {});
        rows.push({
          id: s.id,
          name: s.name,
          address: s.values?.address || "",
          rent: toNum(s.values?.targetRent),
          cf: k.monthlyCashFlow,
          cap: k.capRate,
          dscr: k.dscr,
          coc: k.cashOnCash,
          updatedAt: s.updatedAt || s.createdAt,
        });
      });
    if (rows.length < 2) {
      const existing = new Set(rows.map((row) => row.id));
      portfolio.forEach((row) => {
        if (rows.length >= 3) return;
        if (existing.has(row.id)) return;
        rows.push({
          id: row.id,
          name: row.name,
          address: row.address || "",
          rent: row.rent,
          cf: row.cf,
          cap: row.cap,
          dscr: row.dscr,
          coc: row.coc,
          updatedAt: row.updatedAt,
        });
      });
    }
    return rows.slice(0, 4);
  }, [compareIds, selectedId, scenariosForOrg, portfolio, currentComparison]);
  const revertToLastSaved = () => {
    if (!lastSavedSnapshot) return;
    if (guardReadOnly()) return;
    try {
      const snap = JSON.parse(lastSavedSnapshot);
      if (snap) setForm(snap);
      setFormErrors({});
    } catch {}
  };

  /* ----- Hints (validation) ----- */
  const hints = [];
  if (toNum(form.vacancyRatePct) > 100 || toNum(form.vacancyRatePct) < 0) hints.push("Vacancy % should be 0-100 (clamped in calc).");
  if (toNum(form.mgmtFeePct) > 100 || toNum(form.mgmtFeePct) < 0) hints.push("Management % should be 0-100 (clamped in calc).");
  if (toNum(form.targetRent) < 0) hints.push("Target Rent can't be negative (treated as 0).");
  if (toNum(form.propertyTaxAnnual) < 0) hints.push("Property Tax can't be negative (treated as 0).");
  if (toNum(form.purchasePrice) && draftCalc.noi < 0) hints.push("NOI is negative - cap rate not meaningful.");

  const isDark = resolvedTheme === "dark";
  const chartText = isDark ? "#f8fafc" : "#1d1f22";
  const chartGrid = isDark ? "#2a3a52" : "#ddd8cf";
  const chartBarA = isDark ? "#74C6A7" : "#2D5A4C";
  const chartBarB = isDark ? "#9AD8BE" : "#1E3D34";
  const exportLimit = getUsageLimit(currentPlanId, "exports");
  const autofillLimit = getUsageLimit(currentPlanId, "autofill");
  const exportsLeft = exportLimit === Infinity ? null : Math.max(0, exportLimit - usage.exports);
  const autofillLeft = autofillLimit === Infinity ? null : Math.max(0, autofillLimit - usage.autofill);
  const areaLabel = unitSystem === "sqm" ? "Square meters" : "Square feet";
  const areaLabelShort = unitSystem === "sqm" ? "Sq M" : "Sq Ft";
  const exportTemplateLabel = exportTemplate === "investor" ? "Investor" : exportTemplate === "internal" ? "Internal" : "Lender";
  const checklistItems = [
    { id: "autofill", label: "Run autofill on an address", done: usage.autofill > 0 },
    { id: "save", label: "Save your first report", done: scenarios.length > 0 },
    { id: "compare", label: "Compare two reports", done: compareEver },
    { id: "export", label: "Export a report", done: usage.exports > 0 },
  ];
  const checklistDone = checklistItems.every((item) => item.done);
  const emailVerified = Boolean(user?.email_confirmed_at);
  const isActionBusy = [
    cloudStatus,
    billingStatus,
    portalStatus,
  ].includes("loading");
  const exportDiff = useMemo(() => {
    if (!lastExportSnapshot) return [];
    try {
      const previous = JSON.parse(lastExportSnapshot);
      return diffSnapshots(previous, form);
    } catch {
      return [];
    }
  }, [lastExportSnapshot, form]);
  const tourSteps = [
    { label: "Step 1", title: "Start a report", body: "Use Quick Add to capture an address and rent assumptions in one step." },
    { label: "Step 2", title: "Save and export", body: "Save your report, then export CSV/PDF from the top action bar." },
    { label: "Step 3", title: "Manage account", body: "Use Account to update your profile, subscription, and settings." },
  ];
  const currentTour = tourStep >= 0 ? tourSteps[tourStep] : null;
  const showTourCard = user && currentTour && !showAuthModal && !mergeModal && !["home", "insights", "pricing", "contact", "changelog", ...LEGAL_VIEW_IDS].includes(view);
  const showLegacyReportTable = false;
  const skipTour = () => setTourStep(-1);
  const nextTourStep = () => {
    if (tourStep === 0) setPage("rentmax");
    if (tourStep === 1) setRentmaxTab("analysis");
    if (tourStep >= tourSteps.length - 1) {
      setTourStep(-1);
      return;
    }
    setTourStep((step) => step + 1);
  };
  const submitNpsFeedback = () => {
    if (npsScore == null) return;
    setNpsStatus("loading");
    logEvent("feedback.nps.submit", { score: npsScore, comment: npsComment.trim() });
    if (typeof window !== "undefined") {
      safeStorageSet("rentmax_nps_done", "1");
    }
    setTimeout(() => {
      setNpsStatus("success");
      setShowNpsPrompt(false);
      setNpsComment("");
    }, 250);
  };

  useEffect(() => {
    if (checklistDone) setShowChecklist(false);
  }, [checklistDone]);

  if (typeof window !== "undefined" && window.location.pathname === "/auth/callback") {
    return (
      <div className={`appShell ${resolvedTheme === "dark" ? "theme-dark" : ""}`}>
        <div className="wrap">
          <div className="card">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Signing you in...</span>
            </div>
            <div className="row">
              <span className="mono">Please wait</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const breadcrumbs = (() => {
    if (view === "home") return ["Home"];
    if (view === "rentmax") {
      const tabLabels = {
        autofill: "Autofill",
        underwrite: "Underwrite",
        financing: "Financing",
        "ai-summary": "AI Summary",
        analysis: "Analysis",
        visuals: "Visuals",
      };
      return ["RentMax AI", tabLabels[rentmaxTab] || "Autofill"];
    }
    if (view === "reports") return ["RentMax AI", "Reports"];
    if (view === "insights") return ["RentMax AI", "Insights"];
    if (view === "pricing") return ["Pricing"];
    if (view === "account") return ["Account"];
    if (view === "contact") return ["Contact"];
    if (view === "changelog") {
      return ["Updates", "Changelog"];
    }
    if (LEGAL_VIEW_IDS.includes(view)) {
      const label = LEGAL_LINKS.find((link) => link.view === view)?.label || "Legal";
      return ["Legal", label];
    }
    return ["Home"];
  })();
  const activeBrand = brandingByOrg[activeOrgId] || {
    name: "RentMax AI",
    tag: "Simple rental analysis",
    accent: "",
    accent2: "",
  };
  const brandStyles = (activeBrand?.accent || activeBrand?.accent2)
    ? {
        "--accent": activeBrand.accent || "#2D5A4C",
        "--accent-2": activeBrand.accent2 || activeBrand.accent || "#1E3D34",
      }
    : undefined;

  return (
    <>
      <Styles />
      <Analytics />
      <SpeedInsights />
      <ErrorBoundary>
      <div className={`appShell ${resolvedTheme === "dark" ? "theme-dark" : ""} ${isActionBusy ? "appBusy" : ""}`} style={brandStyles}>
      {view === "rentmax" && (
        <PrintableReport
          name={scenarioName}
          values={analysisValues}
          calc={calc}
          summary={aiSummaryData || aiSummary}
          warnings={analysisWarnings}
          sourceLines={reportSourceLines}
          generatedAt={analysisGeneratedAt || new Date().toISOString()}
        />
      )}
      {isActionBusy && <div className="busyGuard" />}
      <div className="wrap">
        <div className="appLayout">
          <div>
            <header className="topBar">
              <button className="brand" type="button" onClick={() => setPage("home")} aria-label="Go to home">
                <div className="brandMark">RM</div>
                <div className="brandText">
                  <div className="brandName">{activeBrand.name || "RentMax AI"}</div>
                  <div className="brandTag">{activeBrand.tag || "Simple rental analysis"}</div>
                </div>
              </button>
              <div className="topRight">
                <div className="navTabs" role="tablist" aria-label="Primary">
                <button className={`navBtn ${view === "home" ? "active" : ""}`} type="button" onClick={() => setPage("home")}>
                  Home
                </button>
                <div className="navMenuWrap">
                  <button
                    className={`navBtn ${["rentmax","reports","insights"].includes(view) ? "active" : ""}`}
                    type="button"
                    onClick={() => {
                      setRentmaxMenuOpen((v) => !v);
                    }}
                  >
                    RentMax AI
                  </button>
                  {rentmaxMenuOpen && (
                    <div className="navMenu">
                      <button className="navMenuItem" type="button" onClick={() => setPage("rentmax")}>
                        Start Analysis
                      </button>
                      <button className="navMenuItem" type="button" onClick={() => setPage("reports")}>
                        Reports
                      </button>
                      <button className="navMenuItem" type="button" onClick={() => setPage("insights")}>
                        Insights
                      </button>
                    </div>
                  )}
                </div>
                <button className={`navBtn ${view === "pricing" ? "active" : ""}`} type="button" onClick={() => setPage("pricing")}>
                  Pricing
                </button>
                <button className={`navBtn ${view === "contact" ? "active" : ""}`} type="button" onClick={() => setPage("contact")}>
                  Contact
                </button>
                </div>
              <div className="topActions">
                <button
                  className="avatarBtn"
                  type="button"
                  onClick={() => {
                    setAccountTab("user");
                    setPage("account");
                  }}
                  aria-label="Account"
                >
                  <svg className="avatarIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c1.8-3.5 5-5 8-5s6.2 1.5 8 5" strokeLinecap="round" />
                  </svg>
                </button>
                {(isPaid) && <span className="proPill">{planLabel}</span>}
              </div>
              </div>
            </header>
            <div className="breadcrumbs">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb}-${idx}`}>
                  <span>{crumb}</span>
                  {idx < breadcrumbs.length - 1 && <span className="breadcrumbSep">/</span>}
                </React.Fragment>
              ))}
            </div>

        {!isOnline && (
          <div className="offlineBanner">
            <div>
              <div className="bannerTitle">You're offline.</div>
              <div className="bannerMeta">Edits are saved locally and will sync once you're back online.</div>
            </div>
            <div className="bannerActions">
              <span className="statusPill statusWarn">Offline</span>
            </div>
          </div>
        )}

        {isOnline && (shareContext || isReadOnly) && (
          <div className="shareBanner">
            <div>
              <div className="bannerTitle">
                {shareContext
                  ? `Shared report access: ${shareContext.role === "viewer" ? "Viewer (read-only)" : "Editor"}`
                  : "Access level: Viewer (read-only)"}
              </div>
              <div className="bannerMeta">
                {shareContext
                  ? `This link grants ${shareContext.role === "viewer" ? "view-only" : "editing"} access.`
                  : "Your role limits editing and exports."}
              </div>
              {readOnlyNotice && <div className="limitNote">{readOnlyNotice}</div>}
            </div>
            <div className="bannerActions">
              {isReadOnly && <span className="statusPill statusInactive">Read-only</span>}
              {shareContext && (
                <button className="btn btnSecondary" type="button" onClick={() => { setShareContext(null); setReadOnlyNotice(""); }}>
                  Exit shared view
                </button>
              )}
            </div>
          </div>
        )}

        {isOnline && !(shareContext || isReadOnly) && undoToast && (
          <div className="undoBanner">
            <div>
              <div className="bannerTitle">{undoToast.label}</div>
              <div className="bannerMeta">You can undo this action for a short time.</div>
            </div>
            <div className="bannerActions">
              <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios(undoToast.ids)}>
                Undo
              </button>
              <button className="ghostBtn" type="button" onClick={() => setUndoToast(null)}>
                Dismiss
              </button>
            </div>
          </div>
        )}
        <div className="printWatermark">RentMax AI - {exportTemplateLabel} Template</div>

        {!user && showAuthModal && (
          <div
            className="authOverlay"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowAuthModal(false)}
          >
            <div className="authModal authModalAuth" onClick={(e) => e.stopPropagation()}>
              <div className="authModalHeader">
                <div className="authBrandMark" aria-hidden="true">RM</div>
                <div>
                  <p className="authModalTitle">{authMode === "signup" ? "Create your account" : "Sign in to RentMax"}</p>
                  <p className="authModalSubtitle">
                    {authMode === "signup"
                      ? "Create an account to save reports, export files, and keep your analysis organized."
                      : "Access your reports, analysis history, and account settings."}
                  </p>
                </div>
                <button
                  className="ghostBtn authCloseButton"
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setShowAuthModal(false);
                    if (typeof window !== "undefined") {
                      safeSessionSet("rentmax_dismissed_login_prompt", "1");
                    }
                  }}
                >
                  X
                </button>
              </div>

              <div className="authFormStack">
                {GOOGLE_CLIENT_ID ? (
                  <div
                    className="googleIdentityButton"
                    ref={googleButtonRef}
                    aria-busy={authStatus === "loading"}
                  />
                ) : (
                  <button
                    className="btn btnSecondary authSocialButton"
                    type="button"
                    disabled={authStatus === "loading"}
                    onClick={() => setAuthError("Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID in Vercel and redeploy.")}
                  >
                    {authMode === "signup" ? "Sign up with Google" : "Continue with Google"}
                  </button>
                )}
              </div>

              <div className="authDivider" data-label="or">
                — or —
              </div>

              <div className="authFormStack">
                <input className="inputSm cloudInput" type="email" placeholder="Email" value={authEmail} onChange={(e)=>setAuthEmail(e.target.value)} />
                <input className="inputSm cloudInput" type="password" placeholder="Password" value={authPassword} onChange={(e)=>setAuthPassword(e.target.value)} />
              </div>
              <div className="authActions">
                {authMode === "signup" ? (
                  <button className="btn btnPrimary authPrimaryButton" type="button" disabled={authStatus==="loading"} onClick={signUpWithEmail} aria-busy={authStatus === "loading"}>
                    {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Create account"}
                  </button>
                ) : (
                  <>
                    <button className="btn btnPrimary authPrimaryButton" type="button" disabled={authStatus==="loading"} onClick={signInWithEmail} aria-busy={authStatus === "loading"}>
                      {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Sign in"}
                    </button>
                    <button className="btn btnSecondary authSecondaryButton" type="button" disabled={authStatus==="loading"} onClick={signInWithMagicLink} aria-busy={authStatus === "loading"}>
                      {authStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Email sign-in link"}
                    </button>
                  </>
                )}
              </div>
              {authMode === "signin" && showResendVerification && (
                <div className="cloudRow" style={{ marginTop: 10 }}>
                  <button className="ghostBtn" type="button" onClick={() => resendVerificationEmail(authEmail)}>
                    Resend verification email
                  </button>
                </div>
              )}
              {authError && <div className="cloudError" style={{ marginTop: 14 }}>{authError}</div>}
              {authInfo && <div className="supportCode" style={{ marginTop: 14 }}>{authInfo}</div>}
              <div className="authFooter">
                <div className="legalMicrocopy">
                  By continuing, you agree to the{" "}
                  <RoutedLink
                    view="terms-and-conditions"
                    onNavigate={(next) => {
                      setShowAuthModal(false);
                      setPage(next);
                    }}
                  >
                    Terms and Conditions
                  </RoutedLink>{" "}
                  and{" "}
                  <RoutedLink
                    view="privacy-policy"
                    onNavigate={(next) => {
                      setShowAuthModal(false);
                      setPage(next);
                    }}
                  >
                    Privacy Policy
                  </RoutedLink>.
                </div>
                <div className="authSwitchText">
                {authMode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      className="authSwitchButton"
                      type="button"
                      onClick={() => {
                        setAuthMode("signin");
                        setAuthError("");
                      }}
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    Need an account?{" "}
                    <button
                      className="authSwitchButton"
                      type="button"
                      onClick={() => {
                        setAuthMode("signup");
                        setAuthError("");
                      }}
                    >
                      Sign up
                    </button>
                  </>
                )}
                </div>
              </div>
            </div>
          </div>
        )}

        {historyModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setHistoryModal(null)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Version history</h3>
                  <p className="sidePanelSub">Restore a previous snapshot of this report.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setHistoryModal(null)}>Close</button>
              </div>
              <div className="sidePanelBody">
                {(() => {
                  const scenario = scenarios.find((s) => s.id === historyModal);
                  const history = Array.isArray(scenario?.history) ? scenario.history : [];
                  if (!scenario) {
                    return <div className="limitNote">Report not found.</div>;
                  }
                  return (
                    <div style={{ display: "grid", gap: 10 }}>
                      <div className="limitNote">Current: {scenario.name}</div>
                      {history.length === 0 ? (
                        <div className="limitNote">No history yet. Save changes to create versions.</div>
                      ) : (
                        history.map((h) => (
                          <div key={h.id} className="row" style={{ paddingTop: 0 }}>
                            <span className="label">{formatDate(h.savedAt, { dateStyle: "medium", timeStyle: "short" })}</span>
                            <span className="mono">{h.name || scenario.name}</span>
                            <button className="btn btnSecondary" type="button" onClick={() => restoreScenarioVersion(scenario.id, h.id)}>
                              Restore
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })()}
              </div>
            </aside>
          </>
        )}

        {shareModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setShareModal(null)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Share report</h3>
                  <p className="sidePanelSub">Generate a link with viewer or editor access.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setShareModal(null)}>Close</button>
              </div>
              <div className="sidePanelBody">
                <div className="cloudRow">
                  <label className="label">Access</label>
                  <select
                    className="selectSm"
                    value={shareModal.role}
                    onChange={(e) => setShareModal((prev) => ({ ...prev, role: e.target.value }))}
                  >
                    <option value="viewer">Viewer (read-only)</option>
                    <option value="editor">Editor (can edit)</option>
                  </select>
                </div>
                <div className="cloudRow" style={{ marginTop: 10 }}>
                  <button className="btn btnPrimary" type="button" onClick={generateShareLink}>Generate link</button>
                  {shareModal.link && (
                    <button className="btn btnSecondary" type="button" onClick={() => copyToClipboard(shareModal.link)}>Copy link</button>
                  )}
                </div>
                {shareModal.link && (
                  <div className="limitNote" style={{ marginTop: 8 }}>
                    {shareModal.link}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}

        {mergeModal && (
          <div className="authOverlay" role="dialog" aria-modal="true" onClick={() => setMergeModal(null)}>
            <div className="authModal" onClick={(e) => e.stopPropagation()}>
              <h3 className="authModalTitle">Merge reports</h3>
              <p className="authModalSubtitle">Choose which report to keep. The other will move to Trash.</p>
              <div style={{ display: "grid", gap: 10 }}>
                {(mergeModal.ids || []).map((id) => {
                  const scenario = scenarios.find((s) => s.id === id);
                  return (
                    <label key={id} className="row" style={{ paddingTop: 0 }}>
                      <input
                        type="radio"
                        name="mergePrimary"
                        checked={mergeModal.primaryId === id}
                        onChange={() => setMergeModal((prev) => ({ ...prev, primaryId: id }))}
                      />
                      <span className="label">{scenario?.name || "Untitled"}</span>
                      <span className="limitNote">{scenario?.values?.address || "No address"}</span>
                    </label>
                  );
                })}
              </div>
              <div className="reportActions" style={{ marginTop: 14 }}>
                <button className="btn btnPrimary" type="button" onClick={applyMerge}>Merge reports</button>
                <button className="btn btnSecondary" type="button" onClick={() => setMergeModal(null)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {trashModal && (
          <>
            <div className="sidePanelOverlay" onClick={() => setTrashModal(false)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Trash</h3>
                  <p className="sidePanelSub">Restore or permanently remove reports.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setTrashModal(false)}>Close</button>
              </div>
              <div className="sidePanelBody">
                {deletedScenariosForOrg.length === 0 ? (
                  <div className="limitNote">Trash is empty.</div>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {deletedScenariosForOrg.map((s) => (
                      <div key={s.id} className="row" style={{ paddingTop: 0 }}>
                        <div>
                          <div className="label">{s.name || "Untitled"}</div>
                          <div className="limitNote">Deleted {formatDate(s.deletedAt, { dateStyle: "medium", timeStyle: "short" })}</div>
                        </div>
                        <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios([s.id])}>Restore</button>
                        <button className="btn btnDanger" type="button" onClick={() => purgeScenarios([s.id])}>Delete forever</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}


        {quickAddPanelOpen && (
          <>
            <div className="sidePanelOverlay" onClick={() => setQuickAddPanelOpen(false)} />
            <aside className="sidePanel" role="dialog" aria-modal="true">
              <div className="sidePanelHeader">
                <div>
                  <h3 className="sidePanelTitle">Quick add property</h3>
                  <p className="sidePanelSub">Capture a property and generate a report in seconds.</p>
                </div>
                <button className="ghostBtn" type="button" onClick={() => setQuickAddPanelOpen(false)}>Close</button>
              </div>
              <div className="sidePanelBody">
                <label className="label">Address</label>
                <input
                  className="inputSm"
                  type="text"
                  value={quickAddForm.address}
                  onChange={(e) => setQuickAddForm((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="123 Main St, City, ST"
                />
                <div className="cloudRow">
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.beds}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, beds: e.target.value }))}
                    placeholder="Beds"
                  />
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.baths}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, baths: e.target.value }))}
                    placeholder="Baths"
                  />
                </div>
                <div className="cloudRow">
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.sqft}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, sqft: e.target.value }))}
                    placeholder={areaLabel}
                  />
                  <input
                    className="inputSm cloudInput"
                    type="text"
                    inputMode="numeric"
                    value={quickAddForm.targetRent}
                    onChange={(e) => setQuickAddForm((prev) => ({ ...prev, targetRent: e.target.value }))}
                    placeholder="Target rent"
                  />
                </div>
              </div>
              <div className="sidePanelFooter">
                <button className="btn btnSecondary" type="button" onClick={() => setQuickAddPanelOpen(false)}>Cancel</button>
                <button className="btn btnPrimary" type="button" onClick={saveQuickAddProperty}>Save property</button>
              </div>
            </aside>
          </>
        )}

        {user && view !== "pricing" && isOnline && !(shareContext || isReadOnly) && !undoToast && !proStatusNote && showPremiumBanner && !hasPremier && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax AI {nextUpgradePlanLabel}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {isPro ? `Upgrade to ${premierPlanLabel} for unlimited exports and autofills.` : `Upgrade to ${proPlanLabel} for higher limits.`}
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="btn btnPrimary" type="button" onClick={() => setPage("pricing")}>View Pricing</button>
              <button
                className="ghostBtn"
                type="button"
                onClick={() => {
                  setShowPremiumBanner(false);
                  if (typeof window !== "undefined") {
                    safeSessionSet("rentmax_dismissed_premium_banner", "1");
                  }
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {isOnline && !(shareContext || isReadOnly) && !undoToast && proStatusNote && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax AI Billing</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {proStatusNote}
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="ghostBtn" type="button" onClick={() => setProStatusNote("")}>Dismiss</button>
            </div>
          </div>
        )}

        {showTourCard && (
          <div className="tourCard" role="status" aria-live="polite">
            <div className="tourTop">
              <div>
                <div className="tourMeta">{currentTour.label}</div>
                <div className="tourTitle">{currentTour.title}</div>
              </div>
              <div className="tourDots" aria-hidden="true">
                {tourSteps.map((step, index) => (
                  <span key={step.label} className={`tourDot ${index === tourStep ? "active" : ""}`} />
                ))}
              </div>
            </div>
            <div className="tourProgress" aria-hidden="true">
              <div className="tourProgressFill" style={{ width: `${((tourStep + 1) / tourSteps.length) * 100}%` }} />
            </div>
            <div className="tourBody">{currentTour.body}</div>
            <div className="reportActions">
              <button className="btn btnSecondary" type="button" onClick={skipTour}>Dismiss</button>
              <button className="btn btnPrimary" type="button" onClick={nextTourStep}>
                {tourStep === 0 ? "Start demo" : tourStep + 1 >= tourSteps.length ? "Finish" : "Next"}
              </button>
            </div>
          </div>
        )}

        {view === "home" ? (
          <Home
            onLaunchRentmax={() => setPage("rentmax")}
            onShowAuth={() => setShowAuthModal(true)}
            isSignedIn={Boolean(user)}
            showChecklist={showChecklist && !checklistDone}
            checklistItems={checklistItems}
            onDismissChecklist={() => setShowChecklist(false)}
            onNavigate={setPage}
          />
        ) : protectedViews.has(view) && !user ? (
          <section className="homeHero">
            <div className="homeHeroContent">
              <div className="homeEyebrow">Account required</div>
              <h2 className="homeTitle">Sign in to use RentMax AI.</h2>
              <p className="homeSubtitle">
                Create an account or sign in to access saved reports, insights, and exports.
              </p>
              <button
                className="btn btnPrimary marketingHeroButton"
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  setAuthError("");
                  setShowAuthModal(true);
                }}
              >
                Sign in / Create account
              </button>
            </div>
          </section>
        ) : view === "reports" ? (
          <ReportsPage
            reports={reportList}
            onLoadReport={(id) => {
              loadScenario(id);
              setRentmaxTab("analysis");
              setPage("rentmax");
            }}
            onDeleteReport={deleteReportById}
            globalSearch={globalSearch}
            onStartReport={() => setPage("rentmax")}
            loading={reportsLoading}
          />
        ) : view === "insights" ? (
          <InsightsPage
            onLaunchRentmax={() => setPage("rentmax")}
            onViewPricing={() => setPage("pricing")}
          />
        ) : view === "pricing" ? (
          <PricingPage
            onStartPro={startCheckout}
            isSignedIn={Boolean(user)}
            isPro={isPro}
            isPremier={isPremier}
            isEnterprise={isEnterprise}
            onContactSales={() => setPage("contact")}
            onNavigate={setPage}
            onRequireAuth={(tier) => {
              setShowAuthModal(true);
              setAuthError(getUpgradeAuthMessage(tier));
            }}
          />
        ) : view === "account" ? (
          <AccountPage
            user={user}
            isPro={isPro}
            isPremier={isPremier}
            isEnterprise={isEnterprise}
            accountTab={accountTab}
            onAccountTabChange={setAccountTab}
            billingInfo={billingInfo}
            billingStatus={billingStatus}
            billingError={billingError}
            usage={usage}
            onRefreshBilling={loadBillingInfo}
            onOpenPortal={openBillingPortal}
            portalStatus={portalStatus}
            portalError={portalError}
            onContactSupport={() => setPage("contact")}
            onNavigate={setPage}
            emailVerified={emailVerified}
            onResendVerification={() => resendVerificationEmail(user?.email)}
            locale={locale}
            currency={currency}
            unitSystem={unitSystem}
            onLocaleChange={setLocale}
            onCurrencyChange={setCurrency}
            onUnitSystemChange={setUnitSystem}
            theme={theme}
            onThemeChange={setTheme}
            onShowAuth={() => {
              setAuthError("");
              setShowAuthModal(true);
            }}
            orgs={orgs}
            activeOrgId={activeOrgId}
            onChangeOrg={setActiveOrgId}
            onAddOrg={addOrg}
            passwordNew={passwordNew}
            passwordConfirm={passwordConfirm}
            onPasswordChange={setPasswordNew}
            onPasswordConfirmChange={setPasswordConfirm}
            onUpdatePassword={updatePassword}
            passwordStatus={passwordStatus}
            passwordError={passwordError}
            profileFirstName={profileFirstName}
            profileLastName={profileLastName}
            profileIsDirty={
              profileFirstName.trim() !== profileSavedName.first.trim() ||
              profileLastName.trim() !== profileSavedName.last.trim()
            }
            onProfileFirstNameChange={setProfileFirstName}
            onProfileLastNameChange={setProfileLastName}
            onSaveProfile={updateProfile}
            profileStatus={profileStatus}
            profileError={profileError}
            twoFactorEnabled={twoFactorEnabled}
            mfaStatus={mfaStatus}
            mfaError={mfaError}
            mfaQrCode={mfaQrCode}
            mfaCode={mfaCode}
            onMfaCodeChange={setMfaCode}
            onEnableMfa={enableMfa}
            onVerifyMfa={verifyMfa}
            onDisableMfa={disableMfa}
            activeSessions={activeSessions}
            onRevokeSession={revokeSession}
            onSignOutOthers={signOutOtherSessions}
            onSignOut={signOut}
          />
        ) : LEGAL_VIEW_IDS.includes(view) ? (
          <LegalPage
            page={view}
            onNavigate={setPage}
          />
        ) : view === "changelog" ? (
          <ChangelogPage />
        ) : view === "contact" ? (
          <ContactPage onNavigate={setPage} />
        ) : (
          <div className={`rentmaxShell ${autofillStatus === "loading" ? "loading" : ""}`}>
          <div className="rentmaxContent">
          <section className="homeHero" style={{ marginBottom: 24 }}>
            <div className="homeHeroContent">
              <div className="homeEyebrow">RentMax AI analysis</div>
              <h2 className="homeTitle">Check the rental in a guided flow.</h2>
              <p className="homeSubtitle">
                Autofill what you can, underwrite the basics, choose financing, then generate the summary and report.
              </p>
            </div>
            <div className="homeStats">
              <div className="homeStat">
                <div className="homeStatLabel">Rent</div>
                <div className="homeStatValue">Monthly income</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Cash flow</div>
                <div className="homeStatValue">Expenses + mortgage</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Report</div>
                <div className="homeStatValue">Print-ready PDF</div>
              </div>
            </div>
          </section>
          {!user && (
            <div className="summaryWarning" style={{ marginBottom: 16 }}>
              {guestAnalysisUsed
                ? "Your free guest analysis is used. Create an account or sign in to generate more reports, save, or export."
                : "You can generate one analysis without an account. Create an account to save reports, export files, or run more analyses."}
            </div>
          )}
          <div className="rentmaxTabs">
            {[
              ["autofill", "Autofill"],
              ["underwrite", "Underwrite"],
              ["financing", "Financing"],
              ["ai-summary", "AI Summary"],
              ["analysis", "Analysis"],
              ["visuals", "Visuals"],
            ].map(([id, label]) => (
              <button
                key={id}
                className={`rentmaxTab ${rentmaxTab === id ? "rentmaxTabActive" : ""}`}
                type="button"
                data-testid={`rentmax-tab-${id}`}
                onClick={() => setRentmaxTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {rentmaxTab === "ai-summary" && (
            <div className="summaryCenterWrap">
              <div className="summaryBox summaryBoxWide">
                <div className="summaryHeader">
                  <span className="pillTag">AI Summary</span>
                  <div className="summaryTitle">Property Summary</div>
                </div>
                {autofillMeta?.matchedAddress && (
                  <div className="summaryMeta">Matched: {autofillMeta.matchedAddress}</div>
                )}
                {!analysisReady ? (
                  <EmptyState
                    title="Generate the analysis when the draft is ready."
                    text="The final report will use the reviewed values, not every keystroke while you edit."
                    actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
                  />
                ) : lookupStatus === "searching" ? (
                  <LoadingProgressCard activeStep={lookupStep} />
                ) : (
                  <StructuredAISummary
                    summary={aiSummaryData || aiSummary}
                    metrics={structuredSummaryMetrics}
                    calc={calc}
                    warning={incompleteDataWarning}
                    emptyActions={[
                      { label: "Start Analysis", primary: true, onClick: () => setRentmaxTab("autofill") },
                      { label: "Enter property details manually", onClick: () => {
                        setLookupStatus("manual");
                        setRentmaxTab("autofill");
                      } },
                    ]}
                  />
                )}
                {aiSummaryError && <div className="summaryError">{aiSummaryError}</div>}
              </div>
            </div>
          )}
          <div className="grid" style={{ gridTemplateColumns: "1fr" }}>
          {rentmaxTab === "autofill" && (
          <section className="card">
  <div className="sectionEyebrow">Autofill</div>
  <h3 className="sectionTitle">Start with the address</h3>
  <div className="sectionSub">Autofill the property when possible, or continue with manual details.</div>
  <div className="workflowSteps" aria-label="Analysis workflow">
    <span className="workflowStep active">1. Autofill</span>
    <span className={`workflowStep ${form.targetRent && toNum(form.targetRent) > 0 ? "complete" : ""}`}>2. Underwrite</span>
    <span className={`workflowStep ${draftCalc.monthlyDebtService > 0 ? "complete" : ""}`}>3. Financing</span>
    <span className={`workflowStep ${analysisReady && !analysisIsStale ? "complete" : ""}`}>4. Summary</span>
  </div>
  <div className="sectionRule" />
  <div className="addressFieldHeader">
    <div>
      <div className="addressTitleRow">
        <label className="addressLabel" htmlFor="property-address-input">Property Address</label>
        <span className="addressBadge">AI Autofill</span>
      </div>
      <div className="addressHint">Autofill the draft, then edit any numbers before analysis.</div>
    </div>
    <span className="label">Optional</span>
  </div>
  <div className="autoRow">
    <div className="autoWrap">
      <input
        id="property-address-input"
        className="inputSm"
        data-testid="property-address-input"
        type="text"
        placeholder="Type an address (e.g., 123 Main Street, San Francisco, CA 94127)"
        value={form.address}
        onChange={(e) => {
          clearStickyFocus();
          setFieldExternal("address", e.target.value);
          setSelectedAddress(null);
          setLookupStatus("idle");
          setLookupError("");
          setAutofillError("");
          setFormErrors((errs) => ({ ...errs, address: "" }));
          setShowSuggestions(true);
        }}
        onFocus={() => {
          clearStickyFocus();
          setShowSuggestions(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            runAutofill();
          }
        }}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
        disabled={isReadOnly}
      />
      {showSuggestions && addressSuggestions.length > 0 && (
        <div className="autoList">
          {addressSuggestions.map((item) => (
            <button
              key={item.id || item.label}
              type="button"
              className="autoItem"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const selected = makeSelectedAddress(item, item.raw);
                setSelectedAddress(selected);
                setFieldExternal("address", item.label);
                setShowSuggestions(false);
                runAutofill(item.label, selected);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
    <button
      className="btn btnPrimary"
      type="button"
      onClick={() => runAutofill()}
      disabled={autofillStatus === "loading" || isReadOnly}
      aria-busy={autofillStatus === "loading"}
    >
      {autofillStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Autofill"}
    </button>
  </div>
  <div className="autoHint">Autofill fills the draft fields. You can edit every number before generating the final analysis.</div>
  {autofillLimit !== Infinity && (
    <div className="limitNote">
      {planLabel} plan: {autofillLeft} autofills left this month.
    </div>
  )}
  {formErrors.address && <div className="errorInline">{formErrors.address}</div>}
  {autofillError && (
    <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginTop: 6 }}>
      <div className="errorInline" style={{ margin: 0 }}>{autofillError}</div>
      <button className="ghostBtn" type="button" onClick={() => runAutofill()} disabled={autofillStatus === "loading" || isReadOnly}>
        Retry autofill
      </button>
      <button className="ghostBtn" type="button" onClick={() => setPage("contact")}>
        Contact support
      </button>
    </div>
  )}
  {lookupStatus === "searching" && <LoadingProgressCard activeStep={lookupStep} />}
  {["not_found", "manual", "error"].includes(lookupStatus) && lookupStatus !== "searching" && (
    <PropertyLookupFallback
      value={manualPropertyData}
      onChange={setManualPropertyData}
      onContinue={continueWithManualEntry}
      onRetry={() => {
        setLookupStatus("idle");
        setLookupError("");
        setAutofillError("");
      }}
      isLoading={autofillStatus === "loading"}
      readOnly={isReadOnly}
      error={lookupError}
    />
  )}
  {analysisNotice && <div className="summaryWarning" style={{ marginTop: 10 }}>{analysisNotice}</div>}
  <RentEvidencePanel evidence={autofillMeta?.rentEvidence} />
  {analysisIsStale && <div className="summaryWarning" style={{ marginTop: 10 }}>You changed the draft after the last analysis. Click Generate Analysis to refresh the results.</div>}
  <div className="reportActions">
    <button className="btn btnPrimary" type="button" onClick={() => setRentmaxTab("underwrite")}>
      Continue to Underwrite
    </button>
  </div>

          </section>
          )}

          {rentmaxTab === "underwrite" && (
          <section className="card">
            <div className="sectionEyebrow">Underwrite</div>
            <h3 className="sectionTitle">Property, rent, and expenses</h3>
            <div className="sectionSub">Edit the property facts and operating assumptions. The live preview updates immediately.</div>
            {analysisIsStale && <div className="summaryWarning" style={{ marginTop: 10 }}>You changed the draft after the last analysis. Generate again from Financing when ready.</div>}
            <div className="sectionRule" />
            <div className="underwritingSplit">
              <div className="underwritingMain">
                <Inputs
                  values={form}
                  setField={setField}
                  activeField={activeField}
                  selection={selection}
                  onFocusField={setActiveField}
                  errors={{ ...inlineErrors, ...formErrors }}
                  readOnly={isReadOnly}
                  areaLabel={areaLabel}
                />
                <div className="reportActions">
                  <button className="btn btnSecondary" type="button" onClick={() => setRentmaxTab("autofill")}>Back to Autofill</button>
                  <button className="btn btnPrimary" type="button" onClick={() => setRentmaxTab("financing")}>Continue to Financing</button>
                </div>
              </div>
              <DraftPreviewPanel values={form} calc={draftCalc} areaLabelShort={areaLabelShort} />
            </div>
          </section>
          )}

          {rentmaxTab === "financing" && (
          <section className="card">
            <div className="sectionEyebrow">Financing</div>
            <h3 className="sectionTitle">Choose how mortgage is entered</h3>
            <div className="sectionSub">Use the calculator for a quick loan estimate, or switch to manual if you already know the payment.</div>
            <div className="segmentedControl" role="group" aria-label="Mortgage entry mode">
              <button className={`segmentBtn ${String(form.useLoan || "1") === "1" ? "active" : ""}`} type="button" onClick={() => setMortgageMode("1")} disabled={isReadOnly}>
                Calculate mortgage
              </button>
              <button className={`segmentBtn ${String(form.useLoan || "1") === "0" ? "active" : ""}`} type="button" onClick={() => setMortgageMode("0")} disabled={isReadOnly}>
                Manual mortgage
              </button>
            </div>
            <div className="sectionRule" />
            <div className="underwritingSplit">
              <div className="underwritingMain">
                <div className="financeGrid">
                  <label className="fieldStack">
                    <span className="label">Purchase price</span>
                    <input
                      className="inputSm mono"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={form.purchasePrice}
                      onFocus={unmaskOnFocus("purchasePrice")}
                      onBlur={maskOnBlur("purchasePrice")}
                      onChange={(e) => setFieldExternal("purchasePrice", e.target.value)}
                      disabled={isReadOnly}
                    />
                    {formErrors.purchasePrice && <div className="errorInline">{formErrors.purchasePrice}</div>}
                  </label>
                  {String(form.useLoan || "1") === "1" ? (
                    <>
                      <label className="fieldStack">
                        <span className="label">Down payment %</span>
                        <input className="inputSm mono" type="text" inputMode="numeric" value={form.downPct} onChange={(e) => setFieldExternal("downPct", e.target.value)} disabled={isReadOnly} />
                        {formErrors.downPct && <div className="errorInline">{formErrors.downPct}</div>}
                      </label>
                      <label className="fieldStack">
                        <span className="label">Interest rate %</span>
                        <input className="inputSm mono" type="text" inputMode="decimal" value={form.ratePct} onChange={(e) => setFieldExternal("ratePct", e.target.value)} disabled={isReadOnly} />
                        {formErrors.ratePct && <div className="errorInline">{formErrors.ratePct}</div>}
                      </label>
                      <label className="fieldStack">
                        <span className="label">Loan term (years)</span>
                        <input className="inputSm mono" type="text" inputMode="numeric" value={form.termYears} onChange={(e) => setFieldExternal("termYears", e.target.value)} placeholder="30" disabled={isReadOnly} />
                        {formErrors.termYears && <div className="errorInline">{formErrors.termYears}</div>}
                      </label>
                    </>
                  ) : (
                    <label className="fieldStack">
                      <span className="label">Manual mortgage payment</span>
                      <input className="inputSm mono" type="text" inputMode="numeric" value={form.mortgagePI} onFocus={unmaskOnFocus("mortgagePI")} onBlur={maskOnBlur("mortgagePI")} onChange={(e) => setFieldExternal("mortgagePI", e.target.value)} disabled={isReadOnly} />
                      {formErrors.mortgagePI && <div className="errorInline">{formErrors.mortgagePI}</div>}
                    </label>
                  )}
                  <label className="fieldStack">
                    <span className="label">Closing costs %</span>
                    <input className="inputSm mono" type="text" inputMode="decimal" value={form.closingCostPct} onChange={(e) => setFieldExternal("closingCostPct", e.target.value)} disabled={isReadOnly} />
                    {formErrors.closingCostPct && <div className="errorInline">{formErrors.closingCostPct}</div>}
                  </label>
                  <label className="fieldStack">
                    <span className="label">Other monthly costs</span>
                    <input className="inputSm mono" type="text" inputMode="numeric" value={form.otherMonthlyCosts} onFocus={unmaskOnFocus("otherMonthlyCosts")} onBlur={maskOnBlur("otherMonthlyCosts")} onChange={(e) => setFieldExternal("otherMonthlyCosts", e.target.value)} placeholder="0" disabled={isReadOnly} />
                    {formErrors.otherMonthlyCosts && <div className="errorInline">{formErrors.otherMonthlyCosts}</div>}
                  </label>
                </div>
                <div className="financeSummaryGrid" aria-label="Financing summary">
                  <div className="financeSummaryItem">
                    <span className="label">Loan amount</span>
                    <strong>{fmtUSD(draftCalc.loanAmount)}</strong>
                  </div>
                  <div className="financeSummaryItem">
                    <span className="label">Principal and interest</span>
                    <strong>{fmtUSD(draftCalc.monthlyPI)}</strong>
                  </div>
                  <div className="financeSummaryItem">
                    <span className="label">Total debt payment</span>
                    <strong>{fmtUSD(draftCalc.monthlyDebtService)}</strong>
                  </div>
                </div>
                {analysisWarnings.length > 0 && (
                  <div className="warningList">
                    {analysisWarnings.map((warning) => <div key={warning} className="limitNote">{warning}</div>)}
                  </div>
                )}
                <div className="analysisActionBar">
                  <div>
                    <div className="label">Ready to run?</div>
                    <div className="limitNote">Generate Analysis creates the AI summary, report metrics, charts, and exports from this draft.</div>
                  </div>
                  <button className="btn btnPrimary" type="button" onClick={generateAnalysis} disabled={isReadOnly}>
                    Generate Analysis
                  </button>
                </div>
              </div>
              <DraftPreviewPanel values={form} calc={draftCalc} areaLabelShort={areaLabelShort} />
            </div>
          </section>
          )}

          {/* RIGHT: Actions + Finance + Results + Slider + Portfolio */}
          {rentmaxTab === "analysis" && !analysisReady && (
          <section className="card">
            <EmptyState
              title="No generated analysis yet."
              text="Review the fields, then click Generate Analysis to create the final cash-flow report."
              actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
            />
          </section>
          )}
          {rentmaxTab === "analysis" && analysisReady && (
          <section className="card">
            <div className="snapshotHeader">
              <div>
                <div className="sectionEyebrow">Final analysis</div>
                <div className="snapshotTitle">Rental performance</div>
                <div className="sectionSub">The generated report uses the reviewed inputs, not live edits.</div>
              </div>
              <div>
                <div className="snapshotLabel">Save + export</div>
              </div>
            </div>
            <div className="barSticky">
              <div className="bar snapshotActions snapshotActionsCompact">
                <div className="toolbarGroup">
                  <input
                    className="inputSm inputCompact"
                    data-testid="report-name-input"
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="Report name"
                    disabled={isReadOnly}
                  />
                  <button className="btn btnPrimary btnCompact" data-testid="save-report-button" type="button" onClick={updateCurrentScenario} disabled={isReadOnly}>
                    {selectedId ? "Save report" : "Save"}
                  </button>
                  <div className="menuWrap">
                    <button
                      className="btn btnSecondary btnCompact"
                      type="button"
                      onClick={() => {
                        setReportActionsMenuOpen((o) => !o);
                        setExportMenuOpen(false);
                        setImportMenuOpen(false);
                      }}
                    >
                      Report actions
                    </button>
                    {reportActionsMenuOpen && (
                      <div className="menuList">
                        {selectedId && (
                          <button className="btn" type="button" onClick={saveScenario} disabled={isReadOnly}>Save copy</button>
                        )}
                        <button className="btn" type="button" onClick={revertToLastSaved} disabled={!isDirty || isReadOnly}>Revert</button>
                        <button className="btn" type="button" onClick={renameScenario} disabled={!selectedId || isReadOnly}>Rename Report</button>
                        <button className="btn" type="button" onClick={() => selectedId && duplicateScenario(selectedId)} disabled={!selectedId || isReadOnly}>Duplicate Report</button>
                        <button className="btn btnDanger" type="button" onClick={deleteScenario} disabled={!selectedId || isReadOnly}>Delete Report</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="toolbarGroup">
                  <select className="selectSm selectCompact reportSelect" ref={selectRef} value={selectedId} onChange={(e)=>setSelectedId(e.target.value)}>
                    <option value="">Load report...</option>
                    {scenariosForOrg.map((s)=>(
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <button className="btn btnSecondary btnCompact" type="button" onClick={() => selectedId && loadScenario(selectedId)} disabled={!selectedId}>Load</button>
                </div>

                <div className="toolbarGroup">
                  <div className="menuWrap">
                    <button
                      className="btn btnSecondary btnCompact"
                      type="button"
                      onClick={() => {
                        setExportMenuOpen((o) => !o);
                        setImportMenuOpen(false);
                        setReportActionsMenuOpen(false);
                      }}
                      disabled={!canExport}
                    >
                      Export
                    </button>
                    {exportMenuOpen && (
                      <div className="menuList">
                        {!canExport && (
                          <div className="limitNote">Viewer role cannot export reports.</div>
                        )}
                        <button className="btn" type="button" onClick={downloadCSV} disabled={!canExport}>
                          Export Report CSV
                        </button>
                        <button className="btn" type="button" onClick={printPDF} disabled={!canExport}>
                          Print/PDF
                        </button>
                        {exportLimit !== Infinity && (
                          <div className="limitNote">
                            {planLabel} plan exports left this month: {exportsLeft}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>

              {/* Bulk CSV mapping/preview */}
              {csvMap && (
                <div style={{ marginTop: 10, borderTop: "1px solid #1f2a44", paddingTop: 10 }}>
                  <div className="row" style={{ paddingTop: 0 }}>
                    <span className="label">CSV Column Mapping</span>
                    <span className="muted">Choose which CSV columns map to fields</span>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                    {["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears","closingCostPct","otherMonthlyCosts"].map((key)=>(
                      <div key={key} className="row" style={{ paddingTop:0 }}>
                        <span className="label" style={{ textTransform:"none" }}>{key}</span>
                        <select className="selectSm" value={csvMap.map[key]||""}
                          onChange={(e)=>setCsvMap((m)=>({...m, map:{ ...m.map, [key]: e.target.value }}))}>
                          <option value="">-</option>
                          {csvMap.headers.map((h)=> <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  {csvValidation && (
                    <div style={{ marginTop: 10 }}>
                      <div className="limitNote">Rows detected: {csvValidation.total}</div>
                      <div className="limitNote">Valid rows: {csvValidation.validRowsCount}</div>
                      {csvValidation.missingMap.length > 0 && (
                        <div className="errorInline">Map required columns: {csvValidation.missingMap.join(", ")}</div>
                      )}
                      {csvValidation.missingRowsCount > 0 && (
                        <div className="limitNote">{csvValidation.missingRowsCount} rows are missing required fields.</div>
                      )}
                    </div>
                  )}
                  <div className="toggleRow" style={{ marginTop: 10 }}>
                    <span className="label">Skip invalid rows</span>
                    <input type="checkbox" checked={csvSkipInvalid} onChange={(e) => setCsvSkipInvalid(e.target.checked)} />
                  </div>
                  <div className="bar" style={{ justifyContent:"flex-start", marginTop:10 }}>
                    <button className="btn" type="button" onClick={commitCsvImport} disabled={csvValidation?.missingMap?.length > 0 || isReadOnly}>Import Rows</button>
                    <button className="btn" type="button" onClick={()=>setCsvMap(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>

            <div className="metricGrid landlordMetricGrid">
              <div className="metricCard">
                <div className="label">Monthly rent</div>
                <div className="metricValue">{fmtUSD(calc.rentMid)}</div>
                <div className="metricHint">Reviewed target rent</div>
              </div>
              <div className="metricCard">
                <div className="label">Operating expenses</div>
                <div className="metricValue">{fmtUSD(calc.monthlyOperatingExpenses)}</div>
                <div className="metricHint">Before vacancy and management</div>
              </div>
              <div className="metricCard">
                <div className="label">Vacancy + management</div>
                <div className="metricValue">{fmtUSD(calc.vacancy + calc.mgmtFee)}</div>
                <div className="metricHint">{fmtPct(calc.vacPct)} vacancy + {fmtPct(calc.mgmtPct)} management</div>
              </div>
              <div className="metricCard">
                <div className="label">Mortgage payment</div>
                <div className="metricValue">{fmtUSD(calc.monthlyDebtService)}</div>
                <div className="metricHint">Principal + interest</div>
              </div>
              <div className="metricCard">
                <div className="label">Net monthly cash flow</div>
                <div className={`metricValue ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</div>
                <div className="metricHint">After vacancy, management, OpEx, and debt</div>
              </div>
              <div className="cashFlowBridge" aria-label="Monthly cash flow breakdown">
                <div className="cashFlowStep">
                  <span className="label">Monthly rent</span>
                  <span className="cashFlowAmount">{fmtUSD(calc.rentMid)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">Vacancy</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.vacancy)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">Management</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.mgmtFee)}</span>
                </div>
                <div className="cashFlowStep">
                  <span className="label">OpEx + mortgage</span>
                  <span className="cashFlowAmount neg">-{fmtUSD(calc.monthlyOperatingExpenses + calc.monthlyDebtService)}</span>
                </div>
                <div className="cashFlowStep cashFlowStepFinal">
                  <span className="label">Cash flow</span>
                  <span className={`cashFlowAmount ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</span>
                </div>
              </div>
              <div className="metricCard">
                <div className="label">Annual cash flow</div>
                <div className={`metricValue ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</div>
                <div className="metricHint">Net monthly cash flow x 12</div>
              </div>
              <div className="metricCard">
                <div className="label" title="Cap rate: yearly operating income before mortgage divided by purchase price.">Cap rate</div>
                <div className="metricValue">{calc.capRate == null ? "-" : fmtPct(Math.round(calc.capRate * 100) / 100)}</div>
                <div className="metricHint">Yearly operating return before mortgage</div>
              </div>
              {calc.cashOnCash !== null && (
                <div className="metricCard">
                  <div className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</div>
                  <div className="metricValue">{fmtPct(Math.round(calc.cashOnCash * 100) / 100)}</div>
                  <div className="metricHint">Yearly cash flow vs. cash invested</div>
                </div>
              )}
              <div className="metricCard">
                <div className="label">Break-even rent</div>
                <div className="metricValue">{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</div>
                <div className="metricHint">Rent needed to cover costs</div>
              </div>
            </div>

            <div className="sectionRule" />
            <div className="sectionEyebrow">Breakdown</div>
            <div className="breakdownGrid">
            <h4 className="breakdownSectionTitle breakdownWide">Property and purchase</h4>
            <div className="row breakdownWide">
              <span className="label">Address</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {analysisValues.address || "-"}
              </span>
            </div>
            <div className="row breakdownWide"><span className="label">Beds / Baths / {areaLabelShort}</span><span>{`${analysisValues.beds || 0} / ${analysisValues.baths || 0} / ${analysisValues.sqft || 0}`}</span></div>
            <div className="row">
              <span className="label">Monthly rent</span>
              <span>{fmtUSD(toNum(analysisValues.targetRent))}</span>
            </div>
            <div className="row">
              <span className="label">Purchase price</span>
              <span>{analysisValues.purchasePrice ? fmtUSD(toNum(analysisValues.purchasePrice)) : "—"}</span>
            </div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Rental income</h4>
            <div className="row">
              <span className="label">Reviewed monthly rent</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {fmtUSD(calc.rentMid)}
              </span>
            </div>
            <div className="row"><span className="label">Break-even Rent</span><span>{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</span></div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Financing, expenses, and cash flow</h4>
            <details className="breakdownWide">
              <summary className="label">Monthly cash flow breakdown</summary>
              <div className="row"><span className="label">Vacancy (monthly)</span><span>-{fmtUSD(calc.vacancy)}</span></div>
              <div className="row"><span className="label">Mgmt Fee (monthly)</span><span>-{fmtUSD(calc.mgmtFee)}</span></div>
              <div className="row"><span className="label">Effective Rent</span><span>{fmtUSD(calc.effectiveRentMid)}</span></div>
              <div className="row"><span className="label">Property Tax (monthly)</span><span>-{fmtUSD(calc.taxMonthly)}</span></div>
              <div className="row"><span className="label">Insurance / month, other expenses, repairs, other</span><span>-{fmtUSD(calc.otherFixed)}</span></div>
              <div className="row"><span className="label">Principal + interest</span><span>-{fmtUSD(calc.monthlyPI)}</span></div>
            </details>
            <div className="hr" />
            <div className="row">
              <span className="label">Monthly Cash Flow</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }} className={`mono ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>
                {fmtUSD(calc.monthlyCashFlow)}
              </span>
            </div>
            <div className="row">
              <span className="label">Annual cash flow</span>
              <span className={`mono ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</span>
            </div>
            <div className="hr" />
            <h4 className="breakdownSectionTitle breakdownWide">Return metrics</h4>
            <div className="row">
              <span className="label" title="Net operating income: rent minus operating expenses before mortgage payments.">Net operating income</span>
              <span className="mono">{fmtUSD(calc.noi)}</span>
            </div>
            <div className="row">
              <span className="label" title="Cap rate: yearly operating income before mortgage divided by purchase price.">Cap rate</span>
              <span className="mono">{calc.capRate==null?"-":fmtPct(Math.round(calc.capRate*100)/100)}</span>
            </div>
            <div className="row">
              <span className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</span>
              <span className="mono">{calc.cashOnCash==null?"-":fmtPct(Math.round(calc.cashOnCash*100)/100)}</span>
            </div>
            </div>

          </section>
          )}
        </div>
        {rentmaxTab === "visuals" && !analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <EmptyState
              title="Generate an analysis to see visuals."
              text="Charts use the final analysis snapshot so they do not change while you are typing."
              actions={[{ label: "Go to financing", primary: true, onClick: () => setRentmaxTab("financing") }]}
            />
          </section>
        )}
        {rentmaxTab === "visuals" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="sectionEyebrow">Visuals</div>
            <h3 className="sectionTitle">Simple property visuals</h3>
            <div className="sectionSub">A few practical charts for income, expenses, cash flow, and equity.</div>

            <div className="analysisCards">
              <div className="analysisCard">
                <div className="label">Effective rent</div>
                <div className="analysisValue">{fmtUSD(calc.effectiveRentMid)}</div>
                <div className="analysisHint">After vacancy + management</div>
              </div>
              <div className="analysisCard">
                <div className="label">NOI (annual)</div>
                <div className="analysisValue">{fmtUSD(calc.noi)}</div>
                <div className="analysisHint">Operating income</div>
              </div>
              <div className="analysisCard">
                <div className="label">Break-even rent</div>
                <div className="analysisValue">{calc.breakEvenRent == null ? "-" : fmtUSD(calc.breakEvenRent)}</div>
                <div className="analysisHint">Monthly threshold</div>
              </div>
              {calc.cashOnCash !== null && (
                <div className="analysisCard">
                  <div className="label" title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</div>
                  <div className="analysisValue">{fmtPct(calc.cashOnCash)}</div>
                  <div className="analysisHint">Yearly cash flow vs. cash invested</div>
                </div>
              )}
            </div>

            <div className="chartGrid" style={{ marginTop: 16 }}>
              <div className="chartCard">
                <div className="chartTitle">Monthly income vs costs</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={incomeExpenseChartData}>
                    <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 11 }} />
                    <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                    <Bar dataKey="amount" name="Amount" fill={chartBarA} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chartCard">
                <div className="chartTitle">Cash flow over time</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={projectionChartData}>
                    <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                    <XAxis dataKey="year" tick={{ fill: chartText, fontSize: 11 }} />
                    <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                    <Line type="monotone" dataKey="cashFlow" name="Annual cash flow" stroke={chartBarA} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {calc.purchasePrice > 0 && (
                <div className="chartCard">
                  <div className="chartTitle">Equity and loan balance</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={projectionChartData}>
                      <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                      <XAxis dataKey="year" tick={{ fill: chartText, fontSize: 11 }} />
                      <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                      <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
                      <Line type="monotone" dataKey="equity" name="Equity" stroke={chartBarA} strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="loanBalance" name="Loan balance" stroke={chartBarB} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="analysisSplit">
              <div className="analysisPanel">
                <div className="analysisPanelHeader">
                  <span className="label">Expense mix</span>
                  <span className="mono">{expenseMix.total > 0 ? fmtUSD(expenseMix.total) : "—"}</span>
                </div>
                {expenseMix.total > 0 ? (
                  <>
                    <div className="mixBar">
                      {expenseMix.items.map((item) => (
                        <div
                          key={item.label}
                          className="mixSegment"
                          style={{ width: `${item.pct}%`, background: item.color }}
                          title={`${item.label}: ${fmtUSD(item.value)}`}
                        />
                      ))}
                    </div>
                    <div className="mixLegend">
                      {expenseMix.items.map((item) => (
                        <div key={item.label} className="mixLegendItem">
                          <span className="mixDot" style={{ background: item.color }} />
                          <span className="label">{item.label}</span>
                          <span className="mono">{fmtUSD(item.value)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="limitNote">Add expenses to see the mix.</div>
                )}
              </div>
              <div className="analysisPanel">
                <div className="analysisPanelHeader">
                  <span className="label">Break-even gauge</span>
                  <span className="mono">{calc.breakEvenOcc == null ? "-" : fmtPct(calc.breakEvenOcc * 100)}</span>
                </div>
                <div className="gaugeTrack">
                  <div
                    className="gaugeFill"
                    style={{ width: `${calc.breakEvenOcc == null ? 0 : Math.min(100, Math.max(0, calc.breakEvenOcc * 100))}%` }}
                  />
                </div>
                <div className="analysisHint">
                  Break-even rent: {calc.breakEvenRent == null ? "—" : fmtUSD(calc.breakEvenRent)}
                </div>
                {riskFlags.length ? (
                  <div className="flagList">
                    {riskFlags.map((flag) => (
                      <span key={flag} className="flagChip">{flag}</span>
                    ))}
                  </div>
                ) : (
                  <div className="limitNote">No major risk flags detected.</div>
                )}
              </div>
            </div>
          </section>
        )}

        {rentmaxTab === "visuals" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="sectionEyebrow">Compare</div>
            <h3 className="sectionTitle">Compare saved analyses</h3>
            <div className="sectionSub">Pick reports in the saved reports list to compare the numbers that matter.</div>

            {analysisChartData.length > 0 ? (
              <div className="chartGrid" style={{ marginTop: 16 }}>
                <div className="chartCard">
                  <div className="chartTitle">Rent vs Cash Flow</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analysisChartData}>
                      <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 11 }} />
                      <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                      <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
                      <Bar dataKey="rent" name="Rent" fill={chartBarA} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="cashFlow" name="Cash Flow" fill={chartBarB} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="chartCard">
                  <div className="chartTitle">Cap rate vs cash-on-cash</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analysisChartData}>
                      <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 11 }} />
                      <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                      <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
                      <Bar dataKey="capRate" name="Cap Rate" fill={chartBarB} radius={[6, 6, 0, 0]} />
                      <Bar dataKey="coc" name="CoC" fill={chartBarA} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="chartEmpty" style={{ marginTop: 16 }}>Save reports to unlock portfolio charts.</div>
            )}

            <div className="tableWrap" style={{ marginTop: 16 }}>
              {comparisonRows.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Report</th>
                      <th>Rent</th>
                      <th>Cash Flow</th>
                      <th>Cap %</th>
                      <th title="Cash-on-cash return: yearly cash flow compared to cash invested.">Cash-on-cash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row) => (
                      <tr key={row.id}>
                        <td style={{ textAlign: "left" }}>
                          <div style={{ fontWeight: 600 }}>{row.name}</div>
                          <div className="limitNote">{row.address || "—"}</div>
                        </td>
                        <td className="mono">{fmtUSD(row.rent)}</td>
                        <td className={`mono ${row.cf >= 0 ? "pos" : "neg"}`}>{fmtUSD(row.cf)}</td>
                        <td className="mono">{row.cap == null ? "-" : fmtPct(Math.round(row.cap * 100) / 100)}</td>
                        <td className="mono">{row.coc == null ? "-" : fmtPct(Math.round(row.coc * 100) / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="limitNote">Select reports to compare or save a report first.</div>
              )}
            </div>
            <div className="limitNote" style={{ marginTop: 10 }}>
              Tip: use the Compare checkbox in Saved reports to control what appears here.
            </div>
          </section>
        )}
        {rentmaxTab === "analysis" && analysisReady && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Property notes</span>
              <span className="muted">
                {selectedScenario ? `Last updated ${formatDate(selectedScenario.updatedAt || selectedScenario.createdAt, { dateStyle: "medium" })}` : "Save a report to add notes."}
              </span>
            </div>
            <textarea
              className="inputSm"
              rows={4}
              style={{ height: "auto", resize: "vertical" }}
              placeholder="Add underwriting notes, deal context, or follow-ups."
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              disabled={!selectedId || isReadOnly}
            />
            <div className="reportActions">
              <button className="btn btnSecondary" type="button" onClick={saveNotes} disabled={!selectedId || isReadOnly}>
                Save notes
              </button>
              {notesStatus === "saved" && <span className="limitNote">Notes saved.</span>}
              {notesStatus === "error" && <span className="limitNote">Save a report first.</span>}
            </div>

            <div className="hr" />
            {selectedScenario?.deletedAt && (
              <>
                <div className="hr" />
                <div className="reportActions" style={{ marginTop: 8 }}>
                  <button className="btn btnSecondary" type="button" onClick={() => restoreScenarios([selectedScenario.id])}>
                    Restore from trash
                  </button>
                </div>
              </>
            )}
          </section>
        )}
        {exportProgress && (
          <div className="exportProgress">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">{exportProgress.label}</span>
              <span className="mono">{Math.round(exportProgress.pct)}%</span>
            </div>
            <div className="progressTrack">
              <div className="progressFill" style={{ width: `${exportProgress.pct}%` }} />
            </div>
          </div>
        )}
        {jobs.length > 0 && (
          <section className="card" style={{ marginTop: 14 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Background jobs</span>
              <span className="muted">Long-running tasks and exports.</span>
            </div>
            <div className="jobList">
              {jobs.map((job) => (
                <div key={job.id} className="jobItem">
                  <div>
                    <div className="label">{job.label}</div>
                    <div className="limitNote">{formatDate(job.startedAt, { timeStyle: "short" })}</div>
                  </div>
                  <span className={`jobStatus ${job.status}`}>{job.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}
        {showNpsPrompt && lastSavedAt && (
          <section className="npsBox">
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">How likely are you to recommend RentMax AI?</span>
              <span className="mono">{npsScore == null ? "Pick 0-10" : `${npsScore}/10`}</span>
            </div>
            <div className="npsScale">
              {Array.from({ length: 11 }).map((_, idx) => (
                <button
                  key={idx}
                  className={`npsBtn ${npsScore === idx ? "active" : ""}`}
                  type="button"
                  onClick={() => setNpsScore(idx)}
                >
                  {idx}
                </button>
              ))}
            </div>
            <textarea
              className="inputSm"
              rows={3}
              style={{ height: "auto" }}
              placeholder="Optional feedback"
              value={npsComment}
              onChange={(e) => setNpsComment(e.target.value)}
            />
            <div className="reportActions">
              <button className="btn btnPrimary" type="button" onClick={submitNpsFeedback} disabled={npsScore == null || npsStatus === "loading"} aria-busy={npsStatus === "loading"}>
                {npsStatus === "loading" ? <span className="spinner" aria-hidden="true" /> : "Submit feedback"}
              </button>
              <button className="btn btnSecondary" type="button" onClick={() => setShowNpsPrompt(false)}>Later</button>
            </div>
          </section>
        )}
        {rentmaxTab === "analysis" && (
          <section className="card" style={{ marginTop: 24 }}>
            <div className="row" style={{ paddingTop: 0 }}>
              <div>
                <span className="label">Saved reports</span>
                <div className="limitNote">Use saved reports for simple comparisons and quick reloads.</div>
              </div>
              <div className="toolbarGroup">
                <input className="inputSm" placeholder="Filter reports..." value={filter} onChange={(e)=>setFilter(e.target.value)} style={{ width: 200 }} />
                <button className="btn btnSecondary" onClick={portfolioCSV} type="button" disabled={!canExport || portfolio.length === 0}>Export CSV</button>
                {compareIds.length > 0 && <button className="btn btnSecondary" onClick={clearCompare} type="button">Clear compare</button>}
              </div>
            </div>
            {portfolio.length === 0 ? (
              <EmptyState
                title="No saved reports yet."
                text="Save this analysis when the numbers look right."
                actions={[{ label: "Save report", primary: true, onClick: updateCurrentScenario }]}
              />
            ) : (
              <div className="simpleReportList">
                {portfolio.slice(0, 6).map((r) => (
                  <div className="simpleReportItem" key={r.id}>
                    <div className="simpleReportMain">
                      <div className="simpleReportTitle">{r.name}</div>
                      <div className="simpleReportMeta">{r.address || "No address"} · Rent {fmtUSD(r.rent)} · Cash flow {fmtUSD(r.cf)}</div>
                    </div>
                    <label className="label" style={{ margin: 0 }}>
                      <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} /> Compare
                    </label>
                    <div className="toolbarGroup">
                      <button className="btn btnSecondary btnCompact" type="button" onClick={() => loadScenario(r.id)}>Load</button>
                      <button className="btn btnDanger btnCompact" type="button" onClick={() => deleteReportById(r.id)} disabled={isReadOnly}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {portfolio.length > 6 && (
              <div className="limitNote" style={{ marginTop: 10 }}>
                Showing the first 6 matching reports. Use the Reports page for the full library.
              </div>
            )}
          </section>
        )}
        {showLegacyReportTable && rentmaxTab === "analysis" && (
        <section className="card" style={{ marginTop: 24 }}>
          <div className="row" style={{ paddingTop: 0 }}>
            <span className="label">Reports</span>
            <div className="tableControls">
              <input className="inputSm" placeholder="Filter reports..." value={filter} onChange={(e)=>setFilter(e.target.value)} style={{ width: 200 }} />
              <button className="btn btnSecondary" onClick={portfolioCSV} type="button" disabled={!canExport}>Export Reports</button>
              <div className="menuWrap">
                <button className="btn btnSecondary" type="button" onClick={() => { setColumnsMenuOpen((o) => !o); setViewsMenuOpen(false); }}>
                  Columns
                </button>
                {columnsMenuOpen && (
                  <div className="menuList columnMenu">
                    {columnDefs.map((col) => (
                      <label key={col.key} className="columnItem">
                        <input
                          type="checkbox"
                          checked={col.always ? true : Boolean(columnVisibility[col.key])}
                          disabled={col.always}
                          onChange={() => toggleColumn(col.key)}
                        />
                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <div className="menuWrap">
                <button className="btn btnSecondary" type="button" onClick={() => { setViewsMenuOpen((o) => !o); setColumnsMenuOpen(false); }}>
                  Views
                </button>
                {viewsMenuOpen && (
                  <div className="menuList columnMenu">
                    <button className="btn" type="button" onClick={saveCurrentView}>Save current view</button>
                    {savedViews.length === 0 && (
                      <div className="limitNote">No saved views yet.</div>
                    )}
                    {savedViews.map((v) => (
                      <div key={v.name} className="row" style={{ paddingTop: 0 }}>
                        <button className="ghostBtn" type="button" onClick={() => applyView(v)}>{v.name}</button>
                        <button className="ghostBtn" type="button" onClick={() => deleteView(v.name)}>Remove</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="pagination">
                <span className="label">Rows</span>
                <select className="selectSm" value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <button className="btn btnSecondary" type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1}>
                  Prev
                </button>
                <button className="btn btnSecondary" type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages}>
                  Next
                </button>
                <span className="pageInfo">Page {currentPage} of {totalPages}</span>
              </div>
              <div className="toggleRow" style={{ paddingTop: 0 }}>
                <span className="label">Server sort</span>
                <input type="checkbox" checked={serverSortEnabled} onChange={(e) => setServerSortEnabled(e.target.checked)} />
              </div>
              {serverSortStatus === "loading" && (
                <span className="limitNote">Sorting with server...</span>
              )}
            </div>
          </div>
          {serverSortError && (
            <div className="limitNote" style={{ marginTop: 6 }}>{serverSortError}</div>
          )}
          <div className="reportActions" style={{ marginTop: 6 }}>
            <span className="label">{selectedIds.length} selected</span>
            <button className="btn btnSecondary" type="button" onClick={selectAll} disabled={portfolio.length === 0}>Select all</button>
            <button className="btn btnSecondary" type="button" onClick={clearSelected} disabled={selectedIds.length === 0}>Clear</button>
            <button className="btn btnSecondary" type="button" onClick={exportSelected} disabled={selectedIds.length === 0 || !canExport}>Export selected</button>
            <button className="btn btnSecondary" type="button" onClick={addTagToSelected} disabled={selectedIds.length === 0 || isReadOnly}>Add tag</button>
            <button className="btn btnSecondary" type="button" onClick={openMergeModal} disabled={selectedIds.length !== 2 || isReadOnly}>Merge</button>
            <button className="btn btnDanger" type="button" onClick={deleteSelected} disabled={selectedIds.length === 0 || isReadOnly}>Delete selected</button>
            <button className="btn btnSecondary" type="button" onClick={() => setTrashModal(true)}>
              Trash {deletedScenariosForOrg.length ? `(${deletedScenariosForOrg.length})` : ""}
            </button>
          </div>
                    <div ref={chartRef}>
                      {!chartsVisible ? (
                        <div className="chartEmpty">Charts load when visible.</div>
                      ) : chartData.length > 0 ? (
                        <div className="chartGrid">
                          <div className="chartCard">
                            <div className="chartTitle">Monthly Cash Flow</div>
                            <ResponsiveContainer width="100%" height={220}>
                              <BarChart data={chartData}>
                                <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 11 }} />
                                <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                                <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                                <Bar dataKey="cashFlow" fill={chartBarA} radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="chartCard">
                            <div className="chartTitle">Cap Rate %</div>
                            <ResponsiveContainer width="100%" height={220}>
                              <BarChart data={chartData}>
                                <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 11 }} />
                                <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                                <Tooltip contentStyle={{ background: isDark ? "#0b131e" : "#ffffff", borderColor: chartGrid, color: chartText }} />
                                <Bar dataKey="capRate" fill={chartBarB} radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      ) : (
                        <div className="chartEmpty">Add reports to see comparison charts.</div>
                      )}
                    </div>
          <div className="tableWrap tablePrimary">
            <table>
              <thead>
                <tr>
                  {columnVisibility.name && (
                    <th className="sort" onClick={() => onSort("name")}>Report {sortArrow("name")}</th>
                  )}
                  {columnVisibility.address && (
                    <th className="sort" onClick={() => onSort("address")}>Address {sortArrow("address")}</th>
                  )}
                  {columnVisibility.rent && (
                    <th className="sort" onClick={() => onSort("rent")}>Rent {sortArrow("rent")}</th>
                  )}
                  {columnVisibility.cf && (
                    <th className="sort" onClick={() => onSort("cf")}>Cash Flow {sortArrow("cf")}</th>
                  )}
                  {columnVisibility.noi && (
                    <th className="sort" title="Net Operating Income" onClick={() => onSort("noi")}>NOI {sortArrow("noi")}</th>
                  )}
                  {columnVisibility.cap && (
                    <th className="sort" title="NOI divided by purchase price" onClick={() => onSort("cap")}>Cap % {sortArrow("cap")}</th>
                  )}
                  {columnVisibility.coc && (
                    <th className="sort" title="Cash-on-cash return" onClick={() => onSort("coc")}>CoC % {sortArrow("coc")}</th>
                  )}
                  {columnVisibility.tags && <th>Tags</th>}
                  {columnVisibility.actions && <th>Actions</th>}
                  {columnVisibility.select && <th>Select</th>}
                  {columnVisibility.compare && <th>Compare</th>}
                </tr>
              </thead>
              <tbody>
                {pagedPortfolio.map((r) => (
                  <tr key={r.id}>
                    {columnVisibility.name && (
                      <td style={{ textAlign:"left" }}>
                        {inlineEdit?.id === r.id && inlineEdit.field === "name" ? (
                          <input
                            className="inlineEdit"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onBlur={commitInlineEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { e.preventDefault(); commitInlineEdit(); }
                              if (e.key === "Escape") { setInlineEdit(null); }
                            }}
                          />
                        ) : (
                          <button className="inlineLink" type="button" onClick={() => startInlineEdit(r.id, "name", r.name)} disabled={isReadOnly}>{r.name}</button>
                        )}
                      </td>
                    )}
                    {columnVisibility.address && (
                      <td style={{ textAlign:"left" }}>
                        {inlineEdit?.id === r.id && inlineEdit.field === "address" ? (
                          <input
                            className="inlineEdit"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onBlur={commitInlineEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") { e.preventDefault(); commitInlineEdit(); }
                              if (e.key === "Escape") { setInlineEdit(null); }
                            }}
                          />
                        ) : (
                          <button className="inlineLink" type="button" onClick={() => startInlineEdit(r.id, "address", r.address || "")} disabled={isReadOnly}>{r.address || "—"}</button>
                        )}
                      </td>
                    )}
                    {columnVisibility.rent && <td className="mono">{fmtUSD(r.rent)}</td>}
                    {columnVisibility.cf && <td className={`mono ${r.cf>=0?"pos":"neg"}`}>{fmtUSD(r.cf)}</td>}
                    {columnVisibility.noi && <td className="mono">{fmtUSD(r.noi)}</td>}
                    {columnVisibility.cap && <td className="mono">{r.cap==null?"-":fmtPct(Math.round(r.cap*100)/100)}</td>}
                    {columnVisibility.coc && <td className="mono">{r.coc==null?"-":fmtPct(Math.round(r.coc*100)/100)}</td>}
                    {columnVisibility.tags && (
                      <td>
                        <div className="tagWrap">
                          {(r.tags || []).map((tag) => (
                            <button key={tag} className="tagChip" type="button" aria-label={"Remove tag " + tag} title="Remove tag" onClick={() => removeTagFromScenario(r.id, tag)} disabled={isReadOnly}>
                              {tag} ×
                            </button>
                          ))}
                          <button className="iconBtn" aria-label="Add tag" type="button" onClick={() => {
                            const tag = window.prompt("Tag name");
                            if (tag) addTagToScenario(r.id, tag);
                          }} disabled={isReadOnly}>+ Tag</button>
                        </div>
                      </td>
                    )}
                    {columnVisibility.actions && (
                      <td>
                        <button className="btn btnSecondary" onClick={()=>loadScenario(r.id)} type="button">Load</button>{" "}
                        <button className="btn btnSecondary" onClick={()=>duplicateScenario(r.id)} type="button" disabled={isReadOnly}>Duplicate</button>{" "}
                        <button className="btn btnSecondary" onClick={() => setHistoryModal(r.id)} type="button">History</button>{" "}
                        <button className="btn btnSecondary" onClick={() => openShare(r.id)} type="button">Share</button>{" "}
                        <button className="btn btnDanger" onClick={()=>deleteReportById(r.id)} type="button" disabled={isReadOnly}>Delete</button>
                      </td>
                    )}
                    {columnVisibility.select && (
                      <td>
                        <input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => toggleSelect(r.id)} />
                      </td>
                    )}
                    {columnVisibility.compare && (
                      <td>
                        <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} />
                      </td>
                    )}
                  </tr>
                ))}
                {portfolio.length === 0 && (
                  <tr>
                    <td colSpan={visibleColumnCount} style={{ textAlign:"center", padding:"16px" }}>
                      <div className="muted">No reports yet - save one or import CSV.</div>
                      <div className="reportActions" style={{ justifyContent:"center", marginTop: 10 }}>
                        <button className="btn btnPrimary" type="button" onClick={saveScenario} disabled={isReadOnly}>Save current report</button>
                        <button className="btn btnSecondary" type="button" onClick={() => fileCsvRef.current?.click()} disabled={isReadOnly}>Import CSV</button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="tableCards">
            {pagedPortfolio.map((r) => (
              <div key={r.id} className="tableCard">
                {columnVisibility.name && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Report</span>
                    <span>{r.name}</span>
                  </div>
                )}
                {columnVisibility.address && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Address</span>
                    <span>{r.address || "—"}</span>
                  </div>
                )}
                {columnVisibility.rent && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Rent</span>
                    <span className="mono">{fmtUSD(r.rent)}</span>
                  </div>
                )}
                {columnVisibility.cf && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Cash Flow</span>
                    <span className={`mono ${r.cf>=0?"pos":"neg"}`}>{fmtUSD(r.cf)}</span>
                  </div>
                )}
                {columnVisibility.noi && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">NOI</span>
                    <span className="mono">{fmtUSD(r.noi)}</span>
                  </div>
                )}
                {columnVisibility.cap && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">Cap %</span>
                    <span className="mono">{r.cap==null?"-":fmtPct(Math.round(r.cap*100)/100)}</span>
                  </div>
                )}
                {columnVisibility.coc && (
                  <div className="tableCardRow">
                    <span className="tableCardLabel">CoC %</span>
                    <span className="mono">{r.coc==null?"-":fmtPct(Math.round(r.coc*100)/100)}</span>
                  </div>
                )}
                {columnVisibility.tags && (
                  <div className="tagWrap" style={{ marginTop: 8 }}>
                    {(r.tags || []).map((tag) => (
                      <span key={tag} className="tagChip">{tag}</span>
                    ))}
                  </div>
                )}
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnSecondary" type="button" onClick={() => loadScenario(r.id)}>Load</button>
                  <button className="btn btnSecondary" type="button" onClick={() => setHistoryModal(r.id)}>History</button>
                  <button className="btn btnSecondary" type="button" onClick={() => openShare(r.id)}>Share</button>
                  <button className="btn btnDanger" type="button" onClick={() => deleteReportById(r.id)} disabled={isReadOnly}>Delete</button>
                  {columnVisibility.select && (
                    <label className="label">
                      <input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => toggleSelect(r.id)} /> Select
                    </label>
                  )}
                  {columnVisibility.compare && (
                    <label className="label">
                      <input type="checkbox" checked={compareIds.includes(r.id)} onChange={() => toggleCompare(r.id)} /> Compare
                    </label>
                  )}
                </div>
              </div>
            ))}
            {portfolio.length === 0 && (
              <div className="tableCard">
                <div className="muted">No reports yet - save one or import CSV.</div>
                <div className="reportActions" style={{ marginTop: 10 }}>
                  <button className="btn btnPrimary" type="button" onClick={saveScenario} disabled={isReadOnly}>Save current report</button>
                  <button className="btn btnSecondary" type="button" onClick={() => fileCsvRef.current?.click()} disabled={isReadOnly}>Import CSV</button>
                </div>
              </div>
            )}
          </div>

                {compareIds.length > 0 && (
                  <>

              <div className="row"><span className="label">Compare Reports</span><span><button className="btn btnSecondary" onClick={clearCompare} type="button">Clear</button></span></div>
              <div className="tableWrap" style={{ marginTop: 8 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {compareIds.map((id)=> {
                        const s = scenariosForOrg.find(x=>x.id===id);
                        return <th key={id} style={{ textAlign:"left" }}>{s?.name || id}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const cols = compareIds.map(id => runCalc((scenariosForOrg.find(x=>x.id===id)||{}).values||{}));
                      const rows = [
                        ["Rent", ...cols.map(c=>fmtUSD(c.rentMid))],
                        ["Cash Flow (mo)", ...cols.map(c=>fmtUSD(c.monthlyCashFlow))],
                        ["NOI (yr)", ...cols.map(c=>fmtUSD(c.noi))],
                        ["Cap Rate", ...cols.map(c=>c.capRate==null?"-":fmtPct(Math.round(c.capRate*100)/100))],
                        ["CoC %", ...cols.map(c=>c.cashOnCash==null?"-":fmtPct(Math.round(c.cashOnCash*100)/100))],
                      ];
                      return rows.map((r,i)=>(
                        <tr key={i}>
                          <td style={{ textAlign:"left" }}>{r[0]}</td>
                          {r.slice(1).map((v, j)=><td key={j}>{v}</td>)}
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
        )}
          </div>
          {autofillStatus === "loading" && (
            <div className="rentmaxOverlay">
              <div className="rentmaxOverlayCard">
                <span className="spinner" aria-hidden="true" />
                <div>
                  <div>{LOOKUP_STEPS[Math.min(lookupStep, LOOKUP_STEPS.length - 1)] || "Analyzing property data"}</div>
                  <div className="limitNote">Pulling comps, rent bands, and market signals.</div>
                </div>
                <div className="loadingLines" aria-hidden="true">
                  <div className="skeleton loadingLine" />
                  <div className="skeleton loadingLine" style={{ width: "82%" }} />
                  <div className="skeleton loadingLine" style={{ width: "64%" }} />
                </div>
              </div>
            </div>
          )}
          </div>
        )}
        <AppFooter onNavigate={setPage} />
          </div>
        </div>
      </div>
    </div>
      </ErrorBoundary>
    </>
  );
}
