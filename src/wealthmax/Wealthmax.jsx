import { useEffect, useMemo, useState } from "react";

const API_BASE =
  typeof window !== "undefined" && window.location.origin.includes("localhost")
    ? "https://rentmaxai.vercel.app"
    : "";

const METALS = [
  { symbol: "XAU", name: "Gold" },
  { symbol: "XAG", name: "Silver" },
];

function formatPrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "---";
  return `$${num.toLocaleString()}`;
}

function formatPct(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "---";
  return `${num.toFixed(2)}%`;
}

function WealthmaxStyles() {
  return (
    <style>{`
      .wealthmax {
        background: radial-gradient(circle at top, #f8f6f2 0%, #f1f3f5 55%, #eceff2 100%);
        border-radius: 18px;
        padding: 8px;
      }

      .wealthmax .app {
        max-width: 1100px;
        margin: 0 auto;
        padding: 3rem 1.5rem 4rem;
        color: #121416;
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
        background: rgba(255, 255, 255, 0.7);
        border-radius: 999px;
        padding: 0.35rem;
        box-shadow: 0 12px 22px -18px rgba(18, 20, 22, 0.5);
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
        font-size: clamp(2.5rem, 5vw, 3.6rem);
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

function usePrices() {
  const [assets, setAssets] = useState([]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = async () => {
    setStatus("loading");
    setError("");
    setWarning("");

    try {
      const response = await fetch(`${API_BASE}/api/prices`);
      if (!response.ok) {
        throw new Error("Price service is unavailable.");
      }
      const data = await response.json();
      setAssets(Array.isArray(data?.assets) ? data.assets : []);
      setUpdatedAt(new Date());
      if (Array.isArray(data?.errors) && data.errors.length) {
        setWarning(data.errors.join(" "));
      }
      setStatus("success");
    } catch (fetchError) {
      setStatus("error");
      setError(fetchError.message || "Unable to load prices.");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { assets, status, error, warning, updatedAt, refresh };
}

function CryptoPage({ assets, status, error, warning, updatedAt, onRefresh }) {
  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Live crypto snapshot</p>
        <h1>Crypto Prices</h1>
        <p className="subtitle">Live market prices in one view.</p>
        <div className="actions">
          <button onClick={onRefresh} disabled={status === "loading"}>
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
        {error ? <p className="error">{error}</p> : null}
        {warning && !error ? <p className="error">{warning}</p> : null}
      </header>

      <main className="grid">
        {assets.map((coin) => (
          <article key={coin.symbol} className="card">
            <div className="card-head">
              <div>
                <h2>{coin.name || coin.symbol}</h2>
                <p className="symbol">{coin.symbol}</p>
              </div>
              <span className="pill">USD</span>
            </div>
            <p className="price">{formatPrice(coin.price)}</p>
          </article>
        ))}
      </main>
    </div>
  );
}

function StocksPage({ assets, status, error, warning, updatedAt, onRefresh }) {
  const [tickers, setTickers] = useState([]);
  const [inputValue, setInputValue] = useState("");

  const stockMap = useMemo(() => {
    const map = new Map();
    assets.forEach((asset) => map.set(asset.symbol, asset));
    return map;
  }, [assets]);

  useEffect(() => {
    if (tickers.length === 0 && assets.length > 0) {
      setTickers(assets.map((asset) => asset.symbol));
    }
  }, [assets, tickers.length]);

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
  };

  const handleRemoveTicker = (symbol) => {
    setTickers((prev) => prev.filter((item) => item !== symbol));
  };

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">US equities snapshot</p>
        <h1>Stock Prices</h1>
        <p className="subtitle">
          Track the tickers included in Rentmax pricing.
        </p>
        <form className="ticker-form" onSubmit={handleAddTickers}>
          <input
            type="text"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Add tickers, e.g. AAPL, SPY"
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
          <button onClick={onRefresh} disabled={status === "loading"}>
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
        {error ? <p className="error">{error}</p> : null}
        {warning && !error ? <p className="error">{warning}</p> : null}
      </header>

      <main className="grid">
        {tickers.map((symbol) => {
          const quote = stockMap.get(symbol);
          const priceText = quote ? formatPrice(quote.price) : "---";
          const changeText = quote ? formatPct(quote.dayPct) : "---";
          const note = quote ? "" : "Not tracked in Rentmax prices.";

          return (
            <article key={symbol} className="card">
              <div className="card-head">
                <div>
                  <h2>{symbol}</h2>
                  <p className="symbol">US Equity</p>
                </div>
                <span className="pill">USD</span>
              </div>
              <p className="price">{priceText}</p>
              <p className="change">{changeText}</p>
              {note ? <p className="note">{note}</p> : null}
            </article>
          );
        })}
      </main>
    </div>
  );
}

function MetalsPage({ assets, status, error, warning, updatedAt, onRefresh }) {
  const metalMap = useMemo(() => {
    const map = new Map();
    assets.forEach((asset) => map.set(asset.symbol, asset));
    return map;
  }, [assets]);

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Precious metals snapshot</p>
        <h1>Metals Prices</h1>
        <p className="subtitle">Precious metals at a glance.</p>
        <div className="actions">
          <button onClick={onRefresh} disabled={status === "loading"}>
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
        {error ? <p className="error">{error}</p> : null}
        {warning && !error ? <p className="error">{warning}</p> : null}
      </header>

      <main className="grid">
        {METALS.map((metal) => {
          const match = metalMap.get(metal.symbol);
          return (
            <article key={metal.symbol} className="card">
              <div className="card-head">
                <div>
                  <h2>{metal.name}</h2>
                  <p className="symbol">{metal.symbol}</p>
                </div>
                <span className="pill">USD</span>
              </div>
              <p className="price">
                {match ? formatPrice(match.price) : "---"}
              </p>
            </article>
          );
        })}
      </main>
    </div>
  );
}

export default function Wealthmax() {
  const [activeTab, setActiveTab] = useState("crypto");
  const { assets, status, error, warning, updatedAt, refresh } = usePrices();

  const cryptoAssets = useMemo(
    () => assets.filter((asset) => asset.type === "crypto"),
    [assets]
  );
  const stockAssets = useMemo(
    () => assets.filter((asset) => asset.type === "stock"),
    [assets]
  );
  const metalAssets = useMemo(
    () => assets.filter((asset) => asset.type === "metal"),
    [assets]
  );

  const tabs = [
    {
      id: "crypto",
      label: "Crypto",
      content: (
        <CryptoPage
          assets={cryptoAssets}
          status={status}
          error={error}
          warning={warning}
          updatedAt={updatedAt}
          onRefresh={refresh}
        />
      ),
    },
    {
      id: "stocks",
      label: "Stocks",
      content: (
        <StocksPage
          assets={stockAssets}
          status={status}
          error={error}
          warning={warning}
          updatedAt={updatedAt}
          onRefresh={refresh}
        />
      ),
    },
    {
      id: "metals",
      label: "Metals",
      content: (
        <MetalsPage
          assets={metalAssets}
          status={status}
          error={error}
          warning={warning}
          updatedAt={updatedAt}
          onRefresh={refresh}
        />
      ),
    },
  ];

  const activeContent = tabs.find((tab) => tab.id === activeTab)?.content;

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
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>
        {activeContent}
      </div>
    </div>
  );
}
