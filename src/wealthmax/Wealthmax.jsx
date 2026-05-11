import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { runCalc, toNum } from "../utils/calc.js";
import { requestWithFallback, supportMessage } from "../utils/http.js";

const REMOTE_API_BASE = "https://rentmaxai.vercel.app";
const DASHBOARD_TABS = [
  { id: "overview", label: "Dashboard" },
  { id: "holdings", label: "Holdings" },
  { id: "properties", label: "Properties" },
];
const ASSET_FILTERS = [
  { id: "all", label: "All assets" },
  { id: "equity", label: "Equities" },
  { id: "crypto", label: "Crypto" },
  { id: "bond", label: "Bonds" },
  { id: "metal", label: "Metals" },
  { id: "real_estate", label: "Real estate" },
];
const HOLDING_TYPES = [
  { id: "equity", label: "Equity" },
  { id: "crypto", label: "Crypto" },
  { id: "bond", label: "Bond" },
  { id: "metal", label: "Metal" },
];
const TYPE_META = {
  equity: { label: "Equity", plural: "Equities", color: "#3C7281", badge: "Live" },
  crypto: { label: "Crypto", plural: "Crypto", color: "#2D5A4C", badge: "Live" },
  bond: { label: "Bond", plural: "Bonds", color: "#A27A3D", badge: "Manual" },
  metal: { label: "Metal", plural: "Metals", color: "#B08A42", badge: "Live" },
  real_estate: { label: "Real estate", plural: "Real estate", color: "#2D5A4C", badge: "RentMax" },
};
const CRYPTO_REGISTRY = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "cardano", symbol: "ADA", name: "Cardano" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink" },
  { id: "litecoin", symbol: "LTC", name: "Litecoin" },
  { id: "avalanche-2", symbol: "AVAX", name: "Avalanche" },
  { id: "binancecoin", symbol: "BNB", name: "BNB" },
];
const METAL_LABELS = {
  XAU: "Gold",
  XAG: "Silver",
  XPT: "Platinum",
  XPD: "Palladium",
};

const CRYPTO_BY_SYMBOL = Object.fromEntries(
  CRYPTO_REGISTRY.map((asset) => [asset.symbol.toLowerCase(), asset]),
);
const CRYPTO_BY_ID = Object.fromEntries(
  CRYPTO_REGISTRY.map((asset) => [asset.id.toLowerCase(), asset]),
);

function getTodayInputValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function makeEmptyForm() {
  return {
    name: "",
    type: "equity",
    symbol: "",
    quantity: "",
    purchaseDate: getTodayInputValue(),
    purchasePrice: "",
    currentPrice: "",
  };
}

function makeId(prefix = "wm") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeSymbol(value) {
  return String(value || "").trim().toUpperCase();
}

function toFixedString(value) {
  if (!Number.isFinite(value) || value <= 0) {return "";}
  return String(value);
}

function parseDate(value) {
  if (!value) {return null;}
  const next = new Date(value);
  if (Number.isNaN(next.getTime())) {return null;}
  return next;
}

function formatDate(value, locale) {
  if (!value) {return "-";}
  const next = parseDate(value);
  if (!next) {return "-";}
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(next);
}

function formatShortMonth(value, locale) {
  return new Intl.DateTimeFormat(locale, { month: "short" }).format(value);
}

function formatCurrency(value, locale, currency, compact = false) {
  const amount = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(amount);
}

function formatPercent(value) {
  if (!Number.isFinite(value)) {return "-";}
  const rounded = Math.round(value * 10) / 10;
  return `${rounded >= 0 ? "+" : ""}${rounded.toFixed(1)}%`;
}

function formatQuantity(value) {
  if (!Number.isFinite(value)) {return "0";}
  if (Number.isInteger(value)) {return value.toLocaleString();}
  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function readStoredHoldings(key) {
  if (typeof window === "undefined") {return [];}
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {return [];}
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredHoldings(key, value) {
  if (typeof window === "undefined") {return;}
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function normalizeHolding(item) {
  const type = HOLDING_TYPES.some((entry) => entry.id === item?.type) ? item.type : "equity";
  const quantity = toNum(item?.quantity);
  const purchasePrice = toNum(item?.purchasePrice);
  const currentPrice = toNum(item?.currentPrice);
  return {
    id: String(item?.id || makeId("wmh")),
    name: String(item?.name || "").trim(),
    type,
    symbol: normalizeSymbol(item?.symbol),
    quantity: quantity > 0 ? String(quantity) : "",
    purchaseDate: String(item?.purchaseDate || getTodayInputValue()).slice(0, 10),
    purchasePrice: purchasePrice > 0 ? String(purchasePrice) : "",
    currentPrice: currentPrice > 0 ? String(currentPrice) : "",
    createdAt: item?.createdAt || new Date().toISOString(),
    updatedAt: item?.updatedAt || item?.createdAt || new Date().toISOString(),
  };
}

function resolveCryptoAsset(input) {
  const raw = String(input || "").trim().toLowerCase();
  if (!raw) {return null;}
  return CRYPTO_BY_SYMBOL[raw] || CRYPTO_BY_ID[raw] || CRYPTO_REGISTRY.find((asset) => asset.name.toLowerCase() === raw) || null;
}

function getQuoteKey(type, symbol) {
  return `${type}:${normalizeSymbol(symbol)}`;
}

function getRequestPaths(path) {
  if (typeof window !== "undefined" && window.location.origin.includes("localhost")) {
    return [path, `${REMOTE_API_BASE}${path}`];
  }
  return [path];
}

function easeInOut(progress) {
  if (progress <= 0) {return 0;}
  if (progress >= 1) {return 1;}
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

function buildTimelinePoints({ purchaseDate, costBasis, currentValue, locale }) {
  const now = new Date();
  const startWindow = new Date(now);
  startWindow.setMonth(startWindow.getMonth() - 11);
  const acquiredAt = parseDate(purchaseDate) || startWindow;
  const clampedStart = acquiredAt > now ? now : acquiredAt;
  const rangeMs = Math.max(1, now.getTime() - clampedStart.getTime());
  const windowMs = Math.max(1, now.getTime() - startWindow.getTime());

  return Array.from({ length: 12 }, (_, index) => {
    const ratio = index / 11;
    const pointDate = new Date(startWindow.getTime() + windowMs * ratio);
    let value = 0;
    if (pointDate >= clampedStart) {
      const progress = Math.min(1, Math.max(0, (pointDate.getTime() - clampedStart.getTime()) / rangeMs));
      value = costBasis + (currentValue - costBasis) * easeInOut(progress);
    }
    return {
      label: formatShortMonth(pointDate, locale),
      value: Math.max(0, Math.round(value * 100) / 100),
    };
  });
}

function buildPortfolioTimeline(assets, locale) {
  const now = new Date();
  const startWindow = new Date(now);
  startWindow.setMonth(startWindow.getMonth() - 11);
  const totalWindowMs = Math.max(1, now.getTime() - startWindow.getTime());

  return Array.from({ length: 12 }, (_, index) => {
    const ratio = index / 11;
    const pointDate = new Date(startWindow.getTime() + totalWindowMs * ratio);
    const value = assets.reduce((sum, asset) => {
      const acquiredAt = parseDate(asset.purchaseDate) || startWindow;
      const clampedStart = acquiredAt > now ? now : acquiredAt;
      if (pointDate < clampedStart) {return sum;}
      const rangeMs = Math.max(1, now.getTime() - clampedStart.getTime());
      const progress = Math.min(1, Math.max(0, (pointDate.getTime() - clampedStart.getTime()) / rangeMs));
      const pointValue = asset.costBasis + (asset.currentValue - asset.costBasis) * easeInOut(progress);
      return sum + Math.max(0, pointValue);
    }, 0);

    return {
      label: formatShortMonth(pointDate, locale),
      value: Math.round(value * 100) / 100,
    };
  });
}

function buildManualAssets(holdings, quoteMap, locale) {
  return holdings.map((holding) => {
    const quantity = Math.max(0, toNum(holding.quantity));
    const purchasePrice = Math.max(0, toNum(holding.purchasePrice));
    const manualCurrentPrice = Math.max(0, toNum(holding.currentPrice));
    const liveQuote = quoteMap[getQuoteKey(holding.type, holding.symbol)] || null;
    const fallbackCrypto = holding.type === "crypto" ? resolveCryptoAsset(holding.symbol || holding.name) : null;
    const typeMeta = TYPE_META[holding.type] || TYPE_META.equity;
    const currentPrice = manualCurrentPrice || liveQuote?.price || purchasePrice;
    const costBasis = purchasePrice * quantity;
    const currentValue = currentPrice * quantity;
    const gain = currentValue - costBasis;
    const returnPct = costBasis > 0 ? (gain / costBasis) * 100 : 0;
    const displayName =
      holding.name ||
      liveQuote?.name ||
      fallbackCrypto?.name ||
      METAL_LABELS[holding.symbol] ||
      holding.symbol ||
      typeMeta.label;

    let priceSource = "Entry price";
    if (manualCurrentPrice) {priceSource = "Manual current price";}
    else if (liveQuote?.sourceLabel) {priceSource = liveQuote.sourceLabel;}

    return {
      id: holding.id,
      recordId: holding.id,
      source: "manual",
      type: holding.type,
      name: displayName,
      subtitle: holding.symbol || typeMeta.label,
      symbol: holding.symbol,
      purchaseDate: holding.purchaseDate,
      quantity,
      purchasePrice,
      currentPrice,
      costBasis,
      currentValue,
      gain,
      returnPct,
      dayPct: liveQuote?.dayPct ?? null,
      priceSource,
      priceSourceBadge: manualCurrentPrice ? "Manual" : typeMeta.badge,
      timeline: buildTimelinePoints({
        purchaseDate: holding.purchaseDate,
        costBasis,
        currentValue,
        locale,
      }),
      typeMeta,
      createdAt: holding.createdAt,
      updatedAt: holding.updatedAt,
    };
  });
}

function buildPropertyAssets(propertyReports, locale) {
  return propertyReports.map((report) => {
    const values = report?.values || {};
    const propertyMeta = report?.propertyMeta || null;
    const calc = runCalc(values);
    const purchasePrice = Math.max(0, toNum(values.purchasePrice));
    const estimatedValue = [
      toNum(propertyMeta?.zestimate),
      toNum(propertyMeta?.price),
      purchasePrice,
    ].find((value) => Number.isFinite(value) && value > 0) || 0;
    const currentValue = estimatedValue;
    const costBasis = purchasePrice > 0 ? purchasePrice : currentValue;
    const gain = currentValue - costBasis;
    const returnPct = costBasis > 0 ? (gain / costBasis) * 100 : 0;
    const address = values.address || propertyMeta?.matchedAddress || "Saved property";

    return {
      id: `property-${report.id}`,
      recordId: report.id,
      source: "property",
      type: "real_estate",
      name: report.name || address,
      subtitle: address,
      symbol: "RM",
      purchaseDate: report.createdAt || report.updatedAt || new Date().toISOString(),
      quantity: 1,
      purchasePrice: costBasis,
      currentPrice: currentValue,
      costBasis,
      currentValue,
      gain,
      returnPct,
      dayPct: null,
      priceSource: propertyMeta?.zestimate ? "RentMax market estimate" : "Saved purchase price",
      priceSourceBadge: "RentMax",
      timeline: buildTimelinePoints({
        purchaseDate: report.createdAt || report.updatedAt || new Date().toISOString(),
        costBasis,
        currentValue,
        locale,
      }),
      typeMeta: TYPE_META.real_estate,
      monthlyRent: Math.max(0, toNum(values.targetRent)),
      monthlyCashFlow: calc.monthlyCashFlow,
      capRate: calc.capRate,
      dscr: calc.dscr,
      propertyMeta,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  });
}

function WealthmaxStyles() {
  return (
    <style>{`
      .wealthmaxPage {
        display: grid;
        gap: 18px;
      }
      .wealthHero {
        position: relative;
        overflow: hidden;
        border-radius: var(--radius-shell);
        border: 1px solid var(--border-soft);
        background:
          radial-gradient(620px 220px at 85% -10%, rgba(45,90,76,0.12), transparent 60%),
          linear-gradient(135deg, rgba(255,255,255,0.96), rgba(241,246,243,0.96));
      }
      .theme-dark .wealthHero {
        background:
          radial-gradient(620px 220px at 85% -10%, rgba(116,198,167,0.13), transparent 60%),
          linear-gradient(135deg, rgba(17,27,23,0.96), rgba(9,16,13,0.98));
      }
      .wealthHeroInner {
        position: relative;
        z-index: 1;
        display: grid;
        gap: 18px;
      }
      .wealthEyebrow {
        margin: 0 0 8px;
        font-size: 12px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .wealthHeroTop {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 18px;
      }
      .wealthHeroTitle {
        margin: 0;
        font-family: "DM Serif Display", "Inter", serif;
        font-size: clamp(2rem, 4vw, 3rem);
        font-weight: 400;
        line-height: 1.05;
      }
      .wealthHeroSub {
        margin: 10px 0 0;
        max-width: 760px;
        color: var(--muted);
        font-size: 15px;
      }
      .wealthHeroActions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .wealthMetaRow {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .wealthMetaPill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 7px 12px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--ink);
        font-size: 12px;
      }
      .wealthSummaryGrid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }
      .wealthStatCard {
        display: grid;
        gap: 8px;
        min-height: 0;
      }
      .wealthStatLabel {
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .wealthStatValue {
        font-size: clamp(1.12rem, 2.2vw, 1.65rem);
        font-weight: 800;
        line-height: 1.05;
      }
      .wealthStatMeta {
        font-size: 13px;
        color: var(--muted);
      }
      .wealthChartGrid,
      .wealthSplit {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(320px, 0.9fr);
        gap: 16px;
      }
      .wealthSplit {
        grid-template-columns: minmax(320px, 0.92fr) minmax(0, 1.08fr);
      }
      .wealthPanel {
        display: grid;
        gap: 16px;
      }
      .wealthPanelHead {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .wealthPanelTitle {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
      }
      .wealthPanelSub {
        margin: 4px 0 0;
        color: var(--muted);
        font-size: 14px;
      }
      .wealthChartWrap {
        height: 280px;
      }
      .wealthFilterRow {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .wealthFilterBtn {
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--ink);
        border-radius: 10px;
        padding: 8px 12px;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-weight: 800;
        cursor: pointer;
      }
      .wealthFilterBtn:hover {
        background: var(--accent-soft);
        border-color: rgba(45,90,76,0.35);
      }
      .wealthFilterBtn:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      .wealthFilterBtn.active {
        background: var(--accent);
        border-color: var(--accent);
        color: #f8fbff;
      }
      .wealthAssetGrid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 16px;
      }
      .wealthAssetCard {
        display: grid;
        gap: 14px;
        cursor: pointer;
        transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .wealthAssetCard:hover {
        transform: translateY(-2px);
        border-color: rgba(45,90,76,0.35);
      }
      .wealthAssetCard.selected {
        border-color: rgba(45,90,76,0.55);
        box-shadow: 0 18px 28px -24px var(--shadow);
      }
      .wealthAssetTop,
      .wealthValueRow,
      .wealthCardActions,
      .wealthAllocationTop,
      .wealthCallout {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .wealthAssetTop {
        align-items: flex-start;
      }
      .wealthAssetName {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
      }
      .wealthAssetSub {
        margin: 4px 0 0;
        color: var(--muted);
        font-size: 13px;
      }
      .wealthBadgeRow {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .wealthBadge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 9px;
        border-radius: 999px;
        border: 1px solid var(--border);
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--ink);
        background: var(--surface);
      }
      .wealthBadgeDot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        flex: 0 0 auto;
      }
      .wealthValue {
        font-size: 20px;
        font-weight: 700;
      }
      .wealthValueMeta {
        font-size: 13px;
        color: var(--muted);
      }
      .wealthChange {
        font-weight: 700;
      }
      .wealthChange.pos { color: var(--success); }
      .wealthChange.neg { color: var(--danger); }
      .wealthMiniGrid,
      .wealthKeyStats,
      .wealthPropertyGrid,
      .wealthFormGrid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .wealthMiniItem,
      .wealthKeyStat {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 12px;
        background: var(--surface);
      }
      .wealthMiniLabel,
      .wealthKeyStatLabel,
      .wealthFieldLabel {
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .wealthMiniValue,
      .wealthKeyStatValue {
        margin-top: 5px;
        font-weight: 700;
      }
      .wealthSpark {
        height: 64px;
      }
      .wealthAllocationList {
        display: grid;
        gap: 14px;
      }
      .wealthAllocationBar {
        height: 10px;
        border-radius: 999px;
        background: var(--border-soft);
        overflow: hidden;
      }
      .wealthAllocationFill {
        height: 100%;
        border-radius: inherit;
      }
      .wealthDetailHeader {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
      }
      .wealthDetailTitle {
        margin: 0;
        font-size: 22px;
        font-weight: 700;
      }
      .wealthDetailMeta {
        margin: 5px 0 0;
        color: var(--muted);
        font-size: 14px;
      }
      .wealthDetailChart {
        height: 260px;
      }
      .wealthForm {
        display: grid;
        gap: 14px;
      }
      .wealthField {
        display: grid;
        gap: 6px;
      }
      .wealthField .inputSm,
      .wealthField .selectSm {
        width: 100%;
      }
      .wealthFormHint,
      .wealthNote,
      .wealthEmptyText {
        margin: 0;
        color: var(--muted);
        font-size: 13px;
      }
      .wealthError {
        border: 1px solid rgba(181,71,60,0.45);
        background: rgba(181,71,60,0.1);
        color: var(--danger);
        border-radius: var(--radius-card);
        padding: 10px 12px;
        font-size: 13px;
      }
      .wealthEmpty {
        display: grid;
        gap: 10px;
        padding: 8px 0;
      }
      .wealthEmptyTitle {
        font-size: 18px;
        font-weight: 700;
      }
      .wealthPropertyGrid {
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      }
      .wealthMuted {
        color: var(--muted);
      }
      .wealthInlineBtn {
        padding: 7px 11px;
        font-size: 12px;
      }
      .wealthLoadingBar {
        border: 1px solid var(--border-soft);
        border-radius: var(--radius-card);
        padding: 12px 14px;
        background: var(--surface);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
      }
      .wealthLoadingCopy {
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--muted);
        font-size: 13px;
        font-weight: 700;
      }
      .wealthLoadingSkeletons {
        display: flex;
        gap: 8px;
        flex: 1;
        justify-content: flex-end;
      }
      .wealthLoadingSkeletons .skeleton {
        height: 10px;
        width: min(110px, 18vw);
        border-radius: 999px;
      }
      .wealthHoldingsWrap {
        border-radius: var(--radius-card);
      }
      .wealthHoldingsTable {
        min-width: 1080px;
      }
      .wealthHoldingsTable th,
      .wealthHoldingsTable td {
        vertical-align: middle;
        white-space: nowrap;
      }
      .wealthHoldingsTable tbody tr {
        cursor: pointer;
        transition: background-color 160ms ease;
      }
      .wealthHoldingsTable tbody tr:hover,
      .wealthHoldingsTable tbody tr.selected {
        background: var(--accent-soft);
      }
      .wealthHoldingName {
        display: grid;
        gap: 3px;
      }
      .wealthHoldingTitle {
        font-weight: 800;
        color: var(--ink);
      }
      .wealthHoldingSub {
        color: var(--muted);
        font-size: 12px;
      }
      .wealthTypeCell {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }
      .wealthTableSpark {
        width: 120px;
        height: 38px;
        margin-left: auto;
      }
      .wealthTableActions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      @media (max-width: 1080px) {
        .wealthSummaryGrid,
        .wealthChartGrid,
        .wealthSplit {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 720px) {
        .wealthHeroTop,
        .wealthPanelHead,
        .wealthAssetTop,
        .wealthValueRow,
        .wealthCallout,
        .wealthDetailHeader {
          flex-direction: column;
          align-items: flex-start;
        }
        .wealthSummaryGrid,
        .wealthMiniGrid,
        .wealthKeyStats,
        .wealthFormGrid {
          grid-template-columns: 1fr;
        }
        .wealthHeroActions {
          justify-content: flex-start;
        }
        .wealthLoadingBar {
          align-items: flex-start;
          flex-direction: column;
        }
        .wealthLoadingSkeletons {
          width: 100%;
          justify-content: flex-start;
        }
      }
    `}</style>
  );
}

function StatCard({ label, value, meta }) {
  return (
    <article className="card wealthStatCard">
      <div className="wealthStatLabel">{label}</div>
      <div className="wealthStatValue">{value}</div>
      <div className="wealthStatMeta">{meta}</div>
    </article>
  );
}

function Sparkline({ data, color, height = 64 }) {
  return (
    <div className="wealthSpark" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function AllocationPanel({ allocation, locale, currency }) {
  if (allocation.length === 0) {
    return (
      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Allocation</h3>
            <p className="wealthPanelSub">Portfolio distribution appears once positions are added.</p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card wealthPanel">
      <div className="wealthPanelHead">
        <div>
          <h3 className="wealthPanelTitle">Allocation</h3>
          <p className="wealthPanelSub">Value split across every asset class tracked in WealthMax.</p>
        </div>
      </div>
      <div className="wealthAllocationList">
        {allocation.map((entry) => (
          <div key={entry.type} className="wealthAllocationRow">
            <div className="wealthAllocationTop">
              <span>{entry.label}</span>
              <span>{formatCurrency(entry.value, locale, currency, true)}</span>
            </div>
            <div className="wealthAllocationBar">
              <div
                className="wealthAllocationFill"
                style={{
                  width: `${Math.max(6, entry.pct)}%`,
                  background: entry.color,
                }}
              />
            </div>
            <div className="wealthValueMeta">{formatPercent(entry.pct)}</div>
          </div>
        ))}
      </div>
    </article>
  );
}

function AssetCard({ asset, selected, locale, currency, onSelect, onEdit, onRemove, onOpenProperty, portfolioValue }) {
  const allocationPct = portfolioValue > 0 ? (asset.currentValue / portfolioValue) * 100 : 0;
  const changeClass = asset.gain >= 0 ? "pos" : "neg";
  const detailLabel = asset.source === "property" ? "Tracked from RentMax" : asset.priceSource;

  return (
    <article
      className={`card wealthAssetCard ${selected ? "selected" : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(asset.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(asset.id);
        }
      }}
    >
      <div className="wealthAssetTop">
        <div>
          <h4 className="wealthAssetName">{asset.name}</h4>
          <p className="wealthAssetSub">{asset.subtitle}</p>
        </div>
        <div className="wealthBadgeRow">
          <span className="wealthBadge">
            <span className="wealthBadgeDot" style={{ background: asset.typeMeta.color }} />
            {asset.typeMeta.label}
          </span>
          <span className="wealthBadge">{asset.priceSourceBadge}</span>
        </div>
      </div>

      <div className="wealthValueRow">
        <div>
          <div className="wealthValue">{formatCurrency(asset.currentValue, locale, currency)}</div>
          <div className="wealthValueMeta">{detailLabel}</div>
        </div>
        <div className={`wealthChange ${changeClass}`}>{formatPercent(asset.returnPct)}</div>
      </div>

      <Sparkline data={asset.timeline} color={asset.typeMeta.color} />

      <div className="wealthMiniGrid">
        <div className="wealthMiniItem">
          <div className="wealthMiniLabel">Cost basis</div>
          <div className="wealthMiniValue">{formatCurrency(asset.costBasis, locale, currency)}</div>
        </div>
        <div className="wealthMiniItem">
          <div className="wealthMiniLabel">Allocation</div>
          <div className="wealthMiniValue">{formatPercent(allocationPct)}</div>
        </div>
      </div>

      <div className="wealthCardActions">
        <span className="wealthValueMeta">Added {formatDate(asset.purchaseDate, locale)}</span>
        {asset.source === "manual" ? (
          <>
            <button
              className="btn btnSecondary wealthInlineBtn"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(asset);
              }}
            >
              Edit
            </button>
            <button
              className="btn wealthInlineBtn"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRemove(asset.id);
              }}
            >
              Remove
            </button>
          </>
        ) : (
          <button
            className="btn wealthInlineBtn"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenProperty?.(asset.recordId);
            }}
          >
            Open in RentMax
          </button>
        )}
      </div>
    </article>
  );
}

function HoldingsTable({ assets, selectedAssetId, locale, currency, portfolioValue, onSelect, onEdit, onRemove }) {
  return (
    <div className="tableWrap wealthHoldingsWrap">
      <table className="wealthHoldingsTable">
        <thead>
          <tr>
            <th>Holding</th>
            <th>Type</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Value</th>
            <th>Cost basis</th>
            <th>Appreciation</th>
            <th>Allocation</th>
            <th>Trend</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => {
            const allocationPct = portfolioValue > 0 ? (asset.currentValue / portfolioValue) * 100 : 0;
            const changeClass = asset.gain >= 0 ? "pos" : "neg";
            return (
              <tr
                key={asset.id}
                className={asset.id === selectedAssetId ? "selected" : ""}
                onClick={() => onSelect(asset.id)}
              >
                <td style={{ textAlign: "left" }}>
                  <div className="wealthHoldingName">
                    <span className="wealthHoldingTitle wealthAssetName">{asset.name}</span>
                    <span className="wealthHoldingSub">{asset.subtitle || asset.symbol || "Manual holding"}</span>
                  </div>
                </td>
                <td style={{ textAlign: "left" }}>
                  <span className="wealthTypeCell">
                    <span className="wealthBadgeDot" style={{ background: asset.typeMeta.color }} />
                    {asset.typeMeta.label}
                  </span>
                </td>
                <td className="mono">{formatQuantity(asset.quantity)}</td>
                <td className="mono">{formatCurrency(asset.currentPrice, locale, currency)}</td>
                <td className="mono">{formatCurrency(asset.currentValue, locale, currency)}</td>
                <td className="mono">{formatCurrency(asset.costBasis, locale, currency)}</td>
                <td className={`mono ${changeClass}`}>
                  {formatCurrency(asset.gain, locale, currency)}
                  <div className="wealthHoldingSub">{formatPercent(asset.returnPct)}</div>
                </td>
                <td className="mono">{formatPercent(allocationPct)}</td>
                <td>
                  <div className="wealthTableSpark">
                    <Sparkline data={asset.timeline} color={asset.typeMeta.color} height={38} />
                  </div>
                </td>
                <td>
                  <div className="wealthTableActions">
                    <button
                      className="btn btnSecondary wealthInlineBtn"
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onEdit(asset);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn wealthInlineBtn"
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onRemove(asset.id);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AssetDetailPanel({ asset, locale, currency, isDark, onOpenProperty }) {
  const chartText = isDark ? "#f8fafc" : "#111827";
  const chartGrid = isDark ? "#2a3a52" : "#cbd5e1";
  const tooltipStyle = {
    background: isDark ? "#0f1726" : "#ffffff",
    border: `1px solid ${chartGrid}`,
    borderRadius: 12,
    color: chartText,
  };

  if (!asset) {
    return (
      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Selected asset</h3>
            <p className="wealthPanelSub">Choose a holding or property to inspect its value path and key metrics.</p>
          </div>
        </div>
      </article>
    );
  }

  const propertyStats = [
    { label: "Estimated value", value: formatCurrency(asset.currentValue, locale, currency) },
    { label: "Purchase basis", value: formatCurrency(asset.costBasis, locale, currency) },
    { label: "Projected rent", value: formatCurrency(asset.monthlyRent || 0, locale, currency) },
    { label: "Monthly cash flow", value: formatCurrency(asset.monthlyCashFlow || 0, locale, currency) },
    {
      label: "Cap rate",
      value: asset.capRate !== null && asset.capRate !== undefined ? formatPercent(asset.capRate) : "-",
    },
    {
      label: "DSCR",
      value: asset.dscr !== null && asset.dscr !== undefined ? (Math.round(asset.dscr * 100) / 100).toFixed(2) : "-",
    },
  ];
  const holdingStats = [
    { label: "Quantity", value: formatQuantity(asset.quantity) },
    { label: "Purchase price", value: formatCurrency(asset.purchasePrice, locale, currency) },
    { label: "Current price", value: formatCurrency(asset.currentPrice, locale, currency) },
    { label: "Cost basis", value: formatCurrency(asset.costBasis, locale, currency) },
    { label: "Current value", value: formatCurrency(asset.currentValue, locale, currency) },
    { label: "Return", value: formatPercent(asset.returnPct) },
  ];
  const stats = asset.type === "real_estate" ? propertyStats : holdingStats;

  return (
    <article className="card wealthPanel">
      <div className="wealthDetailHeader">
        <div>
          <div className="wealthBadgeRow">
            <span className="wealthBadge">
              <span className="wealthBadgeDot" style={{ background: asset.typeMeta.color }} />
              {asset.typeMeta.label}
            </span>
            <span className="wealthBadge">{asset.priceSource}</span>
          </div>
          <h3 className="wealthDetailTitle">{asset.name}</h3>
          <p className="wealthDetailMeta">{asset.subtitle}</p>
        </div>
        {asset.type === "real_estate" && onOpenProperty ? (
          <button className="btn" type="button" onClick={() => onOpenProperty(asset.recordId)}>
            Open in RentMax
          </button>
        ) : null}
      </div>

      <div className="wealthDetailChart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={asset.timeline}>
            <defs>
              <linearGradient id="wealthmax-detail-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={asset.typeMeta.color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={asset.typeMeta.color} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} />
            <YAxis
              tick={{ fill: chartText, fontSize: 11 }}
              tickFormatter={(value) => formatCurrency(value, locale, currency, true)}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => formatCurrency(Number(value), locale, currency)}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={asset.typeMeta.color}
              strokeWidth={2.4}
              fill="url(#wealthmax-detail-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="wealthKeyStats">
        {stats.map((entry) => (
          <div key={entry.label} className="wealthKeyStat">
            <div className="wealthKeyStatLabel">{entry.label}</div>
            <div className="wealthKeyStatValue">{entry.value}</div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function Wealthmax({
  activeTab: controlledTab,
  onTabChange,
  propertyReports = [],
  onOpenProperty,
  onStartRentmax,
  orgId = "org_main",
  locale = "en-US",
  currency = "USD",
  theme = "dark",
}) {
  const validTab = DASHBOARD_TABS.some((entry) => entry.id === controlledTab) ? controlledTab : null;
  const [internalTab, setInternalTab] = useState(validTab || "overview");
  const [assetFilter, setAssetFilter] = useState("all");
  const [holdings, setHoldings] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(makeEmptyForm());
  const [formError, setFormError] = useState("");
  const [quoteMap, setQuoteMap] = useState({});
  const [quoteStatus, setQuoteStatus] = useState("idle");
  const [quoteError, setQuoteError] = useState("");
  const [quotesUpdatedAt, setQuotesUpdatedAt] = useState("");
  const [quoteRefreshTick, setQuoteRefreshTick] = useState(0);

  const activeTab = validTab || internalTab;
  const setActiveTab = onTabChange || setInternalTab;
  const isDark = theme === "dark";
  const storageKey = `rentmax_wealthmax_holdings_v2:${orgId}`;

  useEffect(() => {
    const next = readStoredHoldings(storageKey).map(normalizeHolding);
    setStorageReady(false);
    setHoldings(next);
    setStorageReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!storageReady) {return;}
    writeStoredHoldings(storageKey, holdings);
  }, [storageKey, holdings, storageReady]);

  useEffect(() => {
    const stockSymbols = Array.from(new Set(
      holdings
        .filter((holding) => holding.type === "equity" && holding.symbol)
        .map((holding) => normalizeSymbol(holding.symbol)),
    ));
    const metalSymbols = Array.from(new Set(
      holdings
        .filter((holding) => holding.type === "metal" && holding.symbol)
        .map((holding) => normalizeSymbol(holding.symbol)),
    ));
    const cryptoAssets = Array.from(new Map(
      holdings
        .filter((holding) => holding.type === "crypto")
        .map((holding) => {
          const resolved = resolveCryptoAsset(holding.symbol || holding.name);
          return resolved ? [resolved.symbol, resolved] : null;
        })
        .filter(Boolean),
    ).values());

    let cancelled = false;

    if (stockSymbols.length === 0 && metalSymbols.length === 0 && cryptoAssets.length === 0) {
      setQuoteMap({});
      setQuoteStatus("idle");
      setQuoteError("");
      setQuotesUpdatedAt("");
      return () => {
        cancelled = true;
      };
    }

    const fetchQuotes = async () => {
      setQuoteStatus("loading");
      setQuoteError("");
      const nextQuotes = {};
      const errors = [];

      if (stockSymbols.length > 0) {
        try {
          const path = `/api/stocks?symbols=${encodeURIComponent(stockSymbols.join(","))}`;
          const result = await requestWithFallback(getRequestPaths(path), {}, { cache: true, cacheTtlMs: 45_000 });
          const rows = Array.isArray(result?.data?.data) ? result.data.data : [];
          rows.forEach((quote) => {
            nextQuotes[getQuoteKey("equity", quote.symbol)] = {
              price: toNum(quote.price),
              dayPct: quote.changePercent,
              sourceLabel: "Live equity quote",
              name: quote.symbol,
            };
          });
        } catch (error) {
          errors.push(supportMessage(error, "Stock prices unavailable."));
        }
      }

      if (metalSymbols.length > 0) {
        try {
          const path = `/api/metals?symbols=${encodeURIComponent(metalSymbols.join(","))}`;
          const result = await requestWithFallback(getRequestPaths(path), {}, { cache: true, cacheTtlMs: 45_000 });
          const rows = Array.isArray(result?.data?.data) ? result.data.data : [];
          rows.forEach((quote) => {
            nextQuotes[getQuoteKey("metal", quote.symbol)] = {
              price: toNum(quote.price),
              dayPct: null,
              sourceLabel: "Live metals quote",
              name: METAL_LABELS[quote.symbol] || quote.symbol,
            };
          });
        } catch (error) {
          errors.push(supportMessage(error, "Metals prices unavailable."));
        }
      }

      if (cryptoAssets.length > 0) {
        try {
          const ids = cryptoAssets.map((asset) => asset.id).join(",");
          const response = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=usd&include_24hr_change=true`,
          );
          if (!response.ok) {
            throw new Error(`CoinGecko ${response.status}`);
          }
          const payload = await response.json();
          cryptoAssets.forEach((asset) => {
            const entry = payload?.[asset.id];
            nextQuotes[getQuoteKey("crypto", asset.symbol)] = {
              price: toNum(entry?.usd),
              dayPct: entry?.usd_24h_change ?? null,
              sourceLabel: "Live crypto quote",
              name: asset.name,
            };
          });
        } catch (error) {
          errors.push(supportMessage(error, "Crypto prices unavailable."));
        }
      }

      if (cancelled) {return;}
      setQuoteMap(nextQuotes);
      setQuoteStatus(errors.length && Object.keys(nextQuotes).length === 0 ? "error" : "success");
      setQuoteError(errors.join(" "));
      setQuotesUpdatedAt(new Date().toISOString());
    };

    fetchQuotes().catch((error) => {
      if (cancelled) {return;}
      setQuoteStatus("error");
      setQuoteError(supportMessage(error, "Quote refresh failed."));
      setQuoteMap({});
    });

    return () => {
      cancelled = true;
    };
  }, [holdings, quoteRefreshTick]);

  const manualAssets = useMemo(() => buildManualAssets(holdings, quoteMap, locale), [holdings, quoteMap, locale]);
  const propertyAssets = useMemo(() => buildPropertyAssets(propertyReports, locale), [propertyReports, locale]);
  const allAssets = useMemo(
    () => [...propertyAssets, ...manualAssets].sort((a, b) => b.currentValue - a.currentValue),
    [propertyAssets, manualAssets],
  );

  const totalValue = useMemo(
    () => allAssets.reduce((sum, asset) => sum + asset.currentValue, 0),
    [allAssets],
  );
  const totalCostBasis = useMemo(
    () => allAssets.reduce((sum, asset) => sum + asset.costBasis, 0),
    [allAssets],
  );
  const totalGain = totalValue - totalCostBasis;
  const totalReturnPct = totalCostBasis > 0 ? (totalGain / totalCostBasis) * 100 : 0;
  const realEstateValue = useMemo(
    () => propertyAssets.reduce((sum, asset) => sum + asset.currentValue, 0),
    [propertyAssets],
  );
  const dailyMoveValue = useMemo(
    () => manualAssets.reduce((sum, asset) => {
      if (!Number.isFinite(asset.dayPct)) {return sum;}
      return sum + (asset.currentValue * asset.dayPct) / 100;
    }, 0),
    [manualAssets],
  );
  const dailyMovePct = totalValue > 0 ? (dailyMoveValue / totalValue) * 100 : 0;
  const portfolioTimeline = useMemo(() => buildPortfolioTimeline(allAssets, locale), [allAssets, locale]);
  const realEstateTimeline = useMemo(() => buildPortfolioTimeline(propertyAssets, locale), [propertyAssets, locale]);
  const allocation = useMemo(() => {
    if (totalValue <= 0) {return [];}
    const grouped = allAssets.reduce((map, asset) => {
      map[asset.type] = (map[asset.type] || 0) + asset.currentValue;
      return map;
    }, {});
    return Object.entries(grouped)
      .map(([type, value]) => ({
        type,
        label: TYPE_META[type]?.plural || TYPE_META[type]?.label || type,
        value,
        pct: (value / totalValue) * 100,
        color: TYPE_META[type]?.color || "#2D5A4C",
      }))
      .sort((a, b) => b.value - a.value);
  }, [allAssets, totalValue]);

  const visibleOverviewAssets = useMemo(() => allAssets.filter((asset) => assetFilter === "all" || asset.type === assetFilter), [allAssets, assetFilter]);
  const visibleManualAssets = useMemo(() => manualAssets.filter((asset) => assetFilter === "all" || asset.type === assetFilter), [manualAssets, assetFilter]);

  const tabAssetPool = useMemo(() => {
    if (activeTab === "holdings") {return manualAssets;}
    if (activeTab === "properties") {return propertyAssets;}
    return allAssets;
  }, [activeTab, manualAssets, propertyAssets, allAssets]);

  useEffect(() => {
    const fallbackId = tabAssetPool[0]?.id || "";
    setSelectedAssetId((current) => (tabAssetPool.some((asset) => asset.id === current) ? current : fallbackId));
  }, [tabAssetPool]);

  const selectedAsset = tabAssetPool.find((asset) => asset.id === selectedAssetId) || tabAssetPool[0] || null;

  const manualCount = manualAssets.length;
  const propertyCount = propertyAssets.length;
  const rentRoll = propertyAssets.reduce((sum, asset) => sum + (asset.monthlyRent || 0), 0);
  const avgPropertyCashFlow = propertyAssets.length
    ? propertyAssets.reduce((sum, asset) => sum + (asset.monthlyCashFlow || 0), 0) / propertyAssets.length
    : 0;

  const handleFieldChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const resetForm = () => {
    setEditingId("");
    setForm(makeEmptyForm());
    setFormError("");
  };

  const handleEditHolding = (asset) => {
    const base = holdings.find((entry) => entry.id === asset.id);
    if (!base) {return;}
    setEditingId(asset.id);
    setForm({
      name: base.name,
      type: base.type,
      symbol: base.symbol,
      quantity: base.quantity,
      purchaseDate: base.purchaseDate,
      purchasePrice: base.purchasePrice,
      currentPrice: base.currentPrice,
    });
    setFormError("");
    setSelectedAssetId(asset.id);
    setActiveTab("holdings");
  };

  const handleRemoveHolding = (id) => {
    if (typeof window !== "undefined") {
      const confirmed = window.confirm("Remove this holding from WealthMax?");
      if (!confirmed) {return;}
    }
    setHoldings((current) => current.filter((entry) => entry.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const handleSubmitHolding = (event) => {
    event.preventDefault();
    const quantity = toNum(form.quantity);
    const purchasePrice = toNum(form.purchasePrice);
    const currentPrice = toNum(form.currentPrice);
    const symbol = normalizeSymbol(form.symbol);

    if (!String(form.name || "").trim() && !symbol) {
      setFormError("Add an asset name or ticker so the holding is identifiable.");
      return;
    }
    if (!form.purchaseDate) {
      setFormError("Purchase date is required.");
      return;
    }
    if (quantity <= 0) {
      setFormError("Quantity owned must be greater than 0.");
      return;
    }
    if (purchasePrice <= 0) {
      setFormError("Purchase price must be greater than 0.");
      return;
    }
    if (currentPrice < 0) {
      setFormError("Current price cannot be negative.");
      return;
    }

    const next = normalizeHolding({
      id: editingId || makeId("wmh"),
      name: form.name,
      type: form.type,
      symbol,
      quantity: toFixedString(quantity),
      purchaseDate: form.purchaseDate,
      purchasePrice: toFixedString(purchasePrice),
      currentPrice: toFixedString(currentPrice),
      createdAt: editingId ? holdings.find((entry) => entry.id === editingId)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    setHoldings((current) => {
      if (!editingId) {return [next, ...current];}
      return current.map((entry) => (entry.id === editingId ? next : entry));
    });
    setSelectedAssetId(next.id);
    resetForm();
  };

  const quoteStatusLabel = quoteStatus === "loading"
    ? "Refreshing quotes"
    : quotesUpdatedAt
      ? `Quotes updated ${formatDate(quotesUpdatedAt, locale)}`
      : "Quotes will appear once live assets are added";

  const renderPortfolioChart = () => {
    const chartText = isDark ? "#f8fafc" : "#111827";
    const chartGrid = isDark ? "#2a3a52" : "#cbd5e1";
    const tooltipStyle = {
      background: isDark ? "#0f1726" : "#ffffff",
      border: `1px solid ${chartGrid}`,
      borderRadius: 12,
      color: chartText,
    };

    if (allAssets.length === 0) {
      return (
        <article className="card wealthPanel">
          <div className="wealthPanelHead">
            <div>
              <h3 className="wealthPanelTitle">Portfolio performance</h3>
              <p className="wealthPanelSub">Add a holding or connect a property to start tracking value.</p>
            </div>
          </div>
          <div className="wealthEmpty">
            <div className="wealthEmptyTitle">Nothing is being tracked yet.</div>
            <p className="wealthEmptyText">
              Add stocks, crypto, bonds, or metals manually. Saved RentMax reports will appear here as real estate automatically.
            </p>
          </div>
        </article>
      );
    }

    return (
      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Portfolio performance</h3>
            <p className="wealthPanelSub">A lightweight 12-month value path from each position&apos;s entry basis to today.</p>
          </div>
        </div>
        <div className="wealthChartWrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={portfolioTimeline}>
              <defs>
                <linearGradient id="wealthmax-portfolio-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2D5A4C" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#2D5A4C" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartGrid} strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 11 }} />
              <YAxis
                tick={{ fill: chartText, fontSize: 11 }}
                tickFormatter={(value) => formatCurrency(value, locale, currency, true)}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => formatCurrency(Number(value), locale, currency)}
              />
              <Area type="monotone" dataKey="value" stroke="#2D5A4C" strokeWidth={2.4} fill="url(#wealthmax-portfolio-fill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>
    );
  };

  const renderOverview = () => (
    <>
      <div className="wealthChartGrid">
        {renderPortfolioChart()}
        <AllocationPanel allocation={allocation} locale={locale} currency={currency} />
      </div>

      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Unified holdings</h3>
            <p className="wealthPanelSub">Every market position and connected property in the same tracking view.</p>
          </div>
          <div className="wealthFilterRow">
            {ASSET_FILTERS.map((filter) => (
              <button
                key={filter.id}
                className={`wealthFilterBtn ${assetFilter === filter.id ? "active" : ""}`}
                type="button"
                onClick={() => setAssetFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {visibleOverviewAssets.length === 0 ? (
          <div className="wealthEmpty">
            <div className="wealthEmptyTitle">No assets match this filter.</div>
            <p className="wealthEmptyText">Switch to another asset class or add a new position.</p>
          </div>
        ) : (
          <div className="wealthAssetGrid">
            {visibleOverviewAssets.slice(0, 8).map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                selected={asset.id === selectedAssetId}
                locale={locale}
                currency={currency}
                portfolioValue={totalValue}
                onSelect={setSelectedAssetId}
                onEdit={handleEditHolding}
                onRemove={handleRemoveHolding}
                onOpenProperty={onOpenProperty}
              />
            ))}
          </div>
        )}
      </article>

      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Connected RentMax properties</h3>
            <p className="wealthPanelSub">Saved reports flow into WealthMax as real-estate positions automatically.</p>
          </div>
          {propertyCount > 0 ? (
            <button className="btn btnSecondary" type="button" onClick={() => setActiveTab("properties")}>
              Open properties
            </button>
          ) : (
            <button className="btn btnSecondary" type="button" onClick={onStartRentmax}>
              Create a RentMax report
            </button>
          )}
        </div>
        {propertyCount === 0 ? (
          <div className="wealthEmpty">
            <div className="wealthEmptyTitle">No properties are synced yet.</div>
            <p className="wealthEmptyText">
              Save a property report in RentMax and WealthMax will add it to the portfolio automatically.
            </p>
          </div>
        ) : (
          <div className="wealthPropertyGrid">
            {propertyAssets.slice(0, 3).map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                selected={asset.id === selectedAssetId}
                locale={locale}
                currency={currency}
                portfolioValue={totalValue}
                onSelect={setSelectedAssetId}
                onEdit={handleEditHolding}
                onRemove={handleRemoveHolding}
                onOpenProperty={onOpenProperty}
              />
            ))}
          </div>
        )}
      </article>
    </>
  );

  const renderHoldings = () => (
    <>
      <div className="wealthSplit">
        <article className="card wealthPanel">
          <div className="wealthPanelHead">
            <div>
              <h3 className="wealthPanelTitle">Add or update a holding</h3>
              <p className="wealthPanelSub">Track manual positions alongside RentMax properties with the same portfolio model.</p>
            </div>
            {editingId ? (
              <button className="btn btnSecondary" type="button" onClick={resetForm}>
                Cancel edit
              </button>
            ) : null}
          </div>

          <form className="wealthForm" onSubmit={handleSubmitHolding}>
            <div className="wealthFormGrid">
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-name">Asset name</label>
                <input
                  id="wealth-holding-name"
                  className="inputSm"
                  type="text"
                  value={form.name}
                  onChange={handleFieldChange("name")}
                  placeholder="Apple, Bitcoin, 10Y Treasury"
                />
              </div>
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-type">Asset type</label>
                <select
                  id="wealth-holding-type"
                  className="selectSm"
                  value={form.type}
                  onChange={handleFieldChange("type")}
                >
                  {HOLDING_TYPES.map((type) => (
                    <option key={type.id} value={type.id}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-symbol">Ticker / symbol</label>
                <input
                  id="wealth-holding-symbol"
                  className="inputSm"
                  type="text"
                  value={form.symbol}
                  onChange={handleFieldChange("symbol")}
                  placeholder={form.type === "metal" ? "XAU, XAG" : form.type === "crypto" ? "BTC, ETH" : "AAPL, TLT"}
                />
              </div>
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-date">Purchase date</label>
                <input
                  id="wealth-holding-date"
                  className="inputSm"
                  type="date"
                  value={form.purchaseDate}
                  onChange={handleFieldChange("purchaseDate")}
                />
              </div>
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-quantity">Quantity owned</label>
                <input
                  id="wealth-holding-quantity"
                  className="inputSm"
                  type="number"
                  min="0"
                  step="any"
                  value={form.quantity}
                  onChange={handleFieldChange("quantity")}
                  placeholder="10"
                />
              </div>
              <div className="wealthField">
                <label className="wealthFieldLabel" htmlFor="wealth-holding-purchase">Purchase price</label>
                <input
                  id="wealth-holding-purchase"
                  className="inputSm"
                  type="number"
                  min="0"
                  step="any"
                  value={form.purchasePrice}
                  onChange={handleFieldChange("purchasePrice")}
                  placeholder="175"
                />
              </div>
            </div>

            <div className="wealthField">
              <label className="wealthFieldLabel" htmlFor="wealth-holding-current">Current price override</label>
              <input
                id="wealth-holding-current"
                className="inputSm"
                type="number"
                min="0"
                step="any"
                value={form.currentPrice}
                onChange={handleFieldChange("currentPrice")}
                placeholder="Leave blank to use live pricing when available"
              />
            </div>

            <p className="wealthFormHint">
              Equities use live Alpaca quotes by ticker. Crypto supports major symbols like BTC, ETH, SOL, and XRP. Metals support codes like XAU and XAG. Bonds can use the manual current price field.
            </p>

            {formError ? <div className="wealthError">{formError}</div> : null}
            {quoteError ? <div className="wealthError">{quoteError}</div> : null}

            <div className="wealthCardActions">
              <button className="btn btnPrimary" type="submit">
                {editingId ? "Update Holding" : "Add Holding"}
              </button>
              <button className="btn btnSecondary" type="button" onClick={() => setQuoteRefreshTick((tick) => tick + 1)}>
                {quoteStatus === "loading" ? "Refreshing..." : "Refresh prices"}
              </button>
            </div>
          </form>
        </article>

        <AssetDetailPanel asset={selectedAsset} locale={locale} currency={currency} isDark={isDark} onOpenProperty={onOpenProperty} />
      </div>

      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Manual positions</h3>
            <p className="wealthPanelSub">Edit or remove any holding without breaking the unified portfolio view.</p>
          </div>
          <div className="wealthFilterRow">
            {ASSET_FILTERS.filter((filter) => filter.id === "all" || filter.id !== "real_estate").map((filter) => (
              <button
                key={filter.id}
                className={`wealthFilterBtn ${assetFilter === filter.id ? "active" : ""}`}
                type="button"
                onClick={() => setAssetFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {visibleManualAssets.length === 0 ? (
          <div className="wealthEmpty">
            <div className="wealthEmptyTitle">No manual holdings yet.</div>
            <p className="wealthEmptyText">Use the form above to add the first position to WealthMax.</p>
          </div>
        ) : (
          <HoldingsTable
            assets={visibleManualAssets}
            selectedAssetId={selectedAssetId}
            locale={locale}
            currency={currency}
            portfolioValue={totalValue}
            onSelect={setSelectedAssetId}
            onEdit={handleEditHolding}
            onRemove={handleRemoveHolding}
          />
        )}
      </article>
    </>
  );

  const renderProperties = () => (
    <>
      <div className="wealthChartGrid">
        <article className="card wealthPanel">
          <div className="wealthPanelHead">
            <div>
              <h3 className="wealthPanelTitle">Real estate performance</h3>
              <p className="wealthPanelSub">Connected property value alongside projected rent and cash flow.</p>
            </div>
          </div>
          {propertyAssets.length === 0 ? (
            <div className="wealthEmpty">
              <div className="wealthEmptyTitle">No connected properties yet.</div>
              <p className="wealthEmptyText">Create and save a RentMax report to turn it into a real-estate position here.</p>
              <div>
                <button className="btn btnPrimary" type="button" onClick={onStartRentmax}>Open RentMax</button>
              </div>
            </div>
          ) : (
            <div className="wealthChartWrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={realEstateTimeline}>
                  <defs>
                    <linearGradient id="wealthmax-property-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#59a97d" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#59a97d" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={isDark ? "#2a3a52" : "#cbd5e1"} strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fill: isDark ? "#f8fafc" : "#111827", fontSize: 11 }} />
                  <YAxis
                    tick={{ fill: isDark ? "#f8fafc" : "#111827", fontSize: 11 }}
                    tickFormatter={(value) => formatCurrency(value, locale, currency, true)}
                  />
                  <Tooltip
                    contentStyle={{
                      background: isDark ? "#0f1726" : "#ffffff",
                      border: `1px solid ${isDark ? "#2a3a52" : "#cbd5e1"}`,
                      borderRadius: 12,
                      color: isDark ? "#f8fafc" : "#111827",
                    }}
                    formatter={(value) => formatCurrency(Number(value), locale, currency)}
                  />
                  <Area type="monotone" dataKey="value" stroke="#59a97d" strokeWidth={2.4} fill="url(#wealthmax-property-fill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <AssetDetailPanel asset={selectedAsset} locale={locale} currency={currency} isDark={isDark} onOpenProperty={onOpenProperty} />
      </div>

      <div className="wealthSummaryGrid">
        <StatCard
          label="Property value"
          value={formatCurrency(realEstateValue, locale, currency)}
          meta={`${propertyCount} connected ${propertyCount === 1 ? "property" : "properties"}`}
        />
        <StatCard
          label="Rent roll"
          value={formatCurrency(rentRoll, locale, currency)}
          meta="Monthly projected rent"
        />
        <StatCard
          label="Average cash flow"
          value={formatCurrency(avgPropertyCashFlow, locale, currency)}
          meta="Average monthly property cash flow"
        />
        <StatCard
          label="Cost basis"
          value={formatCurrency(propertyAssets.reduce((sum, asset) => sum + asset.costBasis, 0), locale, currency)}
          meta="Saved purchase basis across properties"
        />
      </div>

      <article className="card wealthPanel">
        <div className="wealthPanelHead">
          <div>
            <h3 className="wealthPanelTitle">Connected properties</h3>
            <p className="wealthPanelSub">Real estate positions stay in sync with the reports already saved in RentMax.</p>
          </div>
          <button className="btn btnSecondary" type="button" onClick={onStartRentmax}>
            Open RentMax
          </button>
        </div>
        {propertyAssets.length === 0 ? (
          <div className="wealthEmpty">
            <div className="wealthEmptyTitle">No holdings yet.</div>
            <p className="wealthEmptyText">Add your first holding by saving a RentMax analysis. WealthMax will include it automatically.</p>
            <button className="btn btnPrimary" type="button" onClick={onStartRentmax}>
              Add your first holding
            </button>
          </div>
        ) : (
          <div className="wealthPropertyGrid">
            {propertyAssets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                selected={asset.id === selectedAssetId}
                locale={locale}
                currency={currency}
                portfolioValue={totalValue}
                onSelect={setSelectedAssetId}
                onEdit={handleEditHolding}
                onRemove={handleRemoveHolding}
                onOpenProperty={onOpenProperty}
              />
            ))}
          </div>
        )}
      </article>
    </>
  );

  return (
    <div className="wealthmaxPage">
      <WealthmaxStyles />

      <section className="card wealthHero">
        <div className="wealthHeroInner">
          <div className="wealthHeroTop">
            <div>
              <p className="wealthEyebrow">WealthMax portfolio</p>
              <h2 className="wealthHeroTitle">One portfolio dashboard for markets and real estate.</h2>
              <p className="wealthHeroSub">
                Track manual holdings, connect saved RentMax properties, and follow total value, performance, and allocation in a single view that matches the rest of the platform.
              </p>
            </div>
            <div className="wealthHeroActions">
              <button className="btn btnSecondary" type="button" onClick={() => setQuoteRefreshTick((tick) => tick + 1)}>
                {quoteStatus === "loading" ? "Refreshing..." : "Refresh quotes"}
              </button>
              <button className="btn btnPrimary" type="button" onClick={() => setActiveTab("holdings")}>Add Holding</button>
            </div>
          </div>

          <div className="rentmaxTabs wealthTabBar">
            {DASHBOARD_TABS.map((tab) => (
              <button
                key={tab.id}
                className={`rentmaxTab ${activeTab === tab.id ? "rentmaxTabActive" : ""}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="wealthMetaRow">
            <span className="wealthMetaPill">{manualCount} manual {manualCount === 1 ? "holding" : "holdings"}</span>
            <span className="wealthMetaPill">{propertyCount} connected {propertyCount === 1 ? "property" : "properties"}</span>
            <span className="wealthMetaPill">{quoteStatusLabel}</span>
            {manualAssets.some((asset) => Number.isFinite(asset.dayPct)) ? (
              <span className="wealthMetaPill">Today {formatPercent(dailyMovePct)} ({formatCurrency(dailyMoveValue, locale, currency)})</span>
            ) : null}
          </div>
          {quoteError ? <div className="wealthError">{quoteError}</div> : null}
        </div>
      </section>

      {(!storageReady || quoteStatus === "loading") ? (
        <div className="wealthLoadingBar" role="status" aria-live="polite">
          <div className="wealthLoadingCopy">
            <span className="spinner" aria-hidden="true" />
            <span>{!storageReady ? "Loading portfolio" : "Refreshing market prices"}</span>
          </div>
          <div className="wealthLoadingSkeletons" aria-hidden="true">
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton" />
          </div>
        </div>
      ) : null}

      <section className="wealthSummaryGrid">
        <StatCard
          label="Portfolio value"
          value={formatCurrency(totalValue, locale, currency)}
          meta="Combined markets and connected real estate"
        />
        <StatCard
          label="Cost basis"
          value={formatCurrency(totalCostBasis, locale, currency)}
          meta="Purchase basis across tracked positions"
        />
        <StatCard
          label="Unrealized return"
          value={formatCurrency(totalGain, locale, currency)}
          meta={formatPercent(totalReturnPct)}
        />
        <StatCard
          label="Real estate share"
          value={formatPercent(totalValue > 0 ? (realEstateValue / totalValue) * 100 : 0)}
          meta={formatCurrency(realEstateValue, locale, currency)}
        />
      </section>

      {activeTab === "overview" ? renderOverview() : null}
      {activeTab === "holdings" ? renderHoldings() : null}
      {activeTab === "properties" ? renderProperties() : null}
    </div>
  );
}
