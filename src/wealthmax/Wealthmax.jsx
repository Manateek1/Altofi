import { useEffect, useState } from "react";

const LOCAL_API_BASE =
  typeof window !== "undefined" && window.location.origin.includes("localhost")
    ? ""
    : "";
const REMOTE_API_BASE = "https://rentmaxai.vercel.app";

const COINS = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
  { id: "ethereum", name: "Ethereum", symbol: "ETH" },
  { id: "solana", name: "Solana", symbol: "SOL" },
  { id: "ripple", name: "XRP", symbol: "XRP" },
];

const METALS = [
  { symbol: "XAU", name: "Gold" },
  { symbol: "XAG", name: "Silver" },
  { symbol: "XPT", name: "Platinum" },
];

const CRYPTO_API_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple&vs_currencies=usd";

const WEALTH_USAGE_LIMIT = 10;
const wealthUsageKey = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `wealthmax_usage_${now.getFullYear()}-${month}`;
};
const readWealthUsage = () => {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(wealthUsageKey());
    return Number(raw) || 0;
  } catch {
    return 0;
  }
};
const writeWealthUsage = (count) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(wealthUsageKey(), String(count));
};

const getSummaryKey = (item) => {
  if (!item) return "";
  return `${item.type}:${item.symbol || item.code || item.id || item.name}`;
};

function WealthmaxStyles() {
  return (
    <style>{`
      .wealthmax {
        background: linear-gradient(180deg, rgba(255,255,255,0.7) 0%, rgba(240,236,230,0.9) 100%);
        border-radius: 22px;
        padding: 12px;
        border: 1px solid var(--border);
      }
      .theme-dark .wealthmax {
        background: linear-gradient(180deg, rgba(15,25,38,0.9) 0%, rgba(10,15,22,0.95) 100%);
        border-color: var(--border);
      }

      .wealthmax .app {
        max-width: 1100px;
        margin: 0 auto;
        padding: 3rem 1.5rem 4rem;
        color: var(--ink);
        font-family: "Space Grotesk", ui-sans-serif, system-ui;
      }
      .theme-dark .wealthmax .app { color: var(--ink); }

      .wealthmax .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1.5rem;
        margin-bottom: 2.5rem;
      }

      .wealthmax .brand {
        display: flex;
        align-items: center;
        gap: 0.9rem;
      }

      .wealthmax .brand-mark {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: var(--accent-2);
        color: #f8f6f2;
        display: grid;
        place-items: center;
        font-weight: 700;
        font-size: 1.2rem;
      }
      .theme-dark .wealthmax .brand-mark { background: var(--accent-2); }

      .wealthmax .brand-name {
        margin: 0;
        font-weight: 700;
        font-size: 1.1rem;
      }

      .wealthmax .brand-tag {
        margin: 0;
        color: var(--muted);
        font-size: 0.85rem;
      }

      .wealthmax .nav {
        display: flex;
        gap: 0.75rem;
        background: rgba(255, 255, 255, 0.75);
        border-radius: 999px;
        padding: 0.35rem;
        box-shadow: 0 12px 22px -18px rgba(18, 20, 22, 0.45);
        border: 1px solid var(--border);
      }
      .theme-dark .wealthmax .nav {
        background: rgba(10, 15, 22, 0.7);
        box-shadow: none;
      }

      .wealthmax .page {
        display: block;
      }

      .wealthmax .hero {
        display: grid;
        gap: 0.75rem;
        margin-bottom: 2.5rem;
        border: 1px solid var(--border);
        border-radius: 22px;
        padding: 1.75rem;
        background:
          linear-gradient(135deg, rgba(44,108,97,0.16) 0%, rgba(44,108,97,0.05) 45%, rgba(255,255,255,0) 75%),
          linear-gradient(180deg, rgba(255,255,255,0.8), rgba(255,255,255,0.4));
      }
      .theme-dark .wealthmax .hero {
        background:
          linear-gradient(135deg, rgba(120,183,255,0.2) 0%, rgba(22,58,94,0.5) 55%, rgba(10,15,22,0.95) 100%);
      }

      .wealthmax .ticker-form {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: center;
      }

      .wealthmax .ticker-form input {
        flex: 1;
        min-width: 220px;
        border-radius: 999px;
        border: 1px solid var(--border);
        padding: 0.7rem 1rem;
        font-family: inherit;
        font-size: 0.95rem;
        background: rgba(255, 255, 255, 0.85);
      }
      .theme-dark .wealthmax .ticker-form input {
        border-color: var(--border);
        background: var(--input-bg);
        color: var(--ink);
      }

      .wealthmax .ticker-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .wealthmax .ticker-pill {
        background: #f0eee9;
        color: #3d4248;
        border: none;
        padding: 0.35rem 0.85rem;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .theme-dark .wealthmax .ticker-pill {
        background: #1a2638;
        color: var(--ink);
      }

      .wealthmax .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.2em;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--muted);
      }
      .theme-dark .wealthmax .eyebrow { color: var(--muted); }

      .wealthmax .hero h1 {
        font-size: clamp(2.3rem, 4.6vw, 3.4rem);
        margin: 0;
      }

      .wealthmax .subtitle {
        font-size: 1.05rem;
        margin: 0;
        color: var(--muted);
      }
      .theme-dark .wealthmax .subtitle { color: var(--muted); }

      .wealthmax .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
        margin-top: 0.5rem;
      }

      .wealthmax button {
        background: #121416;
        color: #f8f6f2;
        border: none;
        padding: 0.7rem 1.6rem;
        border-radius: 999px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        box-shadow: 0 12px 24px -16px rgba(18, 20, 22, 0.8);
      }
      .theme-dark .wealthmax button {
        background: #23334a;
        color: var(--ink);
        box-shadow: none;
      }

      .wealthmax button:hover {
        transform: translateY(-1px);
        box-shadow: 0 16px 28px -18px rgba(18, 20, 22, 0.7);
      }

      .wealthmax button:disabled {
        cursor: wait;
        opacity: 0.7;
        transform: none;
      }

      .wealthmax .nav button {
        padding: 0.5rem 1rem;
        border-radius: 999px;
        font-weight: 600;
        color: var(--muted);
        transition: background 0.2s ease, color 0.2s ease;
        background: transparent;
        border: 0;
        box-shadow: none;
      }

      .wealthmax .nav button.active {
        background: var(--accent-2);
        color: #f8f6f2;
      }
      .theme-dark .wealthmax .nav button {
        color: var(--muted);
      }
      .theme-dark .wealthmax .nav button.active {
        background: var(--accent-2);
        color: #f3f7ff;
      }

      .wealthmax .timestamp {
        font-size: 0.9rem;
        color: var(--muted);
      }

      .wealthmax .error {
        color: #9b2d2d;
        background: #ffe3e3;
        padding: 0.75rem 1rem;
        border-radius: 12px;
        margin-top: 0.5rem;
      }
      .theme-dark .wealthmax .error {
        color: #ffd1d1;
        background: #2b1418;
      }
      .wealthmaxLimitError {
        margin-top: 1rem;
        color: #9b2d2d;
        font-size: 0.95rem;
      }
      .theme-dark .wealthmaxLimitError { color: #ffd1d1; }

      .wealthmax .grid {
        display: grid;
        gap: 1.5rem;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }

      .wealthmax .card {
        padding: 1.5rem;
        border-radius: 18px;
        background: var(--card);
        box-shadow: 0 20px 40px -30px rgba(23, 25, 30, 0.45);
        backdrop-filter: blur(10px);
        border: 1px solid var(--border);
      }
      .theme-dark .wealthmax .card {
        background: var(--card);
        box-shadow: none;
      }
      .wealthmax .card.clickable {
        cursor: pointer;
        transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .wealthmax .card.clickable:hover {
        transform: translateY(-2px);
        border-color: rgba(44,108,97,0.6);
        box-shadow: 0 18px 30px -26px rgba(15, 23, 42, 0.35);
      }
      .theme-dark .wealthmax .card.clickable:hover { border-color: rgba(124,196,255,0.6); }

      .wealthmax .card-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1.5rem;
      }

      .wealthmax .card h2 {
        margin: 0;
        font-size: 1.4rem;
      }

      .wealthmax .symbol {
        margin: 0.2rem 0 0;
        color: var(--muted);
        font-weight: 600;
        letter-spacing: 0.05em;
      }
      .theme-dark .wealthmax .symbol { color: var(--muted); }

      .wealthmax .pill {
        background: #f1ede5;
        color: #363b42;
        padding: 0.25rem 0.75rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
      }
      .theme-dark .wealthmax .pill {
        background: var(--accent-2);
        color: #f3f7ff;
      }

      .wealthmax .price {
        font-size: 2rem;
        margin: 0;
        font-weight: 700;
      }

      .wealthmax .change {
        margin: 0.3rem 0 0;
        color: var(--muted);
        font-weight: 600;
      }
      .theme-dark .wealthmax .change { color: var(--muted); }

      .wealthmax .note {
        margin: 0.4rem 0 0;
        font-size: 0.85rem;
        color: var(--muted);
      }
      .theme-dark .wealthmax .note { color: var(--muted); }
      .wealthmax .summaryPanel {
        margin: 1.5rem 0;
        padding: 1.25rem 1.5rem;
        border-radius: 18px;
        border: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.85);
        box-shadow: 0 16px 30px -28px rgba(15, 23, 42, 0.25);
      }
      .theme-dark .wealthmax .summaryPanel { background: rgba(17, 26, 39, 0.92); }
      .wealthmax .summaryTitle {
        margin: 0 0 0.35rem;
        font-size: 0.75rem;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .wealthmax .summaryHeading {
        font-size: 1.1rem;
        margin: 0 0 0.4rem;
        font-weight: 700;
      }
      .wealthmax .summaryText { margin: 0; line-height: 1.6; }
      .wealthmax .summaryMeta { display:flex; align-items:center; gap: 10px; flex-wrap: wrap; margin-top: 0.65rem; }
      .wealthmax .summaryPill {
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        border: 1px solid var(--border);
        color: var(--muted);
        background: rgba(255,255,255,0.7);
      }
      .theme-dark .wealthmax .summaryPill { background: rgba(15,23,42,0.9); }
      .wealthmax .summaryHint { margin: 0.6rem 0 0; color: var(--muted); font-size: 0.85rem; }

      @media (max-width: 720px) {
        .wealthmax .topbar {
          flex-direction: column;
          align-items: flex-start;
        }

        .wealthmax .actions {
          align-items: flex-start;
        }
      }
    `}</style>
  );
}

function SummaryPanel({ item, status, text, error, isPro, limitNote, onUpgrade }) {
  const heading = item
    ? `${item.name}${item.symbol ? ` (${item.symbol})` : ""}`
    : "Click a card to generate an AI summary.";

  return (
    <div className="summaryPanel">
      <div className="summaryTitle">AI Summary</div>
      <div className="summaryHeading">{heading}</div>
      {status === "loading" && <p className="summaryText">Generating summary...</p>}
      {status === "error" && error && <p className="error">{error}</p>}
      {status === "success" && text && <p className="summaryText">{text}</p>}
      {status === "idle" && item && !text && <p className="summaryText">Select another asset to refresh the summary.</p>}
      <div className="summaryMeta">
        {item?.type && <span className="summaryPill">{item.type}</span>}
        {!isPro && <span className="summaryPill">{limitNote}</span>}
        <span className="summaryPill">Summaries count toward monthly requests</span>
        {!isPro && onUpgrade && (
          <button type="button" onClick={onUpgrade}>
            Upgrade to Pro
          </button>
        )}
      </div>
    </div>
  );
}


function CryptoPage({
  isPro,
  limitReached,
  limitNote,
  onConsumeRequest,
  onUpgrade,
  onRequestSummary,
  summaryItem,
  summaryStatus,
  summaryText,
  summaryError,
}) {
  const [prices, setPrices] = useState({});
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchPrices = async () => {
    if (limitReached) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    if (onConsumeRequest && !onConsumeRequest()) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(CRYPTO_API_URL);
      if (!response.ok) {
        throw new Error("Price service is unavailable.");
      }
      const data = await response.json();
      setPrices(data);
      setUpdatedAt(new Date());
      setStatus("success");
    } catch (fetchError) {
      setStatus("error");
      setError(fetchError.message);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Live crypto snapshot</p>
        <h1>Crypto Prices</h1>
        <p className="subtitle">Live market prices in one view.</p>
        <div className="actions">
          <button onClick={fetchPrices} disabled={status === "loading" || limitReached}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {limitReached && onUpgrade && (
            <button type="button" onClick={onUpgrade}>
              Upgrade to Pro
            </button>
          )}
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {!isPro && <p className="note">{limitNote}</p>}
        {status === "error" && <p className="error">{error}</p>}
      </header>

      <SummaryPanel
        item={summaryItem}
        status={summaryStatus}
        text={summaryText}
        error={summaryError}
        isPro={isPro}
        limitNote={limitNote}
        onUpgrade={onUpgrade}
      />

      <main className="grid">
        {COINS.map((coin) => {
          const price = prices[coin.id]?.usd;
          return (
            <article
              key={coin.id}
              className="card clickable"
              role="button"
              tabIndex={0}
              onClick={() =>
                onRequestSummary?.({
                  type: "crypto",
                  name: coin.name,
                  symbol: coin.symbol,
                  id: coin.id,
                })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onRequestSummary?.({
                    type: "crypto",
                    name: coin.name,
                    symbol: coin.symbol,
                    id: coin.id,
                  });
                }
              }}
            >
              <div className="card-head">
                <div>
                  <h2>{coin.name}</h2>
                  <p className="symbol">{coin.symbol}</p>
                </div>
                <span className="pill">USD</span>
              </div>
              <p className="price">
                {price ? `$${price.toLocaleString()}` : "---"}
              </p>
            </article>
          );
        })}
      </main>
    </div>
  );
}

function StocksPage({
  isPro,
  limitReached,
  limitNote,
  onConsumeRequest,
  onUpgrade,
  onRequestSummary,
  summaryItem,
  summaryStatus,
  summaryText,
  summaryError,
}) {
  const [quotes, setQuotes] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [tickers, setTickers] = useState([]);
  const [inputValue, setInputValue] = useState("");

  const fetchQuotes = async (symbols = tickers) => {
    if (symbols.length === 0) {
      setStatus("error");
      setError("Add at least one ticker to load prices.");
      return;
    }
    if (limitReached) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    if (onConsumeRequest && !onConsumeRequest()) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const makeRequest = async (base) => {
        const response = await fetch(
          `${base}/api/stocks?symbols=${encodeURIComponent(symbols.join(","))}`,
        );
        const bodyText = await response.text();
        let data = null;
        try {
          data = JSON.parse(bodyText || "{}");
        } catch {}
        if (!response.ok || data?.error) {
          const detail = data?.error || data?.message || bodyText || `HTTP ${response.status}`;
          throw new Error(detail);
        }
        return data;
      };

      let data;
      try {
        data = await makeRequest(LOCAL_API_BASE);
      } catch (localError) {
        if (LOCAL_API_BASE === REMOTE_API_BASE) throw localError;
        data = await makeRequest(REMOTE_API_BASE);
      }

      setQuotes(data?.data || []);
      setUpdatedAt(new Date());
      setStatus("success");
    } catch (fetchError) {
      setStatus("error");
      setError(fetchError.message);
    }
  };

  useEffect(() => {
    if (tickers.length === 0) {
      setQuotes([]);
      setUpdatedAt(null);
      setStatus("idle");
    }
  }, [tickers]);

  const handleAddTickers = (event) => {
    event.preventDefault();
    const next = inputValue
      .split(",")
      .map((value) => value.trim().toUpperCase())
      .filter(Boolean);

    if (next.length === 0) {
      return;
    }

    const nextTickers = Array.from(new Set([...tickers, ...next]));
    setTickers(nextTickers);
    setInputValue("");
    fetchQuotes(nextTickers);
  };

  const handleRemoveTicker = (symbol) => {
    setTickers((prev) => prev.filter((item) => item !== symbol));
  };

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">US equities snapshot</p>
        <h1>Stock Prices</h1>
        <p className="subtitle">Track any ticker you care about.</p>
        <form className="ticker-form" onSubmit={handleAddTickers}>
          <input
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Add tickers, e.g. AAPL, TSLA"
          />
          <button type="submit" disabled={limitReached}>Add</button>
        </form>
        <div className="ticker-list">
          {tickers.map((symbol) => (
            <button
              key={symbol}
              type="button"
              className="ticker-pill"
              onClick={() => handleRemoveTicker(symbol)}
              title="Remove"
            >
              {symbol}
            </button>
          ))}
        </div>
        <div className="actions">
          <button onClick={fetchQuotes} disabled={status === "loading" || limitReached}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {limitReached && onUpgrade && (
            <button type="button" onClick={onUpgrade}>
              Upgrade to Pro
            </button>
          )}
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {!isPro && <p className="note">{limitNote}</p>}
        {status === "error" && <p className="error">{error}</p>}
      </header>

      <SummaryPanel
        item={summaryItem}
        status={summaryStatus}
        text={summaryText}
        error={summaryError}
        isPro={isPro}
        limitNote={limitNote}
        onUpgrade={onUpgrade}
      />

      <main className="grid">
        {quotes.map((quote) => {
          const priceNumber = Number(quote.price);
          const priceText = Number.isFinite(priceNumber)
            ? priceNumber.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })
            : null;
          const changeNumber = Number(quote.changePercent);
          const changeText = Number.isFinite(changeNumber)
            ? `${changeNumber.toFixed(2)}%`
            : "---";
          const dataNote = quote.hasData === false ? "No data from Alpaca." : "";

          return (
            <article
              key={quote.symbol}
              className="card clickable"
              role="button"
              tabIndex={0}
              onClick={() =>
                onRequestSummary?.({
                  type: "stock",
                  name: quote.symbol,
                  symbol: quote.symbol,
                })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onRequestSummary?.({
                    type: "stock",
                    name: quote.symbol,
                    symbol: quote.symbol,
                  });
                }
              }}
            >
              <div className="card-head">
                <div>
                  <h2>{quote.symbol}</h2>
                  <p className="symbol">US Equity</p>
                </div>
                <span className="pill">USD</span>
              </div>
              <p className="price">{priceText ? `$${priceText}` : "---"}</p>
              <p className="change">{changeText}</p>
              {dataNote ? <p className="note">{dataNote}</p> : null}
            </article>
          );
        })}
      </main>
    </div>
  );
}

function MetalsPage({
  isPro,
  limitReached,
  limitNote,
  onConsumeRequest,
  onUpgrade,
  onRequestSummary,
  summaryItem,
  summaryStatus,
  summaryText,
  summaryError,
}) {
  const [rates, setRates] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchMetals = async () => {
    if (limitReached) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    if (onConsumeRequest && !onConsumeRequest()) {
      setStatus("error");
      setError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    setStatus("loading");
    setError("");

    try {
      const makeRequest = async (base) => {
        const response = await fetch(
          `${base}/api/metals?symbols=${encodeURIComponent(
            METALS.map((metal) => metal.symbol).join(","),
          )}`,
        );
        const bodyText = await response.text();
        let data = null;
        try {
          data = JSON.parse(bodyText || "{}");
        } catch {}
        if (!response.ok || data?.error) {
          const detail = data?.error || data?.message || bodyText || `HTTP ${response.status}`;
          throw new Error(detail);
        }
        return data;
      };

      let data;
      try {
        data = await makeRequest(LOCAL_API_BASE);
      } catch (localError) {
        if (LOCAL_API_BASE === REMOTE_API_BASE) throw localError;
        data = await makeRequest(REMOTE_API_BASE);
      }

      const results = METALS.map((metal) => {
        const match = (data?.data || []).find(
          (item) => item.symbol === metal.symbol,
        );
        return {
          name: metal.name,
          code: metal.symbol,
          rate: match?.price ?? null,
        };
      });
      setRates(results);
      setUpdatedAt(new Date());
      setStatus("success");
    } catch (fetchError) {
      setStatus("error");
      setError(fetchError.message);
    }
  };

  useEffect(() => {
    fetchMetals();
  }, []);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Precious metals snapshot</p>
        <h1>Metals Prices</h1>
        <p className="subtitle">Precious metals at a glance.</p>
        <div className="actions">
          <button onClick={fetchMetals} disabled={status === "loading" || limitReached}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {limitReached && onUpgrade && (
            <button type="button" onClick={onUpgrade}>
              Upgrade to Pro
            </button>
          )}
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {!isPro && <p className="note">{limitNote}</p>}
        {status === "error" && <p className="error">{error}</p>}
      </header>

      <SummaryPanel
        item={summaryItem}
        status={summaryStatus}
        text={summaryText}
        error={summaryError}
        isPro={isPro}
        limitNote={limitNote}
        onUpgrade={onUpgrade}
      />

      <main className="grid">
        {rates.map((metal) => (
          <article
            key={metal.code}
            className="card clickable"
            role="button"
            tabIndex={0}
            onClick={() =>
              onRequestSummary?.({
                type: "metal",
                name: metal.name,
                symbol: metal.code,
              })
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onRequestSummary?.({
                  type: "metal",
                  name: metal.name,
                  symbol: metal.code,
                });
              }
            }}
          >
            <div className="card-head">
              <div>
                <h2>{metal.name}</h2>
                <p className="symbol">{metal.code}</p>
              </div>
              <span className="pill">USD</span>
            </div>
            <p className="price">
              {metal.rate ? `$${Number(metal.rate).toLocaleString()}` : "---"}
            </p>
          </article>
        ))}
      </main>
    </div>
  );
}

export default function Wealthmax({ isPro = false, activeTab: controlledTab, onTabChange, onUpgrade }) {
  const [internalTab, setInternalTab] = useState("crypto");
  const [requestCount, setRequestCount] = useState(0);
  const [limitError, setLimitError] = useState("");
  const [summaryItem, setSummaryItem] = useState(null);
  const [summaryText, setSummaryText] = useState("");
  const [summaryStatus, setSummaryStatus] = useState("idle");
  const [summaryError, setSummaryError] = useState("");
  const [summaryCache, setSummaryCache] = useState({});
  const activeTab = controlledTab || internalTab;
  const setActiveTab = onTabChange || setInternalTab;

  useEffect(() => {
    setRequestCount(readWealthUsage());
  }, []);

  useEffect(() => {
    setLimitError("");
    setSummaryItem(null);
    setSummaryText("");
    setSummaryStatus("idle");
    setSummaryError("");
  }, [activeTab]);

  const requestsLeft = isPro ? Infinity : Math.max(WEALTH_USAGE_LIMIT - requestCount, 0);
  const limitReached = !isPro && requestsLeft <= 0;
  const limitNote = isPro
    ? "Unlimited Pro requests."
    : `${requestsLeft} free requests left this month (prices + summaries).`;
  const consumeRequest = () => {
    if (isPro) return true;
    const current = readWealthUsage();
    if (current >= WEALTH_USAGE_LIMIT) {
      setLimitError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return false;
    }
    const next = current + 1;
    writeWealthUsage(next);
    setRequestCount(next);
    setLimitError("");
    return true;
  };

  const requestSummary = async (item) => {
    if (!item) return;
    const key = getSummaryKey(item);
    setSummaryItem(item);
    if (summaryCache[key]) {
      setSummaryText(summaryCache[key]);
      setSummaryStatus("success");
      setSummaryError("");
      return;
    }
    if (limitReached) {
      setSummaryStatus("error");
      setSummaryError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    if (!consumeRequest()) {
      setSummaryStatus("error");
      setSummaryError("You’ve reached your 10 free requests this month. Upgrade to Pro for unlimited access.");
      return;
    }
    setSummaryStatus("loading");
    setSummaryError("");
    setSummaryText("");
    try {
      const makeRequest = async (base) => {
        const response = await fetch(`${base}/api/wealthmax-summary`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: item.type,
            name: item.name,
            symbol: item.symbol,
          }),
        });
        const bodyText = await response.text();
        let data = null;
        try {
          data = JSON.parse(bodyText || "{}");
        } catch {}
        if (!response.ok || data?.error) {
          const detail = data?.error || data?.message || bodyText || `HTTP ${response.status}`;
          throw new Error(detail);
        }
        return data;
      };

      let data;
      try {
        data = await makeRequest(LOCAL_API_BASE);
      } catch (localError) {
        if (LOCAL_API_BASE === REMOTE_API_BASE) throw localError;
        data = await makeRequest(REMOTE_API_BASE);
      }
      const summary = data?.summary || data?.text || "";
      if (!summary) throw new Error("Summary unavailable.");
      setSummaryText(summary);
      setSummaryStatus("success");
      setSummaryCache((prev) => ({ ...prev, [key]: summary }));
    } catch (fetchError) {
      setSummaryStatus("error");
      setSummaryError(fetchError.message || "Unable to generate summary.");
    }
  };

  return (
    <div className="wealthmax">
      <WealthmaxStyles />
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">WM</span>
            <div>
              <p className="brand-name">Wealthmax</p>
              <p className="brand-tag">Market pulse</p>
            </div>
          </div>
          <nav className="nav">
            <button
              type="button"
              className={activeTab === "crypto" ? "active" : ""}
              onClick={() => setActiveTab("crypto")}
            >
              Crypto
            </button>
            <button
              type="button"
              className={activeTab === "stocks" ? "active" : ""}
              onClick={() => setActiveTab("stocks")}
            >
              Stocks
            </button>
            <button
              type="button"
              className={activeTab === "metals" ? "active" : ""}
              onClick={() => setActiveTab("metals")}
            >
              Metals
            </button>
          </nav>
        </header>

        {activeTab === "crypto" && (
          <CryptoPage
            isPro={isPro}
            limitReached={limitReached}
            limitNote={limitNote}
            onConsumeRequest={consumeRequest}
            onUpgrade={onUpgrade}
            onRequestSummary={requestSummary}
            summaryItem={summaryItem}
            summaryStatus={summaryStatus}
            summaryText={summaryText}
            summaryError={summaryError}
          />
        )}
        {activeTab === "stocks" && (
          <StocksPage
            isPro={isPro}
            limitReached={limitReached}
            limitNote={limitNote}
            onConsumeRequest={consumeRequest}
            onUpgrade={onUpgrade}
            onRequestSummary={requestSummary}
            summaryItem={summaryItem}
            summaryStatus={summaryStatus}
            summaryText={summaryText}
            summaryError={summaryError}
          />
        )}
        {activeTab === "metals" && (
          <MetalsPage
            isPro={isPro}
            limitReached={limitReached}
            limitNote={limitNote}
            onConsumeRequest={consumeRequest}
            onUpgrade={onUpgrade}
            onRequestSummary={requestSummary}
            summaryItem={summaryItem}
            summaryStatus={summaryStatus}
            summaryText={summaryText}
            summaryError={summaryError}
          />
        )}
        {limitError && <p className="wealthmaxLimitError">{limitError}</p>}
      </div>
    </div>
  );
}
