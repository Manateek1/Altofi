import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import Inputs from "./utils/Inputs.jsx";
import Wealthmax from "./wealthmax/Wealthmax.jsx";
import { Analytics } from "@vercel/analytics/react";
import { supabase } from "./utils/supabaseClient.js";
// If you're on localhost, call the deployed API instead.
// Replace the domain if your Vercel URL is different.
const API_BASE = typeof window !== "undefined" && window.location.origin.includes("localhost")
  ? "https://rentmaxai.vercel.app"
  : "";

/* ---------- Global CSS: full-bleed dark + density + print ---------- */
function Styles() {
  return (
    <style>{`
      @import url("https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Space+Grotesk:wght@400;500;600;700&display=swap");

      :root {
        --bg: #f4f3ef;
        --bg-2: #ecebea;
        --ink: #1d1f22;
        --muted: #5f666e;
        --card: #fbfbfa;
        --border: #ddd8cf;
        --input-bg: #ffffff;
        --accent: #2c6c61;
        --accent-2: #1f3e44;
        --shadow: rgba(20, 24, 32, 0.1);
      }
      .theme-dark {
        --bg: #0a0f15;
        --bg-2: #0c1118;
        --ink: #f8fafc;
        --muted: #c7d2e2;
        --card: #121a26;
        --border: #2a3a52;
        --input-bg: #0f1826;
        --accent: #7cc4ff;
        --accent-2: #3a6ea7;
        --shadow: rgba(3, 6, 10, 0.75);
      }

      *,*::before,*::after { box-sizing: border-box; }
      html, body, #root { height: 100%; }
      html { overflow-y: scroll; scrollbar-gutter: stable both-edges; background: var(--bg); }
      body {
        margin: 0;
        color: var(--ink);
        font: 15px/1.5 "Space Grotesk", ui-sans-serif, system-ui;
        background:
          radial-gradient(1100px 520px at 6% -10%, #ffffff 0%, rgba(255,255,255,0) 60%),
          radial-gradient(900px 520px at 100% 0%, #efece6 0%, rgba(240,235,225,0) 65%),
          linear-gradient(180deg, var(--bg), var(--bg-2));
      }
      .theme-dark body {
        background:
          radial-gradient(900px 520px at 12% -12%, rgba(52, 93, 140, 0.35) 0%, rgba(12,18,26,0) 60%),
          radial-gradient(820px 520px at 100% 0%, rgba(16, 26, 40, 0.9) 0%, rgba(12,18,26,0) 65%),
          linear-gradient(180deg, var(--bg), var(--bg-2));
      }
      .appShell {
        min-height: 100%;
      }

      .wrap { width: 100%; max-width: 1680px; margin: 0 auto; padding: 32px 24px 80px; }
      .title { font-family: "DM Serif Display", "Space Grotesk", serif; font-size: 38px; font-weight: 400; margin: 0 0 6px; }
      .sub { color: var(--muted); margin: 0 0 16px; }
      .grid { display: grid; gap: 24px; align-items: start; }
      @media (min-width: 980px) { .grid { grid-template-columns: minmax(520px, 620px) minmax(0,1fr); } }

      .card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 18px;
        box-shadow: 0 14px 30px -22px var(--shadow);
      }
      .row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 0; }
      .label { color: var(--muted); font-size: 13px; }
      .theme-dark .row { color: var(--ink); }
      .hr { border-top: 1px solid var(--border); margin: 12px 0; }
      .pos { color: #187f5a; font-weight: 700; }
      .neg { color: #b5473c; font-weight: 700; }
      .mono { font-variant-numeric: tabular-nums; }
      .theme-dark .mono { color: var(--ink); }

      .barSticky {
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--card);
        margin: -18px -18px 12px -18px;
        padding: 12px 18px 12px;
        border-bottom: 1px solid var(--border);
        border-top-left-radius: 18px;
        border-top-right-radius: 18px;
      }
      .bar { display:flex; gap:10px; align-items:center; flex-wrap: wrap; justify-content:flex-end; }
      .btn {
        background: #f1eee7;
        color: var(--ink);
        border: 1px solid #d8d1c6;
        border-radius: 10px;
        padding: 8px 12px;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
      }
      .theme-dark .btn {
        background: #172336;
        border-color: #2b3b52;
        color: var(--ink);
      }
      .btn:hover { transform: translateY(-1px); border-color: #cbbfaf; box-shadow: 0 8px 16px -12px var(--shadow); }
      .theme-dark .btn:hover { border-color: var(--accent); box-shadow: 0 10px 20px -14px var(--shadow); }
      .btn:disabled { opacity: .55; cursor: not-allowed; transform: none; box-shadow: none; }
      .inputSm, .selectSm {
        height: 36px;
        padding: 6px 10px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: #fff;
        color: var(--ink);
        outline: none;
      }
      .theme-dark .inputSm, .theme-dark .selectSm {
        background: var(--input-bg);
        color: var(--ink);
        border-color: var(--border);
      }
      .autoWrap { position: relative; flex: 1; min-width: 0; }
      .autoRow { display:flex; gap:10px; align-items:center; }
      .autoList {
        position: absolute;
        top: 40px;
        left: 0;
        right: 0;
        background: #fff;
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
      }
      .autoItem:hover { background: #f6f2ea; }
      .theme-dark .autoItem:hover { background: rgba(124,196,255,0.12); }
      .spinner { width: 14px; height: 14px; border: 2px solid #d6d1c8; border-top-color: var(--accent); border-radius: 50%; display: inline-block; animation: spin 0.8s linear infinite; }
      .errorInline { color: #b5473c; font-size: 12px; margin-top: 6px; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .chips { display:flex; gap:8px; flex-wrap:wrap; margin:8px 0 6px 0; }
      .chip {
        border: 1px solid var(--border);
        background: #fff;
        color: var(--ink);
        border-radius: 999px;
        padding: 6px 10px;
        cursor: pointer;
        font-size: 13px;
      }
      .chip:hover { border-color: #cdbfae; }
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
        border: 1px solid #e6dccd;
        border-left: 4px solid var(--accent);
        border-radius: 14px;
        padding: 14px 16px;
        background: #fffdfa;
        box-shadow: 0 16px 26px -22px var(--shadow);
      }
      .summaryHeader { display:flex; align-items:center; gap:10px; margin-bottom: 10px; flex-wrap: wrap; }
      .summaryTitle { font-size: 13px; color: var(--muted); margin: 0; letter-spacing: 0.12em; text-transform: uppercase; }
      .summaryBody { white-space: pre-wrap; font-size: 14px; color: var(--ink); line-height: 1.7; }
      .summaryDetailed { display: grid; gap: 12px; }
      .summaryLine { margin: 0; }
      .summaryBullet { position: relative; padding-left: 16px; }
      .summaryBullet::before { content: "\\2022"; position: absolute; left: 0; color: var(--accent); }
      .summaryLabel { font-weight: 600; color: var(--ink); }
      .summaryEmpty { color: var(--muted); }
      .summaryError { color: #b5473c; font-size: 12px; margin-top: 6px; }
      .theme-dark .summaryBox { background: var(--card); border-color: var(--border); }
      .theme-dark .summaryTitle { color: var(--muted); }
      .theme-dark .summaryBody { color: var(--ink); }
      .theme-dark .summaryEmpty { color: var(--muted); }
      .summaryCenterWrap { display: flex; justify-content: center; margin: 10px 0 20px; }
      .summaryBoxWide { max-width: 860px; width: 100%; }
      .autoHint { font-size: 12px; color: var(--muted); margin-top: 6px; }
      .footerNote { margin-top: 26px; text-align: center; font-size: 12px; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
      .rentmaxShell { position: relative; }
      .rentmaxContent { position: relative; z-index: 1; }
      .rentmaxShell.loading .rentmaxContent { filter: blur(2px); pointer-events: none; }
      .rentmaxOverlay {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        background: rgba(244, 243, 239, 0.6);
        z-index: 2;
        border-radius: 24px;
        backdrop-filter: blur(6px);
      }
      .theme-dark .rentmaxOverlay { background: rgba(10, 15, 22, 0.7); }
      .rentmaxOverlayCard {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 18px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--card);
        font-weight: 600;
        box-shadow: 0 16px 28px -22px var(--shadow);
      }
      .rentmaxTabs { display:flex; gap:10px; flex-wrap:wrap; margin: 18px 0 6px; }
      .rentmaxTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.7);
        color: var(--ink);
        padding: 8px 16px;
        border-radius: 999px;
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        cursor: pointer;
      }
      .theme-dark .rentmaxTab { background: rgba(18,26,40,0.9); }
      .rentmaxTabActive { background: var(--accent); border-color: var(--accent); color: #fff; }
      .rentmaxGrid { grid-template-columns: 1fr !important; }
      .panelHeader {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }
      .panelHeaderTight { margin-bottom: 8px; }
      .panelEyebrow {
        font-size: 11px;
        letter-spacing: 0.32em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .panelTitle {
        margin: 4px 0 0;
        font-family: "DM Serif Display", serif;
        font-size: 24px;
        font-weight: 400;
      }
      .panelSub {
        margin: 6px 0 0;
        color: var(--muted);
        font-size: 13px;
        max-width: 420px;
      }
      .panelMeta {
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--muted);
        text-align: right;
      }
      .panelSection {
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 14px;
        background:
          linear-gradient(135deg, rgba(44,108,97,0.12) 0%, rgba(44,108,97,0.04) 45%, rgba(255,255,255,0) 70%),
          linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0.2));
        margin-bottom: 16px;
      }
      .theme-dark .panelSection {
        background:
          linear-gradient(135deg, rgba(124,196,255,0.12) 0%, rgba(21,40,63,0.6) 55%, rgba(10,15,22,0.92) 100%);
      }
      .sectionTitle {
        font-size: 11px;
        letter-spacing: 0.28em;
        text-transform: uppercase;
        color: var(--muted);
        margin: 12px 0 10px;
      }
      .rentmaxCompact { padding: 14px; }
      .rentmaxCompact .row { padding: 6px 0; }
      .rentmaxCompact .sectionTitle { margin: 8px 0 8px; }
      .denseGrid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 6px 16px;
      }
      .denseGrid .row { padding: 4px 0; }
      .denseGrid .spanFull { grid-column: 1 / -1; }
      .metricGrid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
        margin: 8px 0 18px;
      }
      .metricCard {
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 12px 14px;
        background: rgba(255,255,255,0.75);
        box-shadow: 0 10px 20px -18px var(--shadow);
      }
      .theme-dark .metricCard {
        background: rgba(16,24,36,0.9);
        box-shadow: none;
      }
      .metricLabel {
        font-size: 11px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .metricValue {
        font-size: 20px;
        font-weight: 700;
        margin-top: 6px;
      }
      .metricSub {
        font-size: 12px;
        color: var(--muted);
        margin-top: 4px;
      }
      .cloudBox { border:1px solid var(--border); border-radius:14px; padding:14px; background: var(--card); }
      .cloudTitle { font-size: 13px; color: var(--muted); margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.12em; }
      .cloudRow { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
      .cloudInput { flex:1; min-width: 180px; }
      .cloudError { color: #b5473c; font-size: 12px; margin-top: 6px; }
      .theme-dark .cloudError { color: #ffd1d1; }
      .authNotice { color: #187f5a; font-size: 12px; margin-top: 6px; }
      .theme-dark .authNotice { color: #9ae6c4; }
      .topBar { display:flex; align-items:center; justify-content:space-between; gap:16px; padding: 8px 0 22px; }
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
        border-radius: 12px;
        display: grid;
        place-items: center;
        font-weight: 700;
        letter-spacing: 0.05em;
        background: var(--accent-2);
        color: #fff;
      }
      .theme-dark .brandMark { background: var(--accent-2); }
      .brandText { display:flex; flex-direction:column; }
      .brandName { font-family: "DM Serif Display", serif; font-size: 24px; margin: 0; }
      .brandTag { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); }
      .topLinks { display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:flex-end; }
      .navTabs {
        display:flex;
        gap:6px;
        padding: 6px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.65);
        box-shadow: 0 12px 24px -20px var(--shadow);
      }
      .theme-dark .navTabs { background: rgba(10,15,22,0.9); box-shadow: none; }
      .navBtn {
        border: 0;
        background: transparent;
        color: var(--ink);
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
        font-weight: 600;
      }
      .navBtn.active { background: var(--accent-2); color: #fff; }
      .theme-dark .navBtn { color: var(--ink); }
      .theme-dark .navBtn.active { background: var(--accent-2); color: #f3f7ff; }
      .navMenu { left: 0; right: auto; top: 42px; min-width: 180px; }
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
      }
      .navMenuItem:hover { background: #f1eee7; }
      .theme-dark .navMenuItem:hover { background: rgba(124,196,255,0.12); }
      .topActions { display:flex; align-items:center; gap:8px; }
      .ghostBtn {
        border: 1px solid var(--border);
        background: transparent;
        color: var(--ink);
        border-radius: 999px;
        padding: 8px 12px;
        cursor: pointer;
      }
      .theme-dark .ghostBtn { color: var(--ink); border-color: var(--border); }
      .authBtn {
        border: 1px solid #0f141b;
        background: #0f141b;
        color: #f8f7f2;
        border-radius: 999px;
        padding: 8px 14px;
        font-weight: 600;
        cursor: pointer;
      }
      .theme-dark .authBtn { background: var(--accent-2); color: #f7fbff; border-color: var(--accent-2); }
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
      }
      .theme-dark .avatarBtn { color: var(--ink); }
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
        background: rgba(124,196,255,0.15);
        border: 1px solid rgba(124,196,255,0.6);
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

      .homeHero {
        border: 1px solid var(--border);
        border-radius: 24px;
        padding: 28px;
        background:
          linear-gradient(135deg, rgba(44,108,97,0.18) 0%, rgba(44,108,97,0.06) 40%, rgba(255,255,255,0) 70%),
          linear-gradient(180deg, rgba(255,255,255,0.8), rgba(255,255,255,0.4));
        display: grid;
        gap: 24px;
      }
      .theme-dark .homeHero {
        background:
          linear-gradient(135deg, rgba(124,196,255,0.22) 0%, rgba(28,62,96,0.65) 55%, rgba(9,14,20,0.98) 100%);
      }
      .homeHeroContent { display: grid; gap: 12px; }
      .homeEyebrow { font-size: 12px; letter-spacing: 0.28em; text-transform: uppercase; color: var(--muted); }
      .homeTitle { font-size: clamp(2rem, 4vw, 3.2rem); margin: 0; }
      .homeSubtitle { font-size: 1.05rem; color: var(--muted); margin: 0; max-width: 520px; }
      .homeActions { display:flex; flex-wrap:wrap; gap:10px; margin-top: 6px; }
      .btnPrimary { background: var(--accent); border-color: var(--accent); color: #fff; }
      .btnDanger { background: #d1584b; border-color: #d1584b; color: #fff; }
      .btnGhost { background: transparent; border-color: var(--border); }
      .homeStats { display:grid; gap:12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
      .homeStat {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 14px;
      }
      .homeStatLabel { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.12em; }
      .homeStatValue { font-size: 20px; font-weight: 700; margin-top: 6px; }
      .homeTabs { display:flex; gap:10px; flex-wrap:wrap; margin-top: 18px; }
      .homeTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.7);
        color: var(--ink);
        padding: 8px 16px;
        border-radius: 999px;
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
      }
      .theme-dark .homeTab { background: rgba(18,26,40,0.9); border-color: var(--border); color: var(--ink); }
      .homeTab:hover { transform: translateY(-1px); border-color: #cbbfaf; box-shadow: 0 10px 18px -18px var(--shadow); }
      .theme-dark .homeTab:hover { border-color: var(--accent); }
      .homeTabActive { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 12px 20px -18px var(--shadow); }
      .theme-dark .homeTabActive { color: #03111a; }
      .accountInfoGrid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); margin-top: 4px; }
      .accountField { display:grid; gap:6px; }
      .accountValue { font-size: 18px; font-weight: 700; margin-top: 0; word-break: break-word; }
      .subTabs { display:flex; gap:8px; flex-wrap:wrap; }
      .subTab {
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.6);
        color: var(--ink);
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
      }
      .theme-dark .subTab { background: rgba(18,26,40,0.8); }
      .subTabActive { background: var(--accent-2); border-color: var(--accent-2); color: #fff; }
      .homeGrid { display:grid; gap:16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); margin-top: 22px; }
      .homeCard {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 18px;
        box-shadow: 0 14px 30px -22px var(--shadow);
      }
      .homeCardTitle { margin: 0 0 6px; font-size: 16px; }
      .homeCardText { margin: 0; color: var(--muted); font-size: 14px; }
      .heroMega {
        border: 1px solid var(--border);
        border-radius: 26px;
        padding: 36px;
        background:
          radial-gradient(420px 240px at 12% 0%, rgba(124,196,255,0.3) 0%, rgba(12,16,24,0) 70%),
          linear-gradient(135deg, rgba(44,108,97,0.18) 0%, rgba(255,255,255,0) 60%);
        display: grid;
        gap: 22px;
      }
      .theme-dark .heroMega {
        background:
          radial-gradient(520px 320px at 10% 0%, rgba(124,196,255,0.35) 0%, rgba(12,16,24,0) 70%),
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
      .scrollStack {
        margin-top: 28px;
        display: grid;
        gap: 18px;
      }
      .featureRail {
        display: grid;
        gap: 14px;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      }
      .featureTile {
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 16px;
        background: linear-gradient(135deg, rgba(44,108,97,0.14) 0%, rgba(255,255,255,0.7) 70%);
      }
      .useCaseGrid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
      .faqGrid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      }
      .ctaBand {
        margin-top: 24px;
        padding: 22px;
        border-radius: 20px;
        border: 1px solid var(--border);
        background: linear-gradient(135deg, rgba(31,62,68,0.08), rgba(255,255,255,0.9));
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .ctaBand h4 { margin: 0; font-size: 18px; }
      .ctaBand p { margin: 4px 0 0; color: var(--muted); }
      .contactGrid { display:grid; gap:18px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); margin-top: 22px; }
      .contactForm { display:grid; gap:12px; }
      .contactWide { grid-column: span 2; }
      @media (max-width: 960px) { .contactWide { grid-column: span 1; } }
      .contactField { display:grid; gap:6px; }
      .premiumBanner {
        border-radius: 18px;
        border: 1px solid rgba(124,196,255,0.45);
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background:
          radial-gradient(320px 160px at 0% 0%, rgba(124,196,255,0.35) 0%, rgba(12,16,24,0) 70%),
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
      .reportMeta { display: grid; gap: 6px; margin-top: 12px; font-size: 13px; }
      .reportRow { display:flex; justify-content:space-between; gap: 10px; }
      .reportActions { display:flex; flex-wrap:wrap; gap:8px; margin-top: 12px; }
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
          radial-gradient(420px 240px at 10% 0%, rgba(124,196,255,0.45) 0%, rgba(12,16,24,0) 70%),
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
        background: rgba(124,196,255,0.18);
        border: 1px solid rgba(124,196,255,0.45);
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
        border: 1px solid rgba(124,196,255,0.4);
        background: rgba(10,16,24,0.85);
      }
      .premiumStats { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); margin-top: 20px; }
      .premiumStatValue { font-size: 20px; font-weight: 700; color: #f7fbff; }
      .premiumStatLabel { font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(247,251,255,0.6); }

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
      .authModalHeader { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom: 16px; }
      .authModalTitle { margin: 0; font-size: 20px; }
      .authModalSubtitle { margin: 6px 0 0; color: var(--muted); font-size: 13px; }

      @media (min-width: 980px) {
        .homeHero { grid-template-columns: 1.2fr 1fr; align-items: center; }
      }

      @media (max-width: 920px) {
        .topBar { flex-direction: column; align-items:flex-start; }
        .topLinks { width: 100%; justify-content: space-between; }
      }
      .iframeWrap { border: 1px solid var(--border); border-radius: 16px; overflow:hidden; background:#fff; }
      .theme-dark .iframeWrap { background: var(--card); }
      .iframe { width:100%; height: calc(100vh - 220px); border:0; }

      /* density */
      .dense .card { padding: 14px; }
      .dense .row { padding: 6px 0; }
      .dense .btn, .dense .inputSm, .dense .selectSm { padding: 6px 10px; height: 34px; }

      /* table */
      .tableWrap { overflow:auto; border:1px solid var(--border); border-radius:12px; background: #fff; }
      .theme-dark .tableWrap { background: var(--card); border-color: var(--border); }
      table { border-collapse: collapse; width: 100%; min-width: 880px; }
      th, td { border-bottom: 1px solid var(--border); padding: 10px 12px; text-align: right; }
      .theme-dark th, .theme-dark td { border-bottom-color: var(--border); color: var(--ink); }
      th:first-child, td:first-child { text-align: left; }
      th.sort { cursor: pointer; user-select: none; }
      .muted { color: var(--muted); }

      /* mini-form */
      .mini { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
      .mini input { width: 220px; }

      /* print */
      @media print {
        html, body { background:#fff !important; color:#000 !important; }
        .wrap { padding: 0; }
        .card { box-shadow:none; border:1px solid #ddd; }
        .barSticky, .chips, .slider, .sub, .portfolio, .mini { display:none !important; }
        .grid { grid-template-columns: 1fr !important; gap: 0; }
      }
    `}</style>
  );
}
/* ------------------------------------------------------------- */

/* ---------- Utilities ---------- */
const fmtUSD = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    .format(Number.isFinite(n) ? n : 0);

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
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
};

const mortgagePI = (loanAmount, ratePct, termYears) => {
  const P = Math.max(0, loanAmount);
  const r = Math.max(0, ratePct) / 100 / 12;
  const n = Math.max(1, Math.round(termYears * 12));
  if (r === 0) return P / n;
  const pow = Math.pow(1 + r, n);
  return (P * r * pow) / (pow - 1);
};

/* ---------- Storage ---------- */
const LS_KEY = "rentmax_scenarios_v1";
const loadLS = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; } };
const saveLS = (arr) => { try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch {} };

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
  downPct: "",
  ratePct: "",
  termYears: "",
  pmiAnnualPct: "",
  closingCostPct: "",
  useLoan: "1",
  capexAnnual: "0",
};

const SAMPLE_SCENARIOS = [
  {
    id: "sample_sunset",
    name: "Sample: Sunset Duplex",
    values: {
      address: "412 Sunset Ave, Austin, TX 78704",
      beds: "3",
      baths: "2",
      sqft: "1450",
      targetRent: "3250",
      vacancyRatePct: "5",
      mgmtFeePct: "6",
      insurance: "120",
      hoa: "0",
      maintenance: "220",
      mortgagePI: "0",
      propertyTaxAnnual: "7200",
      purchasePrice: "515000",
      downPct: "20",
      ratePct: "6.4",
      termYears: "30",
      pmiAnnualPct: "0.5",
      closingCostPct: "2.5",
      useLoan: "1",
      capexAnnual: "2400",
    },
  },
  {
    id: "sample_coast",
    name: "Sample: Coastal SFR",
    values: {
      address: "89 Coastline Dr, San Diego, CA 92109",
      beds: "4",
      baths: "3",
      sqft: "1980",
      targetRent: "4650",
      vacancyRatePct: "4",
      mgmtFeePct: "7",
      insurance: "180",
      hoa: "65",
      maintenance: "260",
      mortgagePI: "0",
      propertyTaxAnnual: "9800",
      purchasePrice: "875000",
      downPct: "25",
      ratePct: "6.1",
      termYears: "30",
      pmiAnnualPct: "0.35",
      closingCostPct: "2.0",
      useLoan: "1",
      capexAnnual: "3200",
    },
  },
];

/* ---------- Calculations (reusable) ---------- */
function runCalc(values) {
  const v = { ...values };

  const rentMid = Math.max(0, toNum(v.targetRent));
  const rentLow = Math.max(0, rentMid * 0.975);
  const rentHigh = rentMid * 1.025;

  const vacPctRaw = toNum(v.vacancyRatePct);
  const mgmtPctRaw = toNum(v.mgmtFeePct);
  const vacPct = Math.max(0, Math.min(100, vacPctRaw));
  const mgmtPct = Math.max(0, Math.min(100, mgmtPctRaw));

  const vacancy = rentMid * (vacPct / 100);
  const mgmtFee = rentMid * (mgmtPct / 100);
  const effectiveRentMid = Math.max(0, rentMid - vacancy - mgmtFee);

  const taxMonthly = Math.max(0, toNum(v.propertyTaxAnnual)) / 12;
  const ins = Math.max(0, toNum(v.insurance));
  const hoa = Math.max(0, toNum(v.hoa));
  const maint = Math.max(0, toNum(v.maintenance));
  const mortOverride = Math.max(0, toNum(v.mortgagePI));

  const purchasePrice = Math.max(0, toNum(v.purchasePrice));
  const downPct = Math.max(0, toNum(v.downPct));
  const ratePct = Math.max(0, toNum(v.ratePct));
  const termYears = Math.max(1, toNum(v.termYears));
  const closingPct = Math.max(0, toNum(v.closingCostPct));
  const pmiPct = Math.max(0, toNum(v.pmiAnnualPct));
  const useLoan = String(v.useLoan || "1") === "1";

  const loanAmount = Math.max(0, purchasePrice * (1 - downPct / 100));
  const monthlyPI = useLoan && purchasePrice > 0 ? mortgagePI(loanAmount, ratePct, termYears) : mortOverride;
  const monthlyPMI = useLoan && downPct < 20 && pmiPct > 0 ? (loanAmount * (pmiPct / 100)) / 12 : 0;

  const otherFixed = ins + hoa + maint + monthlyPMI;
  const monthlyFixed = taxMonthly + otherFixed + monthlyPI;

  const monthlyCashFlow = effectiveRentMid - monthlyFixed;
  const annualProfit = monthlyCashFlow * 12;

  // NOI & Cap Rate (CapEx excluded from NOI)
  const capexAnnual = Math.max(0, toNum(v.capexAnnual));
  const noi = (effectiveRentMid * 12) - toNum(v.propertyTaxAnnual) - ((ins + hoa + maint) * 12);
  const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : null;

  // Debt metrics
  const annualDebt = monthlyPI * 12;
  const dscr = annualDebt > 0 ? noi / annualDebt : null;

  // CoC
  const cashInvested = purchasePrice > 0 ? (purchasePrice * (downPct / 100)) + (purchasePrice * (closingPct / 100)) : 0;
  const cashOnCash = cashInvested > 0 ? (annualProfit / cashInvested) * 100 : null;

  // Break-even (effective = R*(1-vac%-mgmt%))
  const denom = 1 - (vacPct / 100) - (mgmtPct / 100);
  const breakEvenRent = denom > 0 ? monthlyFixed / denom : null;
  const breakEvenOcc = rentMid > 0 ? Math.max(0, Math.min(1, (monthlyFixed / rentMid) + (mgmtPct / 100))) : null;

  return {
    rentLow, rentMid, rentHigh,
    vacancy, mgmtFee, effectiveRentMid,
    taxMonthly, otherFixed, monthlyFixed,
    monthlyPI, monthlyPMI,
    monthlyCashFlow, annualProfit,
    vacPct, mgmtPct,
    noi, capRate,
    dscr, cashOnCash,
    breakEvenRent, breakEvenOcc,
    purchasePrice, loanAmount, downPct, ratePct, termYears, closingPct, pmiPct, capexAnnual,
  };
}

function Home({ onLaunchRentmax, onLaunchWealthmax, onShowAuth, isSignedIn }) {
  return (
    <div>
      <section className="heroMega">
        <div className="homeEyebrow">RentMax platform</div>
        <h2 className="heroMegaTitle">Underwrite faster. Price smarter. Sell the deal.</h2>
        <p className="heroMegaSub">
          RentMax turns any address into market pricing, rent bands, and a full underwriting
          package in minutes. Built for landlords who need clarity, speed, and premium-ready reports.
        </p>
        <div className="homeActions">
          <button className="btn btnPrimary" type="button" onClick={onLaunchRentmax}>
            Launch RentMax
          </button>
          <button className="btn btnGhost" type="button" onClick={onLaunchWealthmax}>
            Explore WealthMax
          </button>
          {!isSignedIn && (
            <button className="ghostBtn" type="button" onClick={onShowAuth}>
              Log in / Sign up
            </button>
          )}
        </div>
        <div className="heroGrid">
          <div className="homeCard">
            <h3 className="homeCardTitle">Market pricing</h3>
            <p className="homeCardText">Instant comps + purchase pricing, no spreadsheets.</p>
          </div>
          <div className="homeCard">
            <h3 className="homeCardTitle">Rent Bands</h3>
            <p className="homeCardText">Low / Mid / High in one view with AI Autofill.</p>
          </div>
          <div className="homeCard">
            <h3 className="homeCardTitle">Investor-grade results</h3>
            <p className="homeCardText">Clean reports, clear metrics, lender-ready exports.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Everything you need to underwrite like a pro.</h3>
        <p className="bigTypeSub">
          Underwriting engine with NOI, DSCR, cap rate, and CoC. Report builder with investor-grade
          narrative summaries. Portfolio compare with charts and side-by-side metrics.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Underwriting engine</h4>
            <p className="homeCardText">NOI, DSCR, cap rate, CoC - with smart assumptions and clean math.</p>
          </div>
          <div>
            <h4>Report builder</h4>
            <p className="homeCardText">Executive summaries with clean spacing and highlights.</p>
          </div>
          <div>
            <h4>Exports</h4>
            <p className="homeCardText">PDF, CSV, JSON formats and export routing for lenders.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">WealthMax: scan markets in minutes.</h3>
        <p className="bigTypeSub">
          Check different asset classes and get AI-powered descriptions that explain the move,
          the trend, and why it matters for your portfolio.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Multi-asset watch</h4>
            <p className="homeCardText">Jump between crypto, stocks, and metals with one click.</p>
          </div>
          <div>
            <h4>AI market briefs</h4>
            <p className="homeCardText">Get short, clear summaries you can share with partners.</p>
          </div>
          <div>
            <h4>Decision context</h4>
            <p className="homeCardText">Use WealthMax reports to time acquisitions and exits.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Push premium when it matters.</h3>
        <p className="bigTypeSub">
          RentMax Pro unlocks unlimited AI reports, WealthMax e-reports, and portfolio insights for teams
          underwriting daily. Upgrade when you're ready.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Pro deliverables</h4>
            <p className="homeCardText">Executive summary, report library, priority workflows.</p>
          </div>
          <div>
            <h4>WealthMax access</h4>
            <p className="homeCardText">Macro market snapshots for context and timing.</p>
          </div>
          <div>
            <h4>Premium exports</h4>
            <p className="homeCardText">Extended export formats with deeper data visibility.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">From address to decision in minutes.</h3>
        <p className="bigTypeSub">
          Every report is structured, consistent, and easy to share - whether you're underwriting
          one property or a full portfolio.
        </p>
        <div className="featureColumns">
          <div>
            <h4>1. Capture the address</h4>
            <p className="homeCardText">Pull property details, pricing context, and comps instantly.</p>
          </div>
          <div>
            <h4>2. Pressure-test the rent</h4>
            <p className="homeCardText">Set low, mid, high rent bands and validate the assumptions.</p>
          </div>
          <div>
            <h4>3. Share the story</h4>
            <p className="homeCardText">Export lender-ready reports with clean narratives and metrics.</p>
          </div>
        </div>
      </section>

      <section className="homeGrid">
        <article className="homeCard">
          <h3 className="homeCardTitle">Portfolio compare</h3>
          <p className="homeCardText">
            Stack reports side-by-side and spot winners fast.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Scenario planning</h3>
          <p className="homeCardText">
            Save multiple rent cases and track the best outcome.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Investor narrative</h3>
          <p className="homeCardText">
            Highlight NOI, DSCR, cap rate, and CoC in plain English.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Team-ready exports</h3>
          <p className="homeCardText">
            Share CSV, PDF, or JSON without cleanup or reformatting.
          </p>
        </article>
      </section>

      <section className="scrollStack">
        <div>
          <h3 className="bigType">Go deeper on every deal.</h3>
          <p className="bigTypeSub">
            Build a premium underwriting narrative with faster comps, cleaner data, and
            a consistent deliverable you can reuse.
          </p>
        </div>
        <div className="featureRail">
          <div className="featureTile">
            <h4>AI rent positioning</h4>
            <p className="homeCardText">Instant low / mid / high rent bands and a market confidence band.</p>
          </div>
          <div className="featureTile">
            <h4>Scenario lanes</h4>
            <p className="homeCardText">Save variants and compare cash flow outcomes without retyping.</p>
          </div>
          <div className="featureTile">
            <h4>Export-ready story</h4>
            <p className="homeCardText">Narrative + metrics in a format lenders can read in seconds.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Built for every acquisition role.</h3>
        <p className="bigTypeSub">
          Run deals solo or share the output with partners, brokers, or investors.
        </p>
        <div className="useCaseGrid" style={{ marginTop: 18 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Owner-operators</h3>
            <p className="homeCardText">Quickly validate rent, NOI, and debt coverage before you tour.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Agents & brokers</h3>
            <p className="homeCardText">Package clean reports to move listings faster.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Syndicators</h3>
            <p className="homeCardText">Standardize underwriting across teams and deals.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Lenders</h3>
            <p className="homeCardText">Get consistent inputs and verified assumptions.</p>
          </article>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Turn data into confidence.</h3>
        <p className="bigTypeSub">
          Watch deal quality with guardrails, sanity checks, and portfolio health cues.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Assumption guardrails</h4>
            <p className="homeCardText">Spot outlier inputs and keep underwriting realistic.</p>
          </div>
          <div>
            <h4>Risk flags</h4>
            <p className="homeCardText">Watch vacancy drift, negative cash flow, or coverage drops.</p>
          </div>
          <div>
            <h4>Portfolio snapshots</h4>
            <p className="homeCardText">Compare cash flow, cap rate, and CoC at a glance.</p>
          </div>
        </div>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Frequently asked</h3>
        <p className="bigTypeSub">Answers for teams onboarding or upgrading to Pro.</p>
        <div className="faqGrid" style={{ marginTop: 18 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">How many reports can I run?</h3>
            <p className="homeCardText">Free accounts get 10 AI reports total. Pro is unlimited.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Do I need to export?</h3>
            <p className="homeCardText">Exports are optional, but helpful for lenders and partners.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Can I share reports?</h3>
            <p className="homeCardText">Yes. Reports are designed to be shared as-is.</p>
          </article>
          <article className="homeCard">
            <h3 className="homeCardTitle">Is WealthMax included?</h3>
            <p className="homeCardText">WealthMax e-reports are included with Pro.</p>
          </article>
        </div>
      </section>

      <section className="ctaBand">
        <div>
          <h4>Ready to underwrite the next deal?</h4>
          <p>Launch RentMax or explore WealthMax in seconds.</p>
        </div>
        <div className="homeActions">
          <button className="btn btnPrimary" type="button" onClick={onLaunchRentmax}>
            Launch RentMax
          </button>
          <button className="btn btnGhost" type="button" onClick={onLaunchWealthmax}>
            Explore WealthMax
          </button>
        </div>
      </section>
    </div>
  );
}

function InsightsPage() {
  return (
    <div>
      <section className="homeHero">
        <div className="homeHeroContent">
          <div className="homeEyebrow">Rent intelligence</div>
          <h2 className="homeTitle">Market signals you can act on.</h2>
          <p className="homeSubtitle">
            Track rent momentum, vacancy pressure, and pricing deltas by submarket.
            Use insights to underwrite faster and price with confidence.
          </p>
          <div className="pillRow">
            <span className="pillTag">Rent velocity</span>
            <span className="pillTag">Vacancy pressure</span>
            <span className="pillTag">Yield spread</span>
            <span className="pillTag">Risk flags</span>
          </div>
        </div>
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Signal score</div>
            <div className="homeStatValue">A+ pricing zones</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Rent delta</div>
            <div className="homeStatValue">Above market comps</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Risk watch</div>
            <div className="homeStatValue">Vacancy spikes</div>
          </div>
        </div>
      </section>

      <section className="homeGrid">
        <article className="homeCard">
          <h3 className="homeCardTitle">Rent momentum</h3>
          <p className="homeCardText">
            See month-over-month rent drift and identify submarkets with rising demand.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Comp gaps</h3>
          <p className="homeCardText">
            Compare your target rent against verified comps to spot pricing inefficiencies.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Risk overlays</h3>
          <p className="homeCardText">
            Flag elevated vacancies, seasonal slowdowns, and underwriting blind spots.
          </p>
        </article>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Turn insight into action.</h3>
        <p className="bigTypeSub">
          Build a daily view of rent health, price shifts, and leverage risk so you know exactly
          where to lean in or pull back.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Pricing signals</h4>
            <p className="homeCardText">Track rent deltas by neighborhood and asset class.</p>
          </div>
          <div>
            <h4>Demand pressure</h4>
            <p className="homeCardText">Watch vacancy and absorption shifts in real time.</p>
          </div>
          <div>
            <h4>Yield guardrails</h4>
            <p className="homeCardText">Spot cap rate compression before it hits the deal.</p>
          </div>
        </div>
      </section>

      <section className="homeGrid">
        <article className="homeCard">
          <h3 className="homeCardTitle">Weekly market brief</h3>
          <p className="homeCardText">
            Summarize the top moves across your watchlist in seconds.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Submarket alerts</h3>
          <p className="homeCardText">
            Get notified when rent or vacancy shifts past your threshold.
          </p>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Confidence bands</h3>
          <p className="homeCardText">
            Layer risk scores on comps before you finalize pricing.
          </p>
        </article>
      </section>
    </div>
  );
}

function ReportsPage({ reports, onLoadReport, onDeleteReport, onSeedSamples, isPro }) {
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

      {reports.length === 0 ? (
        <section className="card" style={{ marginTop: 24 }}>
          <div className="row" style={{ paddingTop: 0 }}>
            <span className="label">No reports yet</span>
            <span className="muted">Save a property to generate your first report.</span>
          </div>
          <div className="reportActions" style={{ marginTop: 12 }}>
            <button className="btn" type="button" onClick={onSeedSamples}>
              Load sample reports
            </button>
          </div>
        </section>
      ) : (
        <section className="homeGrid">
          {reports.map((report) => (
            <article key={report.id} className="homeCard">
              <h3 className="homeCardTitle">{report.name}</h3>
              <p className="homeCardText">{report.address || "No address saved yet."}</p>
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
                  <span className="label">DSCR</span>
                  <span className={`mono ${isPro ? "" : "lockedValue"}`}>
                    {isPro ? (report.dscr == null ? "-" : (Math.round(report.dscr * 100) / 100).toFixed(2)) : "Pro"}
                  </span>
                </div>
                <div className="reportRow">
                  <span className="label">CoC</span>
                  <span className={`mono ${isPro ? "" : "lockedValue"}`}>
                    {isPro ? (report.coc == null ? "-" : fmtPct(Math.round(report.coc * 100) / 100)) : "Pro"}
                  </span>
                </div>
              </div>
              <div className="reportActions">
                <button className="btn" type="button" onClick={() => onLoadReport(report.id)}>Load Report</button>
                <button className="ghostBtn" type="button" onClick={() => onDeleteReport(report.id)}>Delete</button>
              </div>
              {!isPro && (
                <div className="limitNote">Upgrade to Pro to unlock DSCR + CoC.</div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

function PremiumPage({ onStartPro, isSignedIn, isPro, onRequireAuth, onViewSamples }) {
  return (
    <div>
      <section className="premiumHero">
        <div className="premiumGlow">RentMax Pro</div>
        <h2>Upgrade to the underwriting stack built for real operators.</h2>
        <p>
          RentMax Pro unlocks unlimited AI reports, WealthMax e-reports, and deep portfolio intelligence
          designed for operators who move fast.
        </p>
        <div className="premiumCTA">
          <button
            className="btn btnPrimary"
            type="button"
            onClick={isSignedIn ? onStartPro : onRequireAuth}
            disabled={isPro}
          >
            {isPro ? "You're Pro" : (isSignedIn ? "Upgrade to Pro" : "Sign in to upgrade")}
          </button>
          <button className="ghostBtn" type="button" onClick={onViewSamples}>
            View sample reports
          </button>
        </div>
        <div className="premiumStats">
          <div className="premiumBadge">
            <div className="premiumStatLabel">Price</div>
            <div className="premiumStatValue">$0.99 / month</div>
          </div>
          <div className="premiumBadge">
            <div className="premiumStatLabel">Reports</div>
            <div className="premiumStatValue">Unlimited + AI</div>
          </div>
          <div className="premiumBadge">
            <div className="premiumStatLabel">Automation</div>
            <div className="premiumStatValue">Autofill + AI</div>
          </div>
          <div className="premiumBadge">
            <div className="premiumStatLabel">Portfolio</div>
            <div className="premiumStatValue">Compare everything</div>
          </div>
        </div>
      </section>

      <section className="homeGrid" style={{ marginTop: 26 }}>
        <article className="homeCard premiumCard">
          <h3 className="homeCardTitle">Everything included</h3>
          <ul className="featureList">
            <li><strong>Market pricing</strong> with AI Autofill + Rent Bands.</li>
            <li><strong>Underwriting engine</strong> with NOI, DSCR, cap rate, CoC.</li>
            <li><strong>Report builder</strong> with investor-grade narrative summaries.</li>
            <li><strong>Unlimited AI reports</strong> + WealthMax e-reports.</li>
            <li><strong>Portfolio compare</strong> with charts and side-by-side metrics.</li>
            <li><strong>Exports</strong> in PDF, CSV, and JSON formats.</li>
            <li><strong>WealthMax access</strong> for macro market snapshots.</li>
          </ul>
        </article>
        <article className="homeCard premiumCard">
          <h3 className="homeCardTitle">Pro deliverables</h3>
          <ul className="featureList">
            <li><strong>Executive summary</strong> with clean spacing and highlights.</li>
            <li><strong>Report library</strong> for saved properties and scenarios.</li>
            <li><strong>Priority workflows</strong> for teams underwriting daily.</li>
            <li><strong>Export routing</strong> built for lenders and partners.</li>
            <li><strong>Lender-ready packets</strong> with polished formatting and callouts.</li>
            <li><strong>Assumption log</strong> with tracked revisions and notes.</li>
          </ul>
        </article>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">How landlords use RentMax Pro every week</h3>
        <p className="bigTypeSub">
          Pro is built for owners who underwrite multiple properties, want clearer rent targets,
          and need repeatable deliverables to share with partners and lenders.
        </p>
        <div className="featureColumns">
          <div>
            <h4>Weekday underwriting sprint</h4>
            <p className="homeCardText">
              Pull 3-5 addresses, run AI Autofill, compare cash flow, and save the top candidates
              as reports you can review later.
            </p>
          </div>
          <div>
            <h4>Partner review pack</h4>
            <p className="homeCardText">
              Export the report PDF, include the AI summary, and add the rent bands to your partner
              memo before you make an offer.
            </p>
          </div>
          <div>
            <h4>Portfolio refresh</h4>
            <p className="homeCardText">
              Re-run reports quarterly to see how DSCR, cap rate, and cash flow move with rent changes.
            </p>
          </div>
        </div>
      </section>

      <section className="homeGrid" style={{ marginTop: 24 }}>
        <article className="homeCard">
          <h3 className="homeCardTitle">Example: duplex acquisition</h3>
          <p className="homeCardText">
            Set rent to the mid band, adjust vacancy to 5%, and watch NOI + DSCR update in seconds.
          </p>
          <div className="limitNote">Result: cash flow positive with DSCR &gt; 1.2.</div>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Example: cash buy</h3>
          <p className="homeCardText">
            Toggle off loan use, input taxes + insurance, and model your pure cash-on-cash return.
          </p>
          <div className="limitNote">Result: cleaner cap rate view with no debt noise.</div>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Example: value-add</h3>
          <p className="homeCardText">
            Add CapEx, shift rent bands upward, then compare monthly cash flow before/after renovations.
          </p>
          <div className="limitNote">Result: clear decision on rehab payback.</div>
        </article>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Deep feature walkthroughs</h3>
        <p className="bigTypeSub">Step-by-step guidance for the core RentMax workflows.</p>
        <div className="featureColumns">
          <div>
            <h4>1. Autofill and rent bands</h4>
            <p className="homeCardText">
              Start with an address, run Autofill, then use the slider to position rent
              between low / mid / high. Save the band that matches your comps.
            </p>
          </div>
          <div>
            <h4>2. Financing scenario</h4>
            <p className="homeCardText">
              Enter down %, rate %, and term. Toggle PMI, add closing costs, and compare
              cash flow for each loan structure.
            </p>
          </div>
          <div>
            <h4>3. Save + compare reports</h4>
            <p className="homeCardText">
              Save each scenario as a report. Use Compare to line up cash flow, NOI, and cap rate
              without spreadsheets.
            </p>
          </div>
          <div>
            <h4>4. Share the story</h4>
            <p className="homeCardText">
              Export a clean PDF or CSV for lenders, partners, or internal review.
              Keep the AI summary to explain the deal in plain English.
            </p>
          </div>
        </div>
      </section>

      <section className="homeGrid" style={{ marginTop: 24 }}>
        <article className="homeCard">
          <h3 className="homeCardTitle">RentMax Pro for landlords</h3>
          <ul className="featureList">
            <li><strong>Faster offers</strong> with clean rent bands.</li>
            <li><strong>Confidence</strong> with DSCR and cap rate visibility.</li>
            <li><strong>Repeatable underwriting</strong> across your portfolio.</li>
          </ul>
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">WealthMax edge</h3>
          <ul className="featureList">
            <li><strong>Macro signals</strong> to time acquisitions.</li>
            <li><strong>E-reports</strong> to share market context.</li>
            <li><strong>Quick snapshots</strong> of crypto, stocks, metals.</li>
          </ul>
        </article>
      </section>

      <section className="bigTypeSection">
        <h3 className="bigType">Ready to run your next deal?</h3>
        <p className="bigTypeSub">
          Pro is built for speed, clarity, and investor-grade reporting. Launch RentMax, save your
          first report, and share it in minutes.
        </p>
      </section>
    </div>
  );
}

function AccountPage({
  user,
  isPro,
  billingInfo,
  billingStatus,
  billingError,
  onRefreshBilling,
  onOpenPortal,
  portalStatus,
  portalError,
  passwordNew,
  passwordConfirm,
  onPasswordChange,
  onPasswordConfirmChange,
  onUpdatePassword,
  passwordStatus,
  passwordError,
  profileFirstName,
  profileLastName,
  onProfileFirstNameChange,
  onProfileLastNameChange,
  onSaveProfile,
  profileStatus,
  profileError,
  onSignOut,
  onDeleteAccount,
  deleteStatus,
  deleteError,
}) {
  const [accountTab, setAccountTab] = useState("subscription");
  const [manageOpen, setManageOpen] = useState(false);
  const [manageTab, setManageTab] = useState("update");
  const card = billingInfo?.paymentMethod;
  const subscription = billingInfo?.subscription;
  const billingDate = subscription?.current_period_end
    ? new Date(subscription.current_period_end * 1000).toLocaleDateString()
    : null;
  const priceInfo = subscription?.price || null;
  const formattedStatus = subscription?.status
    ? subscription.status
        .toString()
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "—";
  const formattedPrice = priceInfo?.unit_amount
    ? `${(priceInfo.unit_amount / 100).toLocaleString(undefined, {
      style: "currency",
      currency: (priceInfo.currency || "USD").toUpperCase(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}${priceInfo.interval ? `/${priceInfo.interval}` : ""}`
    : isPro
      ? "—"
      : "Free";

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
            <div className="homeStatValue">{isPro ? "Pro" : "Free"}</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Billing status</div>
            <div className="homeStatValue">{formattedStatus}</div>
          </div>
        </div>
      </section>

      <div className="homeTabs">
        <button
          className={`homeTab ${accountTab === "subscription" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setAccountTab("subscription")}
        >
          Subscription
        </button>
        <button
          className={`homeTab ${accountTab === "user" ? "homeTabActive" : ""}`}
          type="button"
          onClick={() => setAccountTab("user")}
        >
          User info
        </button>
      </div>

      {accountTab === "subscription" ? (
        <section className="homeGrid" style={{ marginTop: 16 }}>
          <article className="homeCard">
            <h3 className="homeCardTitle">Subscription</h3>
            {billingStatus === "loading" ? (
              <div className="limitNote">Loading billing details...</div>
            ) : billingError ? (
              <div className="limitNote">{billingError}</div>
            ) : (
              <>
                <div className="accountInfoGrid">
                  <div className="accountField">
                    <div className="label">Email</div>
                    <div className="accountValue">{user?.email || "—"}</div>
                  </div>
                  <div className="accountField">
                    <div className="label">Price</div>
                    <div className="accountValue">{formattedPrice}</div>
                  </div>
                  <div className="accountField">
                    <div className="label">Next bill date</div>
                    <div className="accountValue">{billingDate || "—"}</div>
                  </div>
                </div>
                <div className="reportActions" style={{ marginTop: 14 }}>
                  <button className="btn" type="button" onClick={() => setManageOpen((o) => !o)}>
                    {manageOpen ? "Hide manage options" : "Manage subscription"}
                  </button>
                  <button className="btn" type="button" onClick={onRefreshBilling}>Refresh</button>
                </div>
                {manageOpen && (
                  <div style={{ marginTop: 14 }}>
                    <div className="subTabs">
                      <button
                        className={`subTab ${manageTab === "update" ? "subTabActive" : ""}`}
                        type="button"
                        onClick={() => setManageTab("update")}
                      >
                        Update payment method
                      </button>
                      <button
                        className={`subTab ${manageTab === "cancel" ? "subTabActive" : ""}`}
                        type="button"
                        onClick={() => setManageTab("cancel")}
                      >
                        Cancel subscription
                      </button>
                    </div>
                    {manageTab === "update" ? (
                      <div style={{ marginTop: 12 }}>
                        <p className="homeCardText">Update the payment method on file.</p>
                        <div className="reportActions" style={{ marginTop: 10 }}>
                          <button className="btn btnPrimary" type="button" onClick={onOpenPortal} disabled={portalStatus === "loading"}>
                            {portalStatus === "loading" ? "Opening..." : "Update payment method"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ marginTop: 12 }}>
                        <p className="homeCardText">Cancel at the end of the current billing period.</p>
                        <div className="reportActions" style={{ marginTop: 10 }}>
                          <button className="btn btnDanger" type="button" onClick={onOpenPortal} disabled={portalStatus === "loading"}>
                            {portalStatus === "loading" ? "Opening..." : "Cancel subscription"}
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="limitNote" style={{ marginTop: 8 }}>
                      Manage actions open the Stripe billing portal.
                    </div>
                    {portalError && <div className="limitNote">{portalError}</div>}
                  </div>
                )}
              </>
            )}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Billing details</h3>
            <p className="homeCardText">Card on file</p>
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
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Account</h3>
            <p className="homeCardText">Signed in as {user?.email}</p>
            <button className="ghostBtn" type="button" onClick={onSignOut}>Sign out</button>
          </article>
        </section>
      ) : (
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
            <button className="btn btnPrimary" type="button" onClick={onSaveProfile} disabled={profileStatus === "loading"}>
              {profileStatus === "loading" ? "Saving..." : "Save name"}
            </button>
            {profileError && <div className="limitNote">{profileError}</div>}
            {profileStatus === "success" && <div className="limitNote">Name updated.</div>}
          </article>

          <article className="homeCard">
            <h3 className="homeCardTitle">Email</h3>
            <p className="homeCardText">{user?.email || "—"}</p>
            <div className="limitNote">Email changes require verification.</div>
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

          <article className="homeCard">
            <h3 className="homeCardTitle">Delete account</h3>
            <p className="homeCardText">
              Permanently delete your account and remove access to RentMax.
            </p>
            <div className="reportActions" style={{ marginTop: 10 }}>
              <button
                className="btn btnDanger"
                type="button"
                onClick={onDeleteAccount}
                disabled={deleteStatus === "loading"}
              >
                {deleteStatus === "loading" ? "Deleting..." : "Delete account"}
              </button>
            </div>
            {deleteError && <div className="limitNote">{deleteError}</div>}
            {deleteStatus === "success" && <div className="limitNote">Account deleted.</div>}
          </article>
        </section>
      )}
    </div>
  );
}

function ContactPage() {
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactError, setContactError] = useState("");

  const handleContactSubmit = async () => {
    if (!contactEmail.trim() || !contactSubject.trim() || !contactMessage.trim()) {
      setContactError("Please complete all fields.");
      setContactStatus("error");
      return;
    }

    setContactStatus("sending");
    setContactError("");
    try {
      const endpoint = `${API_BASE}/api/contact`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: contactEmail.trim(),
          message: `Subject: ${contactSubject.trim()}\n\n${contactMessage.trim()}`,
        }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || "Message failed. Try again.");
      }

      setContactStatus("sent");
      setContactEmail("");
      setContactSubject("");
      setContactMessage("");
    } catch (err) {
      setContactStatus("error");
      setContactError(err?.message || "Message failed. Try again.");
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
        <div className="homeStats">
          <div className="homeStat">
            <div className="homeStatLabel">Response time</div>
            <div className="homeStatValue">Rapid response</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Support</div>
            <div className="homeStatValue">Human support</div>
          </div>
          <div className="homeStat">
            <div className="homeStatLabel">Coverage</div>
            <div className="homeStatValue">Remote + on-site</div>
          </div>
        </div>
      </section>

      <section className="contactGrid">
        <article className="homeCard contactForm contactWide">
          <h3 className="homeCardTitle">Support</h3>
          <p className="homeCardText">Email support@rentmaxai.com or send a note below.</p>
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
            <label className="label">Subject</label>
            <input
              className="inputSm"
              type="text"
              placeholder="What's this about?"
              value={contactSubject}
              onChange={(e) => setContactSubject(e.target.value)}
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
          {contactStatus === "sent" && (
            <div className="limitNote">Message sent. We’ll get back to you soon.</div>
          )}
          {contactStatus === "error" && (
            <div className="limitNote">{contactError || "Message failed. Try again."}</div>
          )}
        </article>
        <article className="homeCard">
          <h3 className="homeCardTitle">Partnerships</h3>
          <p className="homeCardText">
            Want a partnership? Tell us what you have in mind.
          </p>
          <div className="limitNote">Email partnerships@rentmaxai.com.</div>
        </article>
      </section>
    </div>
  );
}

/* ---------- App ---------- */
export default function App() {
  const [view, setView] = useState("home");
  const [rentmaxTab, setRentmaxTab] = useState("input");
  const [wealthTab, setWealthTab] = useState("crypto");
  const [rentmaxMenuOpen, setRentmaxMenuOpen] = useState(false);
  const [wealthmaxMenuOpen, setWealthmaxMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || "";

  const [autofillStatus, setAutofillStatus] = useState("idle");
  const [autofillError, setAutofillError] = useState("");
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [aiSummaryError, setAiSummaryError] = useState("");

  // Keep values as strings (sticky focus lives in Inputs.jsx)
  const [form, setForm] = useState({ ...DEFAULTS });

  // Sticky focus (required by Inputs.jsx)
  const [activeField, setActiveField] = useState(null);
  const [selection, setSelection] = useState({ start: null, end: null });
  const setField = (key, value, selStart, selEnd) => {
    setForm((f) => ({ ...f, [key]: value }));
    setActiveField(key);
    const start = typeof selStart === "number" ? selStart : null;
    const end = typeof selEnd === "number" ? selEnd : start;
    setSelection({ start, end });
  };
  const setFieldExternal = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const clearStickyFocus = () => {
    setActiveField(null);
    setSelection({ start: null, end: null });
  };

  const validViews = ["home", "insights", "rentmax", "reports", "premium", "wealthmax", "contact", "account"];
  const normalizePath = (path) => {
    const trimmed = String(path || "").replace(/^\/+|\/+$/g, "");
    if (!trimmed) return "home";
    return validViews.includes(trimmed) ? trimmed : "home";
  };
  const setPage = (next) => {
    if (!validViews.includes(next)) return;
    setView(next);
    if (typeof window !== "undefined") {
      const nextPath = next === "home" ? "/home" : `/${next}`;
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }
  };
  const closeNavMenus = () => {
    setRentmaxMenuOpen(false);
    setWealthmaxMenuOpen(false);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = () => setTheme(media.matches ? "dark" : "light");
    updateTheme();
    if (media.addEventListener) {
      media.addEventListener("change", updateTheme);
      return () => media.removeEventListener("change", updateTheme);
    }
    media.addListener(updateTheme);
    return () => media.removeListener(updateTheme);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const applyPath = () => {
      const next = normalizePath(window.location.pathname);
      setView(next);
      if (window.location.pathname === "/") {
        window.history.replaceState({}, "", "/home");
      }
    };
    applyPath();
    window.addEventListener("popstate", applyPath);
    return () => window.removeEventListener("popstate", applyPath);
  }, []);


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
        )}.json?access_token=${mapboxToken}&autocomplete=true&types=address&limit=5&country=us,ca`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        const next = features
          .map((item) => ({
            id: item?.id,
            label: item?.place_name,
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
  useEffect(() => {
    const arr = loadLS();
    setScenarios(arr);
    if (arr.length && !selectedId) setSelectedId(arr[0].id);
  }, []);

  const seedSampleReports = () => {
    setScenarios((prev) => {
      if (prev.some((s) => String(s.id).startsWith("sample_"))) return prev;
      const now = new Date().toISOString();
      const samples = SAMPLE_SCENARIOS.map((s) => ({
        ...s,
        values: { ...DEFAULTS, ...s.values },
        createdAt: now,
        updatedAt: now,
      }));
      const next = [...prev, ...samples];
      saveLS(next);
      setSelectedId((id) => id || next[0]?.id || "");
      return next;
    });
  };

  const [authMode, setAuthMode] = useState("signup");
  const [authFirstName, setAuthFirstName] = useState("");
  const [authLastName, setAuthLastName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authStatus, setAuthStatus] = useState("idle");
  const [authResendStatus, setAuthResendStatus] = useState("idle");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [user, setUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState("idle");
  const [cloudError, setCloudError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const [showPremiumBanner, setShowPremiumBanner] = useState(false);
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
  const [profileStatus, setProfileStatus] = useState("idle");
  const [profileError, setProfileError] = useState("");
  const [deleteStatus, setDeleteStatus] = useState("idle");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => data.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      setShowAuthModal(false);
      setAuthError("");
      setAuthNotice("");
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setProfileFirstName("");
      setProfileLastName("");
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
    setProfileStatus("idle");
    setProfileError("");
  }, [user]);

  useEffect(() => {
    if (!showAuthModal) return;
    setAuthMode("signup");
    setAuthError("");
    setAuthNotice("");
  }, [showAuthModal]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pendingError = window.sessionStorage.getItem("rentmax_auth_error");
    if (!pendingError) return;
    window.sessionStorage.removeItem("rentmax_auth_error");
    setAuthError(pendingError);
    setShowAuthModal(true);
  }, []);

  const isPro = useMemo(() => {
    if (typeof window !== "undefined") {
      const localFlag = window.localStorage.getItem("rentmax_pro");
      if (localFlag === "1") return true;
    }
    const plan = user?.app_metadata?.plan || user?.user_metadata?.plan;
    return plan === "pro";
  }, [user, usageTick]);

  const clearLocalPro = () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("rentmax_pro");
    setUsageTick((t) => t + 1);
  };

  const markPro = async () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rentmax_pro", "1");
    }
    setUsageTick((t) => t + 1);
    setShowPremiumBanner(false);
    if (!supabase || !user) return;
    const { error } = await supabase.auth.updateUser({
      data: { plan: "pro" },
    });
    if (error) {
      console.error("Pro update error:", error);
    }
  };

  const usageKey = () => "rentmax_usage";
  const readUsage = () => {
    if (typeof window === "undefined") return { reports: 0 };
    try {
      const raw = window.localStorage.getItem(usageKey());
      let parsed = raw ? JSON.parse(raw) : null;
      if (!parsed) {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const legacyRaw = window.localStorage.getItem(`rentmax_usage_${now.getFullYear()}-${month}`);
        parsed = legacyRaw ? JSON.parse(legacyRaw) : {};
      }
      return {
        reports: Number(parsed.reports ?? parsed.exports) || 0,
      };
    } catch {
      return { reports: 0 };
    }
  };
  const writeUsage = (next) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(usageKey(), JSON.stringify(next));
    setUsageTick((t) => t + 1);
  };
  const usage = useMemo(() => readUsage(), [usageTick]);

  const canUseUsage = (field, limit, onBlocked) => {
    if (isPro) return true;
    const current = readUsage();
    if (current[field] >= limit) {
      if (onBlocked) onBlocked();
      setShowPremiumBanner(true);
      return false;
    }
    return true;
  };
  const incrementUsage = (field) => {
    if (isPro) return;
    const current = readUsage();
    const next = { ...current, [field]: current[field] + 1 };
    writeUsage(next);
  };
  const consumeUsage = (field, limit, onBlocked) => {
    const ok = canUseUsage(field, limit, onBlocked);
    if (!ok) return false;
    incrementUsage(field);
    return true;
  };

  const FREE_REPORT_LIMIT = 10;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = window.sessionStorage.getItem("rentmax_dismissed_login_prompt");
    if (dismissed || user) return;
    const timer = window.setTimeout(() => {
      const dismissedNow = window.sessionStorage.getItem("rentmax_dismissed_login_prompt");
      if (!dismissedNow && !user) setShowAuthModal(true);
    }, 60000);
    return () => window.clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const dismissed = window.sessionStorage.getItem("rentmax_dismissed_premium_banner");
    if (dismissed || isPro) return;
    const timer = window.setTimeout(() => {
      if (!isPro && Math.random() < 0.55) setShowPremiumBanner(true);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [isPro]);

  useEffect(() => {
    if (isPro) setShowPremiumBanner(false);
  }, [isPro]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("account") !== "1") return;
    setPage("account");
    params.delete("account");
    const next = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("paid") !== "1") return;
    if (!user) return;
    markPro().then(() => {
      setProStatusNote("Premium activated. Welcome to Pro.");
      params.delete("paid");
      const next = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${next ? `?${next}` : ""}`);
    });
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.pathname !== "/auth/callback") return;
    if (!supabase) return;
    const finalizeAuth = async () => {
      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");
        const tokenHash = url.searchParams.get("token_hash");
        const type = url.searchParams.get("type");
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
          if (error) throw error;
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.getSession();
          if (error) throw error;
        }
      } catch (error) {
        console.error("Auth callback error:", error);
        if (typeof window !== "undefined") {
          const message = error?.message || "Email verification failed. Please resend the confirmation email.";
          window.sessionStorage.setItem("rentmax_auth_error", message);
        }
      } finally {
        window.location.replace("/");
      }
    };
    finalizeAuth();
  }, []);

  useEffect(() => {
    if (view !== "account") return;
    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to access your account.");
      return;
    }
    loadBillingInfo();
  }, [view, user]);

  useEffect(() => {
    if (isPro && view === "premium") {
      setPage("account");
    }
  }, [isPro, view]);

  const signInWithEmail = async () => {
    if (!supabase) {
      setAuthError("Supabase is not configured.");
      return;
    }
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password.");
      return;
    }
    setAuthStatus("loading");
    setAuthError("");
    setAuthNotice("");
    const { error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: authPassword,
    });
    setAuthStatus("idle");
    if (error) setAuthError(error.message);
    else setShowAuthModal(false);
  };

  const signUpWithEmail = async () => {
    if (!supabase) {
      setAuthError("Supabase is not configured.");
      return;
    }
    if (!authFirstName.trim() || !authLastName.trim()) {
      setAuthError("Enter your first and last name.");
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
    setAuthNotice("");
    const first = authFirstName.trim();
    const last = authLastName.trim();
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const { data, error } = await supabase.auth.signUp({
      email: authEmail,
      password: authPassword,
      options: {
        data: {
          first_name: first,
          last_name: last,
          full_name: `${first} ${last}`.trim(),
        },
        ...(origin ? { emailRedirectTo: `${origin}/auth/callback` } : {}),
      },
    });
    setAuthStatus("idle");
    if (error) setAuthError(error.message);
    else if (data?.session) setShowAuthModal(false);
    else setAuthNotice("Check your email to confirm your account, then sign in.");
  };

  const resendConfirmation = async () => {
    if (!supabase) {
      setAuthError("Supabase is not configured.");
      return;
    }
    if (!authEmail.trim()) {
      setAuthError("Enter your email first.");
      return;
    }
    setAuthResendStatus("loading");
    setAuthError("");
    setAuthNotice("");
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: authEmail,
    });
    setAuthResendStatus("idle");
    if (error) setAuthError(error.message);
    else setAuthNotice("Confirmation email resent. Check your inbox.");
  };


  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    clearLocalPro();
  };

  const loadBillingInfo = async () => {
    if (!user) return;
    setBillingStatus("loading");
    setBillingError("");
    try {
      const res = await fetch(`${API_BASE}/api/billing-info`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, userId: user.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Unable to load billing info.");
      }
      setBillingInfo(data);
      const status = data?.subscription?.status || null;
      if (status && !["active", "trialing", "past_due"].includes(status)) {
        clearLocalPro();
        if (supabase && user) {
          await supabase.auth.updateUser({ data: { plan: "free" } });
        }
      }
      setBillingStatus("idle");
    } catch (err) {
      setBillingStatus("error");
      setBillingError(err?.message || "Unable to load billing info.");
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
      const res = await fetch(`${API_BASE}/api/create-portal-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, userId: user.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Unable to open billing portal.");
      }
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Unable to open billing portal.");
      }
      setPortalStatus("idle");
    } catch (err) {
      setPortalStatus("error");
      setPortalError(err?.message || "Unable to open billing portal.");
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
    setProfileStatus("success");
  };

  const deleteAccount = async () => {
    if (!supabase || !user) {
      setDeleteError("Sign in to delete your account.");
      return;
    }
    if (typeof window !== "undefined") {
      const ok = window.confirm("Delete your account permanently? This cannot be undone.");
      if (!ok) return;
    }
    setDeleteStatus("loading");
    setDeleteError("");
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) throw new Error("No active session.");
      const res = await fetch(`${API_BASE}/api/delete-account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId: user.id }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || "Unable to delete account.");
      }
      await supabase.auth.signOut();
      clearLocalPro();
      setUser(null);
      setDeleteStatus("success");
      setShowAuthModal(false);
      setPage("home");
    } catch (err) {
      setDeleteStatus("error");
      setDeleteError(err?.message || "Unable to delete account.");
    }
  };

  const syncToCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to sync.");
      return;
    }
    setCloudStatus("loading");
    setCloudError("");
    const payload = scenarios.map((s) => ({
      user_id: user.id,
      scenario_id: s.id,
      name: s.name,
      values: s.values,
      created_at: s.createdAt,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase
      .from("rentmax_scenarios")
      .upsert(payload, { onConflict: "user_id,scenario_id" });
    setCloudStatus("idle");
    if (error) setCloudError(error.message);
  };

  const loadFromCloud = async () => {
    if (!supabase || !user) {
      setCloudError("Sign in to load.");
      return;
    }
    setCloudStatus("loading");
    setCloudError("");
    const { data, error } = await supabase
      .from("rentmax_scenarios")
      .select("scenario_id,name,values,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setCloudStatus("idle");
    if (error) {
      setCloudError(error.message);
      return;
    }
    const next = (data || []).map((row) => ({
      id: row.scenario_id,
      name: row.name,
      values: row.values || {},
      createdAt: row.created_at,
    }));
    setScenarios(next);
    saveLS(next);
    setSelectedId(next[0]?.id || "");
  };

  const runAutofill = async (addr) => {
    const address = (addr || form.address || "").trim();
    if (!address) {
      setAutofillError("Enter an address first.");
      return;
    }
    setAutofillStatus("loading");
    setAutofillError("");
    setAiSummaryError("");
    try {
      const qs = new URLSearchParams({ address }).toString();
      const res = await fetch(`${API_BASE}/api/estimates?${qs}`);
      const json = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(json.error || "Fetch failed");

      if (json?.beds) setFieldExternal("beds", String(json.beds));
      if (json?.baths) setFieldExternal("baths", String(json.baths));
      if (json?.sqft) setFieldExternal("sqft", String(json.sqft));

      const rentEstimate =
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
      if (json?.aiAnalysis) {
        setAiSummary(String(json.aiAnalysis));
      } else {
        setAiSummary("");
        setAiSummaryError("AI summary unavailable. Check OPENAI_API_KEY.");
      }
      setAutofillStatus("success");
    } catch (err) {
      console.error("Autofill error:", err);
      setAutofillStatus("error");
      setAutofillError(err.message || "Autofill failed.");
      setAiSummary("");
    }
  };

  const saveScenario = () => {
    const ok = consumeUsage("reports", FREE_REPORT_LIMIT, () =>
      alert("Free plan includes 10 AI reports total. Upgrade to Pro for unlimited reports.")
    );
    if (!ok) return;
    const nextIndex = scenarios.length + 1;
    const fallbackName = `Property ${nextIndex}`;
    const name = (scenarioName || fallbackName).trim() || fallbackName;
    const id = `${Date.now()}`;
    const item = { id, name, values: form, createdAt: new Date().toISOString() };
    const next = [item, ...scenarios];
    setScenarios(next); saveLS(next); setSelectedId(id);
    if (!scenarioName || scenarioName.startsWith("Property ")) {
      setScenarioName(`Property ${nextIndex + 1}`);
    }
  };
  const loadScenario = (id) => {
    const item = scenarios.find((s) => s.id === id);
    if (!item) return;
    setForm(item.values); setSelectedId(id);
    if (activeField) setActiveField(activeField);
  };
  const deleteScenario = () => {
    if (!selectedId) return;
    const next = scenarios.filter((s) => s.id !== selectedId);
    setScenarios(next); saveLS(next); setSelectedId(next[0]?.id || "");
  };
  const deleteReportById = (id) => {
    const next = scenarios.filter((s) => s.id !== id);
    setScenarios(next); saveLS(next); setSelectedId(next[0]?.id || "");
  };
  const renameScenario = () => {
    if (!selectedId) return;
    const name = (scenarioName || "Report").trim();
    const next = scenarios.map((s) => s.id === selectedId ? { ...s, name } : s);
    setScenarios(next); saveLS(next);
  };
  const duplicateScenario = (id) => {
    const s = scenarios.find((x) => x.id === id);
    if (!s) return;
    const copy = { ...s, id: `${Date.now()}`, name: `${s.name} (copy)`, createdAt: new Date().toISOString() };
    const next = [copy, ...scenarios];
    setScenarios(next); saveLS(next);
  };

  // Quick add removed

  // JSON import/export for reports
  const exportJSON = () => {
    if (!isPro) {
      setShowPremiumBanner(true);
      alert("JSON exports are Pro only.");
      return;
    }
    const blob = new Blob([JSON.stringify(scenarios, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.json";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
  };
  const importJSON = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) return;
        setScenarios(arr); saveLS(arr); setSelectedId(arr[0]?.id || "");
      } catch {}
    };
    reader.readAsText(file);
  };
  const fileJsonRef = useRef(null);

  /* ----- Bulk CSV Import (map -> preview -> import) ----- */
  const [csvMap, setCsvMap] = useState(null);
  const fileCsvRef = useRef(null);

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
    const want = ["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears"];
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
        (k.includes("term") ? "termYears" : null);
      if (hit) m[hit] = h;
    });
    if (!m.targetRent) m.targetRent = headers.find(h => /rent/i.test(h)) || headers[0];
    return m;
  };

  const onImportCSV = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { header, rows } = parseCSV(String(reader.result || ""));
      setCsvMap({ headers: header, rows, map: guessMap(header) });
    };
    reader.readAsText(file);
  };

  const commitCsvImport = () => {
    if (!csvMap) return;
    const { rows, map } = csvMap;
    const next = [...scenarios];
    rows.forEach((r) => {
      const vals = { ...DEFAULTS };
      Object.entries(map).forEach(([key, header]) => {
        if (!header) return;
        vals[key] = String(r[header] ?? "");
      });
      const name = (vals.address || `Imported ${Date.now() % 10000}`).trim();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
      next.unshift({ id, name, values: vals, createdAt: new Date().toISOString() });
    });
    setScenarios(next); saveLS(next); setCsvMap(null);
  };

  /* ----- CSV/Print ----- */
  const csvEscape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const downloadCSV = () => {
    const h = [
      "Address","Beds","Baths","SqFt","TargetRent","VacancyRatePct","MgmtFeePct",
      "Insurance","HOA","Maintenance","MortgagePI","PropertyTaxAnnual",
      "PurchasePrice","DownPct","RatePct","TermYears","PMIAnnualPct","ClosingCostPct",
      "SuggestedRentLow","SuggestedRentMid","SuggestedRentHigh",
      "VacancyMonthly","MgmtFeeMonthly","EffectiveRentMid",
      "PropertyTaxMonthly","OtherFixedCosts","MonthlyPI","MonthlyPMI",
      "MonthlyCashFlow","AnnualProfit","NOI","CapRatePct","DSCR","CashOnCashPct",
      "BreakEvenRent","BreakEvenOccPct"
    ];
    const c = runCalc(form);
    const vals = [
      form.address, form.beds, form.baths, form.sqft, form.targetRent, form.vacancyRatePct, form.mgmtFeePct,
      form.insurance, form.hoa, form.maintenance, form.mortgagePI, form.propertyTaxAnnual,
      form.purchasePrice, form.downPct, form.ratePct, form.termYears, form.pmiAnnualPct, form.closingCostPct,
      Math.round(c.rentLow), Math.round(c.rentMid), Math.round(c.rentHigh),
      Math.round(c.vacancy), Math.round(c.mgmtFee), Math.round(c.effectiveRentMid),
      Math.round(c.taxMonthly), Math.round(c.otherFixed), Math.round(c.monthlyPI), Math.round(c.monthlyPMI),
      Math.round(c.monthlyCashFlow), Math.round(c.annualProfit), Math.round(c.noi),
      c.capRate==null?"":(Math.round(c.capRate*100)/100), c.dscr==null?"":(Math.round(c.dscr*100)/100)/100*100,
      c.cashOnCash==null?"":(Math.round(c.cashOnCash*100)/100),
      c.breakEvenRent==null?"":Math.round(c.breakEvenRent),
      c.breakEvenOcc==null?"":(Math.round(c.breakEvenOcc*10000)/100)
    ];
    const content = h.join(",") + "\n" + vals.map(csvEscape).join(",") + "\n";
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_export.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
  };
  const printPDF = () => {
    window.print();
  };

  /* ----- Stripe Checkout (Go Pro) ----- */
  const STRIPE_CHECKOUT_URL = "https://buy.stripe.com/5kQaEX2TndMU6vH2XQffy00";
  async function startCheckout() {
    if (!user) {
      setShowAuthModal(true);
      setAuthError("Sign in to upgrade to Pro.");
      return;
    }
    if (isPro) {
      alert("You're already Pro.");
      return;
    }
    window.location.href = STRIPE_CHECKOUT_URL;
  }

  /* ----- Keyboard power (save, quick switch, esc clear, nudges) ----- */
  const selectRef = useRef(null);
  useEffect(() => {
    const steps = {
      targetRent: 25, insurance: 25, hoa: 25, maintenance: 25,
      mortgagePI: 50, propertyTaxAnnual: 100, sqft: 50, beds: 1, baths: 1,
      purchasePrice: 1000, capexAnnual: 100, downPct: 1, ratePct: 0.125, termYears: 1,
      vacancyRatePct: 1, mgmtFeePct: 1, pmiAnnualPct: 0.1, closingCostPct: 0.25
    };
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault(); saveScenario(); return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); try { selectRef.current?.focus(); } catch {} return;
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
  const calc = useMemo(() => runCalc(form), [form]);

  /* ----- Portfolio (table) ----- */
  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [compareIds, setCompareIds] = useState([]);

  const portfolio = useMemo(() => {
    const rows = scenarios.map((s) => {
      const k = runCalc(s.values);
      return {
        id: s.id,
        name: s.name,
        createdAt: s.createdAt,
        address: s.values.address,
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
      };
    }).filter(r => {
      const q = filter.trim().toLowerCase();
      if (!q) return true;
      return [r.name, r.address].some(x => String(x||"").toLowerCase().includes(q));
    });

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
  }, [scenarios, filter, sortKey, sortDir]);

  const reportList = useMemo(() => {
    return scenarios.map((s) => {
      const k = runCalc(s.values);
      return {
        id: s.id,
        name: s.name,
        address: s.values.address,
        rent: toNum(s.values.targetRent),
        cf: k.monthlyCashFlow,
        noi: k.noi,
        cap: k.capRate,
        dscr: k.dscr,
        coc: k.cashOnCash,
      };
    });
  }, [scenarios]);

  const chartData = useMemo(() => {
    return portfolio.slice(0, 10).map((row) => ({
      name: row.name.length > 14 ? `${row.name.slice(0, 14)}...` : row.name,
      cashFlow: Math.round(row.cf || 0),
      capRate: row.cap == null ? null : Math.round(row.cap * 100) / 100,
    }));
  }, [portfolio]);

  const toggleCompare = (id) => {
    setCompareIds((ids) => {
      if (ids.includes(id)) return ids.filter(x => x !== id);
      if (ids.length >= 2) return [ids[1], id];
      return [...ids, id];
    });
  };
  const clearCompare = () => setCompareIds([]);

  const portfolioCSV = () => {
    const headers = ["Report","Address","Rent","MonthlyCF","NOI","CapRate%","DSCR","CoC%","CreatedAt"];
    const rows = portfolio.map(r => [
      r.name, r.address, Math.round(r.rent), Math.round(r.cf), Math.round(r.noi),
      r.cap==null?"":(Math.round(r.cap*100)/100), r.dscr==null?"":(Math.round(r.dscr*100)/100),
      r.coc==null?"":(Math.round(r.coc*100)/100), r.createdAt
    ]);
    const content = [headers.join(",")].concat(rows.map(row => row.map(csvEscape).join(","))).join("\n") + "\n";
    const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rentmax_reports.csv";
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
  };

  /* ----- Slider ----- */
  const [sliderBase, setSliderBase] = useState(() => toNum(form.targetRent));
  const minRent = Math.max(0, Math.round(sliderBase * 0.9));
  const maxRent = Math.max(minRent, Math.round(sliderBase * 1.1));
  const onSlider = (e) => setFieldExternal("targetRent", String(e.target.value));
  useEffect(() => {
    const current = toNum(form.targetRent);
    if (!Number.isFinite(current)) return;
    if (current < minRent || current > maxRent) {
      setSliderBase(current);
    }
  }, [form.targetRent, minRent, maxRent]);

  /* ----- Right-card finance inputs (masked on blur) ----- */
  const maskOnBlur = (key) => (e) => setFieldExternal(key, maskThousands(e.target.value));
  const unmaskOnFocus = (key) => (e) => setFieldExternal(key, String(e.target.value).replace(/,/g,""));

  const summaryLines = useMemo(() => {
    if (!aiSummary) return [];
    return String(aiSummary)
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.replace(/\*\*/g, ""));
  }, [aiSummary]);

  const renderSummaryLine = (line, idx) => {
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

  /* ----- Hints (validation) ----- */
  const hints = [];
  if (toNum(form.vacancyRatePct) > 100 || toNum(form.vacancyRatePct) < 0) hints.push("Vacancy % should be 0-100 (clamped in calc).");
  if (toNum(form.mgmtFeePct) > 100 || toNum(form.mgmtFeePct) < 0) hints.push("Management % should be 0-100 (clamped in calc).");
  if (toNum(form.targetRent) < 0) hints.push("Target Rent can't be negative (treated as 0).");
  if (toNum(form.propertyTaxAnnual) < 0) hints.push("Property Tax can't be negative (treated as 0).");
  if (toNum(form.purchasePrice) && calc.noi < 0) hints.push("NOI is negative - cap rate not meaningful.");

  const wide = typeof window !== "undefined" && window.innerWidth >= 920;
  const isDark = theme === "dark";
  const chartText = isDark ? "#f8fafc" : "#1d1f22";
  const chartGrid = isDark ? "#2a3a52" : "#ddd8cf";
  const chartBarA = isDark ? "#7cc4ff" : "#2c6c61";
  const chartBarB = isDark ? "#9ad8ff" : "#1f3e44";
  const reportsLeft = Math.max(0, FREE_REPORT_LIMIT - usage.reports);

  if (typeof window !== "undefined" && window.location.pathname === "/auth/callback") {
    return (
      <div className={`appShell ${theme === "dark" ? "theme-dark" : ""}`}>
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

  const rentmaxViews = ["rentmax", "reports", "insights"];
  const isRentmaxView = rentmaxViews.includes(view);
  const isWealthmaxView = view === "wealthmax";

  return (
    <>
      <Styles />
      <Analytics />
      <div className={`appShell ${theme === "dark" ? "theme-dark" : ""}`}>
      <div className="wrap">
        <header className="topBar">
          <button className="brand" type="button" onClick={() => setPage("home")} aria-label="Go to home">
            <div className="brandMark">RM</div>
            <div className="brandText">
              <div className="brandName">RentMax</div>
              <div className="brandTag">Precision rent intelligence</div>
            </div>
          </button>
          <div className="topLinks">
            <nav className="navTabs">
              <button
                className={`navBtn ${view === "home" ? "active" : ""}`}
                type="button"
                onClick={() => {
                  closeNavMenus();
                  setPage("home");
                }}
              >
                Home
              </button>
              <div className="menuWrap">
                <button
                  className={`navBtn ${isRentmaxView ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    setRentmaxMenuOpen((open) => {
                      const next = !open;
                      if (next) setWealthmaxMenuOpen(false);
                      return next;
                    });
                  }}
                >
                  RentMax
                </button>
                {rentmaxMenuOpen && (
                  <div className="menuList navMenu">
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setPage("rentmax");
                        setRentmaxMenuOpen(false);
                      }}
                    >
                      RentMax AI
                    </button>
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setPage("reports");
                        setRentmaxMenuOpen(false);
                      }}
                    >
                      Reports
                    </button>
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setPage("insights");
                        setRentmaxMenuOpen(false);
                      }}
                    >
                      Insights
                    </button>
                  </div>
                )}
              </div>
              <div className="menuWrap">
                <button
                  className={`navBtn ${isWealthmaxView ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    setWealthmaxMenuOpen((open) => {
                      const next = !open;
                      if (next) setRentmaxMenuOpen(false);
                      return next;
                    });
                  }}
                >
                  WealthMax
                </button>
                {wealthmaxMenuOpen && (
                  <div className="menuList navMenu">
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setWealthTab("crypto");
                        setPage("wealthmax");
                        setWealthmaxMenuOpen(false);
                      }}
                    >
                      Crypto
                    </button>
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setWealthTab("stocks");
                        setPage("wealthmax");
                        setWealthmaxMenuOpen(false);
                      }}
                    >
                      Stocks
                    </button>
                    <button
                      className="navMenuItem"
                      type="button"
                      onClick={() => {
                        setWealthTab("metals");
                        setPage("wealthmax");
                        setWealthmaxMenuOpen(false);
                      }}
                    >
                      Metals
                    </button>
                  </div>
                )}
              </div>
              {!isPro && (
                <button
                  className={`navBtn ${view === "premium" ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    closeNavMenus();
                    setPage("premium");
                  }}
                >
                  RentMax Pro
                </button>
              )}
              <button
                className={`navBtn ${view === "contact" ? "active" : ""}`}
                type="button"
                onClick={() => {
                  closeNavMenus();
                  setPage("contact");
                }}
              >
                Contact
              </button>
            </nav>
            <div className="topActions">
              {!user && (
                <button
                  className="btn btnGhost"
                  type="button"
                  onClick={() => {
                    closeNavMenus();
                    setShowAuthModal(true);
                  }}
                >
                  Sign in / Sign up
                </button>
              )}
              {user && (
                <button
                  className="btn btnGhost"
                  type="button"
                  onClick={() => {
                    closeNavMenus();
                    signOut();
                  }}
                >
                  Sign out
                </button>
              )}
              <button
                className="avatarBtn"
                type="button"
                onClick={() => {
                  closeNavMenus();
                  if (user) setPage("account");
                  else setShowAuthModal(true);
                }}
                aria-label={user ? "Account" : "Sign in"}
              >
                <svg className="avatarIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c1.8-3.5 5-5 8-5s6.2 1.5 8 5" strokeLinecap="round" />
                </svg>
              </button>
              {isPro && <span className="proPill">Pro</span>}
            </div>
          </div>
        </header>

        {!user && showAuthModal && (
          <div
            className="authOverlay"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowAuthModal(false)}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowAuthModal(false);
            }}
          >
            <div className="authModal" onClick={(e) => e.stopPropagation()}>
              <div className="authModalHeader">
                <div>
                  <p className="authModalTitle">{authMode === "signup" ? "Create account" : "Sign in"}</p>
                  <p className="authModalSubtitle">Use your email and password to continue.</p>
                </div>
                <button
                  className="ghostBtn"
                  type="button"
                  onClick={() => {
                    setShowAuthModal(false);
                    if (typeof window !== "undefined") {
                      window.sessionStorage.setItem("rentmax_dismissed_login_prompt", "1");
                    }
                  }}
                >
                  Close
                </button>
              </div>
              {authMode === "signup" && (
                <div className="cloudRow">
                  <input className="inputSm cloudInput" type="text" placeholder="First name" value={authFirstName} onChange={(e)=>setAuthFirstName(e.target.value)} />
                  <input className="inputSm cloudInput" type="text" placeholder="Last name" value={authLastName} onChange={(e)=>setAuthLastName(e.target.value)} />
                </div>
              )}
              <div className="cloudRow" style={{ marginTop: authMode === "signup" ? 10 : 0 }}>
                <input className="inputSm cloudInput" type="email" placeholder="Email" value={authEmail} onChange={(e)=>setAuthEmail(e.target.value)} />
                <input className="inputSm cloudInput" type="password" placeholder="Password" value={authPassword} onChange={(e)=>setAuthPassword(e.target.value)} />
              </div>
              <div className="cloudRow" style={{ marginTop: 10 }}>
                {authMode === "signup" ? (
                  <button className="btn btnPrimary" type="button" disabled={authStatus==="loading"} onClick={signUpWithEmail}>
                    {authStatus === "loading" ? "Creating..." : "Create account"}
                  </button>
                ) : (
                  <button className="btn btnPrimary" type="button" disabled={authStatus==="loading"} onClick={signInWithEmail}>
                    {authStatus === "loading" ? "Signing in..." : "Sign in"}
                  </button>
                )}
                {authMode === "signup" && (
                  <button
                    className="btn"
                    type="button"
                    disabled={authResendStatus === "loading"}
                    onClick={resendConfirmation}
                  >
                    {authResendStatus === "loading" ? "Resending..." : "Resend confirmation"}
                  </button>
                )}
              </div>
              <div className="limitNote" style={{ marginTop: 8 }}>
                {authMode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      className="ghostBtn"
                      type="button"
                      style={{ padding: "4px 10px", marginLeft: 6 }}
                      onClick={() => {
                        setAuthMode("signin");
                        setAuthError("");
                        setAuthNotice("");
                      }}
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    Need an account?{" "}
                    <button
                      className="ghostBtn"
                      type="button"
                      style={{ padding: "4px 10px", marginLeft: 6 }}
                      onClick={() => {
                        setAuthMode("signup");
                        setAuthError("");
                        setAuthNotice("");
                      }}
                    >
                      Sign up
                    </button>
                  </>
                )}
              </div>
              {authNotice && <div className="authNotice">{authNotice}</div>}
              {authError && <div className="cloudError">{authError}</div>}
            </div>
          </div>
        )}

        {showPremiumBanner && !isPro && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax Pro</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                Unlock unlimited AI reports, WealthMax e-reports, and pro tooling.
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="btn btnPrimary" type="button" onClick={() => setPage("premium")}>View Premium</button>
              <button
                className="ghostBtn"
                type="button"
                onClick={() => {
                  setShowPremiumBanner(false);
                  if (typeof window !== "undefined") {
                    window.sessionStorage.setItem("rentmax_dismissed_premium_banner", "1");
                  }
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {proStatusNote && (
          <div className="premiumBanner" style={{ marginBottom: 20 }}>
            <div>
              <div className="lockTag">RentMax Pro</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {proStatusNote}
              </div>
            </div>
            <div className="premiumBannerActions">
              <button className="ghostBtn" type="button" onClick={() => setProStatusNote("")}>Dismiss</button>
            </div>
          </div>
        )}

        {view === "home" ? (
          <Home
            onLaunchRentmax={() => setPage("rentmax")}
            onLaunchWealthmax={() => setPage("wealthmax")}
            onShowAuth={() => setShowAuthModal(true)}
            isSignedIn={Boolean(user)}
          />
        ) : view === "insights" ? (
          <InsightsPage />
        ) : view === "wealthmax" ? (
          <Wealthmax
            isPro={isPro}
            activeTab={wealthTab}
            onTabChange={setWealthTab}
            onUpgrade={() => setPage("premium")}
            reportsLeft={reportsLeft}
            onUseReport={(onBlocked) => consumeUsage("reports", FREE_REPORT_LIMIT, onBlocked)}
          />
        ) : view === "reports" ? (
          <ReportsPage
            reports={reportList}
            onLoadReport={(id) => { loadScenario(id); setPage("rentmax"); }}
            onDeleteReport={deleteReportById}
            onSeedSamples={seedSampleReports}
            isPro={isPro}
          />
        ) : view === "premium" ? (
          <PremiumPage
            onStartPro={startCheckout}
            isSignedIn={Boolean(user)}
            isPro={isPro}
            onRequireAuth={() => {
              setShowAuthModal(true);
              setAuthError("Sign in to upgrade to Pro.");
            }}
            onViewSamples={() => {
              seedSampleReports();
              setPage("reports");
            }}
          />
        ) : view === "account" ? (
          <AccountPage
            user={user}
            isPro={isPro}
            billingInfo={billingInfo}
            billingStatus={billingStatus}
            billingError={billingError}
            onRefreshBilling={loadBillingInfo}
            onOpenPortal={openBillingPortal}
            portalStatus={portalStatus}
            portalError={portalError}
            passwordNew={passwordNew}
            passwordConfirm={passwordConfirm}
            onPasswordChange={setPasswordNew}
            onPasswordConfirmChange={setPasswordConfirm}
            onUpdatePassword={updatePassword}
            passwordStatus={passwordStatus}
            passwordError={passwordError}
            profileFirstName={profileFirstName}
            profileLastName={profileLastName}
            onProfileFirstNameChange={setProfileFirstName}
            onProfileLastNameChange={setProfileLastName}
            onSaveProfile={updateProfile}
            profileStatus={profileStatus}
            profileError={profileError}
            onSignOut={signOut}
            onDeleteAccount={deleteAccount}
            deleteStatus={deleteStatus}
            deleteError={deleteError}
          />
        ) : view === "contact" ? (
          <ContactPage />
        ) : (
          <div className={`rentmaxShell ${autofillStatus === "loading" ? "loading" : ""}`}>
          <div className="rentmaxContent">
          <section className="homeHero" style={{ marginBottom: 24 }}>
            <div className="homeHeroContent">
              <div className="homeEyebrow">RentMax underwriting</div>
              <h2 className="homeTitle">Price smarter, underwrite faster.</h2>
              <p className="homeSubtitle">
                Autofill rent bands and market pricing, then pressure-test cash flow
                with investor-grade metrics.
              </p>
            </div>
            <div className="homeStats">
              <div className="homeStat">
                <div className="homeStatLabel">Rent Bands</div>
                <div className="homeStatValue">Instant Low / Mid / High</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Investor metrics</div>
                <div className="homeStatValue">NOI, DSCR, cap rate</div>
              </div>
              <div className="homeStat">
                <div className="homeStatLabel">Portfolio ready</div>
                <div className="homeStatValue">Compare reports fast</div>
              </div>
            </div>
          </section>
          <div className="rentmaxTabs">
            <button
              className={`rentmaxTab ${rentmaxTab === "input" ? "rentmaxTabActive" : ""}`}
              type="button"
              onClick={() => setRentmaxTab("input")}
            >
              Property Brief
            </button>
            <button
              className={`rentmaxTab ${rentmaxTab === "output" ? "rentmaxTabActive" : ""}`}
              type="button"
              onClick={() => setRentmaxTab("output")}
            >
              Performance Studio
            </button>
          </div>
          <div className="grid rentmaxGrid">
          {rentmaxTab === "input" && (
          <section className="card rentmaxCompact">
            <div className="panelHeader">
              <div>
                <div className="panelEyebrow">Property Brief</div>
                <h3 className="panelTitle">Underwriting Setup</h3>
                <div className="panelSub">Dial in the property profile, assumptions, and AI guidance.</div>
              </div>
              <div className="panelMeta">AI Autofill + Comps</div>
            </div>

            <div className="panelSection">
              <div className="row" style={{ alignItems: "center", paddingTop: 0 }}>
                <div>
                  <div className="label">Property Address</div>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>Autofill & Comps</div>
                </div>
                <span className="label">Click a suggestion to fill</span>
              </div>
              <div className="autoRow">
                <div className="autoWrap">
                  <input
                    className="inputSm"
                    style={{ width: "100%", height: 42 }}
                    type="text"
                    placeholder="Type an address (e.g., 123 Main Street, San Francisco, CA 94127)"
                    value={form.address}
                    onChange={(e) => {
                      clearStickyFocus();
                      setFieldExternal("address", e.target.value);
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
                            setFieldExternal("address", item.label);
                            setShowSuggestions(false);
                            runAutofill(item.label);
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
                  disabled={autofillStatus === "loading"}
                >
                  {autofillStatus === "loading" ? "Loading..." : "Autofill"}
                </button>
              </div>
              <div className="autoHint">Press Enter or click a suggestion to pull rent + comps.</div>
              {autofillError && <div className="errorInline">{autofillError}</div>}
            </div>

            <div className="sectionTitle">Property Specs</div>
            <Inputs
              values={form}
              setField={setField}
              activeField={activeField}
              selection={selection}
              onFocusField={setActiveField}
            />

            <div className="sectionTitle">Financing & Leverage</div>
            <div className="row" style={{ paddingTop: 4 }}>
              <span className="label">Purchase Price</span>
              <input className="inputSm mono" style={{ width: 200 }} type="text" inputMode="numeric" dir="ltr"
                value={form.purchasePrice} onFocus={unmaskOnFocus("purchasePrice")} onBlur={maskOnBlur("purchasePrice")}
                onChange={(e)=>setFieldExternal("purchasePrice", e.target.value)} placeholder="Auto from comps" />
            </div>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Down %</span>
              <input className="inputSm mono" style={{ width: 100, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.downPct} onChange={(e)=>setFieldExternal("downPct", e.target.value)} />
              <span className="label">Rate %</span>
              <input className="inputSm mono" style={{ width: 100, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.ratePct} onChange={(e)=>setFieldExternal("ratePct", e.target.value)} />
            </div>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Term (years)</span>
              <input className="inputSm mono" style={{ width: 100, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.termYears} onChange={(e)=>setFieldExternal("termYears", e.target.value)} />
              <span className="label">PMI % (annual)</span>
              <input className="inputSm mono" style={{ width: 120, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.pmiAnnualPct} onChange={(e)=>setFieldExternal("pmiAnnualPct", e.target.value)} />
            </div>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Closing %</span>
              <input className="inputSm mono" style={{ width: 100, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.closingCostPct} onChange={(e)=>setFieldExternal("closingCostPct", e.target.value)} />
              <span className="label">Use Loan</span>
              <select className="selectSm" style={{ width: 120 }} value={form.useLoan} onChange={(e)=>setFieldExternal("useLoan", e.target.value)}>
                <option value="1">Yes</option>
                <option value="0">No (use P&I field)</option>
              </select>
            </div>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">CapEx (annual)</span>
              <input className="inputSm mono" style={{ width: 180, textAlign: "right" }} type="text" inputMode="numeric"
                value={form.capexAnnual} onFocus={unmaskOnFocus("capexAnnual")} onBlur={maskOnBlur("capexAnnual")}
                onChange={(e)=>setFieldExternal("capexAnnual", e.target.value)} placeholder="0" />
            </div>

            <div className="sectionTitle">Assumptions</div>
            <div className="chips">
              <button className="chip" onClick={() => { setFieldExternal("vacancyRatePct","3"); setFieldExternal("mgmtFeePct","0"); setFieldExternal("maintenance","200"); }} type="button">Optimistic</button>
              <button className="chip" onClick={() => { setFieldExternal("vacancyRatePct","5"); setFieldExternal("mgmtFeePct","5"); setFieldExternal("maintenance","300"); }} type="button">Base</button>
              <button className="chip" onClick={() => { setFieldExternal("vacancyRatePct","8"); setFieldExternal("mgmtFeePct","8"); setFieldExternal("maintenance","400"); }} type="button">Conservative</button>
            </div>
            <div className="row" style={{ paddingTop: 0 }}>
              <span className="label">Assumptions</span>
              <span className="mono">{calc.vacPct}% vac / {calc.mgmtPct}% mgmt / Maint ${Math.max(0, toNum(form.maintenance))}</span>
            </div>
            {hints.length > 0 && (
              <div className="hintWrap">
                {hints.map((h, i) => (<div key={i} className="hint">- {h}</div>))}
              </div>
            )}
          </section>
          )}

          {/* RIGHT: Actions + Finance + Results + Slider + Portfolio */}
          {rentmaxTab === "output" && (
          <section className="card rentmaxCompact">
            {/* Sticky actions */}
            <div className="barSticky">
              <div className="panelHeader panelHeaderTight">
                <div>
                  <div className="panelEyebrow">Deal Studio</div>
                  <h3 className="panelTitle">Performance Snapshot</h3>
                </div>
                <div className="panelMeta">Reports + exports</div>
              </div>
              <div className="bar">
                <input className="inputSm" type="text" value={scenarioName} onChange={(e)=>setScenarioName(e.target.value)} placeholder="Report name"/>
                <button className="btn" type="button" onClick={saveScenario} title="Save (Ctrl/Cmd+S)">Save Report</button>
                <select className="selectSm" ref={selectRef} value={selectedId} onChange={(e)=>setSelectedId(e.target.value)}>
                  <option value="">Load report...</option>
                  {scenarios.map((s)=>(
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <button className="btn" type="button" onClick={() => selectedId && loadScenario(selectedId)} disabled={!selectedId}>Load</button>
                <button className="btn" type="button" onClick={renameScenario} disabled={!selectedId}>Rename Report</button>
                <button className="btn" type="button" onClick={deleteScenario} disabled={!selectedId}>Delete Report</button>

                {/* NEW: Go Pro (Stripe Checkout) */}
                <div className="menuWrap">
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setExportMenuOpen((o) => !o);
                      setImportMenuOpen(false);
                    }}
                  >
                    Export
                  </button>
                  {exportMenuOpen && (
                    <div className="menuList">
                      <button className="btn" type="button" onClick={downloadCSV}>
                        Export Report CSV
                      </button>
                      <button className="btn" type="button" onClick={printPDF}>
                        Print/PDF
                      </button>
                      <button className="btn" type="button" onClick={exportJSON} disabled={!isPro}>
                        Export Reports JSON {isPro ? "" : "(Pro)"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="menuWrap">
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setImportMenuOpen((o) => !o);
                      setExportMenuOpen(false);
                    }}
                  >
                    Import
                  </button>
                  {importMenuOpen && (
                    <div className="menuList">
                      <input
                        ref={fileJsonRef}
                        type="file"
                        accept="application/json"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          importJSON(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                      <button className="btn" type="button" onClick={()=>fileJsonRef.current?.click()}>
                        Import Reports JSON
                      </button>
                      <input
                        ref={fileCsvRef}
                        type="file"
                        accept=".csv,text/csv"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          onImportCSV(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                      <button className="btn" type="button" onClick={()=>fileCsvRef.current?.click()}>
                        Import CSV
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {!isPro && (
                <div className="limitNote">Free plan: {reportsLeft} AI reports left.</div>
              )}

              {/* Bulk CSV mapping/preview */}
              {csvMap && (
                <div style={{ marginTop: 10, borderTop: "1px solid #1f2a44", paddingTop: 10 }}>
                  <div className="row" style={{ paddingTop: 0 }}>
                    <span className="label">CSV Column Mapping</span>
                    <span className="muted">Choose which CSV columns map to fields</span>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                    {["address","beds","baths","sqft","targetRent","vacancyRatePct","mgmtFeePct","insurance","hoa","maintenance","mortgagePI","propertyTaxAnnual","purchasePrice","downPct","ratePct","termYears"].map((key)=>(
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
                  <div className="bar" style={{ justifyContent:"flex-start", marginTop:10 }}>
                    <button className="btn" type="button" onClick={commitCsvImport}>Import Rows</button>
                    <button className="btn" type="button" onClick={()=>setCsvMap(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick add removed */}

            {/* Finance add-ons */}
            <div className="metricGrid">
              <div className="metricCard">
                <div className="metricLabel">Monthly Cash Flow</div>
                <div className={`metricValue ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</div>
                <div className="metricSub">After fixed costs</div>
              </div>
              <div className="metricCard">
                <div className="metricLabel">Annual Profit</div>
                <div className={`metricValue ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</div>
                <div className="metricSub">Cash flow x 12</div>
              </div>
              <div className="metricCard">
                <div className="metricLabel">Cap Rate</div>
                <div className="metricValue">{calc.capRate==null?"-":fmtPct(Math.round(calc.capRate*100)/100)}</div>
                <div className="metricSub">NOI / price</div>
              </div>
              <div className="metricCard">
                <div className="metricLabel">DSCR</div>
                <div className="metricValue">{calc.dscr==null?"-":(Math.round(calc.dscr*100)/100).toFixed(2)}</div>
                <div className="metricSub">NOI / debt</div>
              </div>
            </div>

            {/* Slider */}
            <div className="sectionTitle">Rent Positioning</div>
            <div className="slider">
              <div className="sliderHeader">
                <div className="label">Rent Slider ({fmtUSD(minRent)}-{fmtUSD(maxRent)})</div>
                <div className="mono">{fmtUSD(toNum(form.targetRent))}</div>
              </div>
              <input className="sliderInput" type="range" min={minRent} max={maxRent} step={25} value={toNum(form.targetRent)} onChange={onSlider}/>
            </div>

            <div className="hr" />
            {/* Results */}
            <div className="sectionTitle">Performance Breakdown</div>
            <div className="denseGrid">
              <div className="row spanFull"><span className="label">Address</span><span>{form.address || "-"}</span></div>
              <div className="row spanFull"><span className="label">Beds / Baths / SqFt</span><span>{`${form.beds || 0} / ${form.baths || 0} / ${form.sqft || 0}`}</span></div>
              <div className="hr spanFull" />
              <div className="row"><span className="label">Suggested Rent (Low)</span><span>{fmtUSD(calc.rentLow)}</span></div>
              <div className="row"><span className="label">Suggested Rent (Mid / Target)</span><span>{fmtUSD(calc.rentMid)}</span></div>
              <div className="row"><span className="label">Suggested Rent (High)</span><span>{fmtUSD(calc.rentHigh)}</span></div>
              <div className="hr spanFull" />
              <div className="row"><span className="label">Vacancy (monthly)</span><span>-{fmtUSD(calc.vacancy)}</span></div>
              <div className="row"><span className="label">Mgmt Fee (monthly)</span><span>-{fmtUSD(calc.mgmtFee)}</span></div>
              <div className="row"><span className="label">Effective Rent</span><span>{fmtUSD(calc.effectiveRentMid)}</span></div>
              <div className="hr spanFull" />
              <div className="row"><span className="label">Property Tax (monthly)</span><span>-{fmtUSD(calc.taxMonthly)}</span></div>
              <div className="row"><span className="label">Other Fixed (ins/HOA/maint/PMI)</span><span>-{fmtUSD(calc.otherFixed)}</span></div>
              <div className="row"><span className="label">P&I (monthly)</span><span>-{fmtUSD(calc.monthlyPI)}</span></div>
              {calc.monthlyPMI > 0 && <div className="row"><span className="label">PMI (monthly)</span><span>-{fmtUSD(calc.monthlyPMI)}</span></div>}
              <div className="hr spanFull" />
              <div className="row">
                <span className="label">Monthly Cash Flow</span>
                <span className={`mono ${calc.monthlyCashFlow >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.monthlyCashFlow)}</span>
              </div>
              <div className="row">
                <span className="label">Annual Profit</span>
                <span className={`mono ${calc.annualProfit >= 0 ? "pos" : "neg"}`}>{fmtUSD(calc.annualProfit)}</span>
              </div>
              <div className="hr spanFull" />
              <div className="row"><span className="label">NOI (annual)</span><span className="mono">{fmtUSD(calc.noi)}</span></div>
              <div className="row"><span className="label">Cap Rate</span><span className="mono">{calc.capRate==null?"-":fmtPct(Math.round(calc.capRate*100)/100)}</span></div>
              <div className="row"><span className="label">DSCR</span><span className="mono">{calc.dscr==null?"-":(Math.round(calc.dscr*100)/100).toFixed(2)}</span></div>
              <div className="row"><span className="label">Cash-on-Cash</span><span className="mono">{calc.cashOnCash==null?"-":fmtPct(Math.round(calc.cashOnCash*100)/100)}</span></div>
              <div className="row"><span className="label">Break-Even Rent</span><span className="mono">{calc.breakEvenRent==null?"-":fmtUSD(calc.breakEvenRent)}</span></div>
              <div className="row"><span className="label">Break-Even Occupancy</span><span className="mono">{calc.breakEvenOcc==null?"-":fmtPct((calc.breakEvenOcc*100))}</span></div>
            </div>

          </section>
          )}

        {rentmaxTab === "output" && (
          <section className="card rentmaxCompact" style={{ marginTop: 24 }}>
            <div className="summaryBox" style={{ marginTop: 0 }}>
              <div className="summaryHeader">
                <span className="pillTag">AI Summary</span>
                <div className="summaryTitle">Property Summary</div>
              </div>
              {aiSummary ? (
                <div className="summaryBody summaryDetailed">
                  {summaryLines.map(renderSummaryLine)}
                </div>
              ) : (
                <div className="summaryBody summaryEmpty">Summary appears after autofill.</div>
              )}
              {aiSummaryError && <div className="summaryError">{aiSummaryError}</div>}
            </div>
          </section>
        )}
        </div>

        {rentmaxTab === "output" && (
        <section className="card rentmaxCompact" style={{ marginTop: 24 }}>
          <div className="row" style={{ paddingTop: 0 }}>
            <span className="label">Reports</span>
            <span>
              <input className="inputSm" placeholder="Filter reports..." value={filter} onChange={(e)=>setFilter(e.target.value)} style={{ width: 200 }} />
              <button className="btn" style={{ marginLeft: 8 }} onClick={portfolioCSV} type="button">Export Reports</button>
            </span>
          </div>
                    {chartData.length > 0 ? (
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
          )}<div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th className="sort" onClick={()=>{ setSortKey("name"); setSortDir(d=>d==="asc"?"desc":"asc");}}>Report {sortKey==="name"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("rent"); setSortDir(d=>d==="asc"?"desc":"asc");}}>Rent {sortKey==="rent"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("cf"); setSortDir(d=>d==="asc"?"desc":"asc");}}>Cash Flow {sortKey==="cf"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("noi"); setSortDir(d=>d==="asc"?"desc":"asc");}}>NOI {sortKey==="noi"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("cap"); setSortDir(d=>d==="asc"?"desc":"asc");}}>Cap % {sortKey==="cap"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("dscr"); setSortDir(d=>d==="asc"?"desc":"asc");}}>DSCR {sortKey==="dscr"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th className="sort" onClick={()=>{ setSortKey("coc"); setSortDir(d=>d==="asc"?"desc":"asc");}}>CoC % {sortKey==="coc"?(sortDir==="asc"?"^":"v"):""}</th>
                  <th>Actions</th>
                  <th>Compare</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.map((r) => (
                  <tr key={r.id}>
                    <td style={{ textAlign:"left" }}>{r.name}</td>
                    <td className="mono">{fmtUSD(r.rent)}</td>
                    <td className={`mono ${r.cf>=0?"pos":"neg"}`}>{fmtUSD(r.cf)}</td>
                    <td className="mono">{fmtUSD(r.noi)}</td>
                    <td className="mono">{r.cap==null?"-":fmtPct(Math.round(r.cap*100)/100)}</td>
                    <td className="mono">{r.dscr==null?"-":(Math.round(r.dscr*100)/100).toFixed(2)}</td>
                    <td className="mono">{r.coc==null?"-":fmtPct(Math.round(r.coc*100)/100)}</td>
                    <td>
                      <button className="btn" onClick={()=>loadScenario(r.id)} type="button">Load Report</button>{" "}
                      <button className="btn" onClick={()=>deleteReportById(r.id)} type="button">Delete</button>
                    </td>
                    <td>
                      <input type="checkbox" checked={compareIds.includes(r.id)} onChange={()=>toggleCompare(r.id)} />
                    </td>
                  </tr>
                ))}
                {portfolio.length === 0 && (
                  <tr><td colSpan={9} className="muted" style={{ textAlign:"center", padding:"16px" }}>No reports yet - save one or import CSV.</td></tr>
                )}
              </tbody>
            </table>
          </div>

                {compareIds.length > 0 && (
                  <>

              <div className="row"><span className="label">Compare Reports</span><span><button className="btn" onClick={clearCompare} type="button">Clear</button></span></div>
              <div className="tableWrap" style={{ marginTop: 8 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {compareIds.map((id)=> {
                        const s = scenarios.find(x=>x.id===id);
                        return <th key={id} style={{ textAlign:"left" }}>{s?.name || id}</th>;
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const cols = compareIds.map(id => runCalc((scenarios.find(x=>x.id===id)||{}).values||{}));
                      const rows = [
                        ["Rent", ...cols.map(c=>fmtUSD(c.rentMid))],
                        ["Cash Flow (mo)", ...cols.map(c=>fmtUSD(c.monthlyCashFlow))],
                        ["NOI (yr)", ...cols.map(c=>fmtUSD(c.noi))],
                        ["Cap Rate", ...cols.map(c=>c.capRate==null?"-":fmtPct(Math.round(c.capRate*100)/100))],
                        ["DSCR", ...cols.map(c=>c.dscr==null?"-":(Math.round(c.dscr*100)/100).toFixed(2))],
                        ["CoC %", ...cols.map(c=>c.cashOnCash==null?"-":fmtPct(Math.round(c.cashOnCash*100)/100))],
                        ["Break-Even Rent", ...cols.map(c=>c.breakEvenRent==null?"-":fmtUSD(c.breakEvenRent))],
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

        <div className="footerNote">Registered to RentMaxAI</div>
          </div>
          {autofillStatus === "loading" && (
            <div className="rentmaxOverlay">
              <div className="rentmaxOverlayCard">
                <span className="spinner" />
                Loading rent + comps...
              </div>
            </div>
          )}
          </div>
        )}
      </div>
      </div>
    </>
  );
}
