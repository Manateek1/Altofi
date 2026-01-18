import { useEffect, useState } from "react";

const API_BASE =
  typeof window !== "undefined" && window.location.origin.includes("localhost")
    ? "https://rentmaxai.vercel.app"
    : "";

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

function WealthmaxStyles() {
  return (
    <style>{`
      .wealthmax {
        background: radial-gradient(circle at top, #fbfaf7 0%, #f1f3f5 60%, #e8edf2 100%);
        border-radius: 22px;
        padding: 10px;
      }

      .wealthmax .app {
        max-width: 1100px;
        margin: 0 auto;
        padding: 3rem 1.5rem 4rem;
        color: #17191c;
        font-family: "Space Grotesk", ui-sans-serif, system-ui;
      }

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
        background: #121416;
        color: #f8f6f2;
        display: grid;
        place-items: center;
        font-weight: 700;
        font-size: 1.2rem;
      }

      .wealthmax .brand-name {
        margin: 0;
        font-weight: 700;
        font-size: 1.1rem;
      }

      .wealthmax .brand-tag {
        margin: 0;
        color: #6a747f;
        font-size: 0.85rem;
      }

      .wealthmax .nav {
        display: flex;
        gap: 0.75rem;
        background: rgba(255, 255, 255, 0.85);
        border-radius: 999px;
        padding: 0.35rem;
        box-shadow: 0 12px 22px -18px rgba(18, 20, 22, 0.45);
      }

      .wealthmax .page {
        display: block;
      }

      .wealthmax .hero {
        display: grid;
        gap: 0.75rem;
        margin-bottom: 2.5rem;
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
        border: 1px solid rgba(18, 20, 22, 0.15);
        padding: 0.7rem 1rem;
        font-family: inherit;
        font-size: 0.95rem;
        background: rgba(255, 255, 255, 0.8);
      }

      .wealthmax .ticker-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .wealthmax .ticker-pill {
        background: #f1ede5;
        color: #363b42;
        border: none;
        padding: 0.35rem 0.85rem;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
      }

      .wealthmax .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.2em;
        font-size: 0.75rem;
        font-weight: 600;
        color: #6a747f;
      }

      .wealthmax .hero h1 {
        font-size: clamp(2.3rem, 4.6vw, 3.4rem);
        margin: 0;
      }

      .wealthmax .subtitle {
        font-size: 1.05rem;
        margin: 0;
        color: #46505a;
      }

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
        color: #46505a;
        transition: background 0.2s ease, color 0.2s ease;
        background: transparent;
        border: 0;
        box-shadow: none;
      }

      .wealthmax .nav button.active {
        background: #121416;
        color: #f8f6f2;
      }

      .wealthmax .timestamp {
        font-size: 0.9rem;
        color: #5b6670;
      }

      .wealthmax .error {
        color: #9b2d2d;
        background: #ffe3e3;
        padding: 0.75rem 1rem;
        border-radius: 12px;
        margin-top: 0.5rem;
      }

      .wealthmax .grid {
        display: grid;
        gap: 1.5rem;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }

      .wealthmax .card {
        padding: 1.5rem;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.8);
        box-shadow: 0 20px 40px -30px rgba(23, 25, 30, 0.45);
        backdrop-filter: blur(10px);
        border: none;
      }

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
        color: #6a747f;
        font-weight: 600;
        letter-spacing: 0.05em;
      }

      .wealthmax .pill {
        background: #f1ede5;
        color: #363b42;
        padding: 0.25rem 0.75rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 700;
      }

      .wealthmax .price {
        font-size: 2rem;
        margin: 0;
        font-weight: 700;
      }

      .wealthmax .change {
        margin: 0.3rem 0 0;
        color: #47525c;
        font-weight: 600;
      }

      .wealthmax .note {
        margin: 0.4rem 0 0;
        font-size: 0.85rem;
        color: #7a848e;
      }

      .wealthmax .summary {
        margin-top: 1rem;
        border: 1px solid rgba(18, 20, 22, 0.12);
        border-radius: 14px;
        padding: 0.85rem 1rem;
        background: rgba(255, 255, 255, 0.9);
      }

      .wealthmax .summary-title {
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.18em;
        color: #6a747f;
        margin: 0 0 0.4rem;
      }

      .wealthmax .summary-body {
        margin: 0;
        font-size: 0.9rem;
        color: #2b2f33;
      }

      .wealthmax .summary-empty {
        color: #7a848e;
      }

      .wealthmax .summary-error {
        margin-top: 0.5rem;
        color: #9b2d2d;
        font-size: 0.85rem;
      }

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

async function requestSummary(type, items, onUpdate) {
  onUpdate({ status: "loading", summary: "", error: "" });
  try {
    const response = await fetch(`${API_BASE}/api/wealth-summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, items }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data?.error || "Summary unavailable.");
    }
    if (data?.ok === false) {
      onUpdate({ status: "idle", summary: "", error: data?.error || "" });
      return;
    }
    onUpdate({ status: "success", summary: data?.summary || "", error: "" });
  } catch (error) {
    onUpdate({
      status: "error",
      summary: "",
      error: error?.message || "Summary unavailable.",
    });
  }
}

function SummaryPanel({ status, summary, error, emptyText }) {
  const isEmpty = !summary && status !== "loading";
  return (
    <div className="summary">
      <p className="summary-title">Quick take</p>
      <p className={`summary-body ${isEmpty ? "summary-empty" : ""}`}>
        {status === "loading" ? "Generating summary..." : summary || emptyText}
      </p>
      {error ? <div className="summary-error">{error}</div> : null}
    </div>
  );
}

function CryptoPage() {
  const [prices, setPrices] = useState({});
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [summaryState, setSummaryState] = useState({
    status: "idle",
    summary: "",
    error: "",
  });

  const fetchPrices = async () => {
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
      const items = COINS.map((coin) => ({
        name: coin.name,
        symbol: coin.symbol,
        price: data[coin.id]?.usd ?? null,
      }));
      requestSummary("crypto", items, setSummaryState);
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
          <button onClick={fetchPrices} disabled={status === "loading"}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {status === "error" && <p className="error">{error}</p>}
        <SummaryPanel
          status={summaryState.status}
          summary={summaryState.summary}
          error={summaryState.error}
          emptyText="Summary will appear after prices load."
        />
      </header>

      <main className="grid">
        {COINS.map((coin) => {
          const price = prices[coin.id]?.usd;
          return (
            <article key={coin.id} className="card">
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

function StocksPage() {
  const [quotes, setQuotes] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [tickers, setTickers] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [summaryState, setSummaryState] = useState({
    status: "idle",
    summary: "",
    error: "",
  });

  const fetchQuotes = async (symbols = tickers) => {
    if (symbols.length === 0) {
      setStatus("error");
      setError("Add at least one ticker to load prices.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/stocks?symbols=${encodeURIComponent(symbols.join(","))}`,
      );
      if (!response.ok) {
        const bodyText = await response.text();
        let detail = bodyText;
        try {
          const data = JSON.parse(bodyText || "{}");
          detail = data?.error || data?.message || detail;
        } catch {}
        throw new Error(detail || `HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setQuotes(data.data || []);
      setUpdatedAt(new Date());
      setStatus("success");
      const items = (data.data || []).map((quote) => ({
        symbol: quote.symbol,
        price: quote.price ?? null,
        changePercent: quote.changePercent ?? null,
      }));
      if (items.length) {
        requestSummary("stocks", items, setSummaryState);
      } else {
        setSummaryState({ status: "idle", summary: "", error: "" });
      }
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
          <button type="submit">Add</button>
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
          <button onClick={fetchQuotes} disabled={status === "loading"}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {status === "error" && <p className="error">{error}</p>}
        <SummaryPanel
          status={summaryState.status}
          summary={summaryState.summary}
          error={summaryState.error}
          emptyText="Add tickers to generate a summary."
        />
      </header>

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
            <article key={quote.symbol} className="card">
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

function MetalsPage() {
  const [rates, setRates] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [summaryState, setSummaryState] = useState({
    status: "idle",
    summary: "",
    error: "",
  });

  const fetchMetals = async () => {
    setStatus("loading");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/metals?symbols=${encodeURIComponent(
          METALS.map((metal) => metal.symbol).join(","),
        )}`,
      );
      if (!response.ok) {
        const bodyText = await response.text();
        let detail = bodyText;
        try {
          const data = JSON.parse(bodyText || "{}");
          detail = data?.error || data?.message || detail;
        } catch {}
        throw new Error(detail || `HTTP ${response.status}`);
      }
      const data = await response.json();
      if (data?.error) {
        throw new Error(data.error);
      }
      const results = METALS.map((metal) => {
        const match = (data.data || []).find(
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
      const items = results.map((metal) => ({
        name: metal.name,
        symbol: metal.code,
        price: metal.rate ?? null,
      }));
      requestSummary("metals", items, setSummaryState);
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
          <button onClick={fetchMetals} disabled={status === "loading"}>
            {status === "loading" ? "Refreshing..." : "Refresh prices"}
          </button>
          {updatedAt ? (
            <span className="timestamp">
              Updated {updatedAt.toLocaleTimeString()}
            </span>
          ) : (
            <span className="timestamp">Fetching first update...</span>
          )}
        </div>
        {status === "error" && <p className="error">{error}</p>}
        <SummaryPanel
          status={summaryState.status}
          summary={summaryState.summary}
          error={summaryState.error}
          emptyText="Summary will appear after prices load."
        />
      </header>

      <main className="grid">
        {rates.map((metal) => (
          <article key={metal.code} className="card">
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

export default function Wealthmax() {
  const [activeTab, setActiveTab] = useState("crypto");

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

        {activeTab === "crypto" && <CryptoPage />}
        {activeTab === "stocks" && <StocksPage />}
        {activeTab === "metals" && <MetalsPage />}
      </div>
    </div>
  );
}
