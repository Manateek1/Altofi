import { beginRequest, sendError, sendSuccess } from "./_lib/request.js";

type AssetType = "crypto" | "stock" | "metal";

type Asset = {
  type: AssetType;
  symbol: string;
  name?: string;
  price: number;
  dayPct: number | null;
};

type Suggestion = {
  tier: string;
  item: string;
  reason: string;
};

type ApiResponse = {
  asOf: string;
  assets: Asset[];
  moodScore: number;
  suggestion: Suggestion;
  errors?: string[];
};

declare const process: {
  env: Record<string, string | undefined>;
};

const CACHE_TTL_MS = 60_000;
const alphaCache = new Map<
  string,
  { asset: Asset; cachedAt: number }
>();
const metalsCache: {
  assets?: Asset[];
  cachedAt?: number;
  previous?: Record<string, number>;
  previousDate?: string;
} = {};
const cryptoCache: {
  assets?: Asset[];
  cachedAt?: number;
} = {};


const TRACKED = {
  crypto: [
    { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
    { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  ],
  stocks: [
    { symbol: "SPY", name: "SPDR S&P 500 ETF" },
    { symbol: "AAPL", name: "Apple Inc." },
  ],
  metals: [
    { symbol: "XAU", name: "Gold" },
    { symbol: "XAG", name: "Silver" },
  ],
};

const TIER_ITEMS: Record<string, string[]> = {
  "$5 comfort": ["iced coffee", "a snack-sized chips", "gum + a drink"],
  "$15 small treat": ["a burrito", "a movie ticket", "a boba"],
  "$30 normal": ["a phone charger", "a gym accessory", "a basic hoodie tee"],
  "$60 nice": ["a hoodie", "a nice water bottle", "a new hat"],
  "$150 splurge": ["headphones", "a budget smartwatch", "a nice backpack"],
};

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickItemForDay(tier: string, asOfIso: string): string {
  const items = TIER_ITEMS[tier] ?? TIER_ITEMS["$30 normal"];
  const dayKey = asOfIso.slice(0, 10);
  const index = hashString(`${tier}-${dayKey}`) % items.length;
  return items[index];
}

function computeMoodScore(assets: Asset[]): number {
  const weights: Record<AssetType, number> = {
    crypto: 0.4,
    stock: 0.4,
    metal: 0.2,
  };

  const grouped: Record<AssetType, number[]> = {
    crypto: [],
    stock: [],
    metal: [],
  };

  for (const asset of assets) {
    if (asset.dayPct === null) continue;
    grouped[asset.type].push(asset.dayPct);
  }

  let weightedSum = 0;
  let weightTotal = 0;

  (Object.keys(grouped) as AssetType[]).forEach((type) => {
    const values = grouped[type];
    if (!values.length) return;
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    weightedSum += avg * weights[type];
    weightTotal += weights[type];
  });

  if (!weightTotal) return 0;
  return weightedSum / weightTotal;
}

function tierForScore(score: number): string {
  if (score <= -1.5) return "$5 comfort";
  if (score <= -0.5) return "$15 small treat";
  if (score < 0.5) return "$30 normal";
  if (score < 1.5) return "$60 nice";
  return "$150 splurge";
}

function buildReason(score: number): string {
  const formatted = `${score >= 0 ? "+" : ""}${score.toFixed(2)}%`;
  if (score > 0.5) {
    return `Risk-on day: avg change ${formatted}. Treat yourself.`;
  }
  if (score < -0.5) {
    return `Risk-off day: avg change ${formatted}. Keep it small and cozy.`;
  }
  return `Mixed day: avg change ${formatted}. Stay balanced.`;
}

function mockDayPct(symbol: string, dateKey: string): number {
  const hash = hashString(`${symbol}-${dateKey}`);
  const normalized = (hash % 200) / 100 - 1;
  return Number(normalized.toFixed(2));
}

async function fetchCrypto(): Promise<Asset[]> {
  if (cryptoCache.assets && cryptoCache.cachedAt) {
    if (Date.now() - cryptoCache.cachedAt < CACHE_TTL_MS) {
      return cryptoCache.assets;
    }
  }

  const ids = TRACKED.crypto.map((item) => item.id).join(",");
  const url =
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}` +
    "&vs_currencies=usd&include_24hr_change=true";
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("CoinGecko request failed");
  }
  const data = await response.json();
  const assets = TRACKED.crypto.map((item) => {
  const assets: Asset[] = TRACKED.crypto.map((item) => {
    const entry = data[item.id];
    return {
      type: "crypto",
      symbol: item.symbol,
      name: item.name,
      price: Number(entry?.usd ?? 0),
      dayPct: entry?.usd_24h_change ?? null,
    };
  });

  cryptoCache.assets = assets;
  cryptoCache.cachedAt = Date.now();
  return assets;
}

function pickLatestSeriesKeys(
  series: Record<string, { ["4. close"]?: string }>
): [string, string] | null {
  const dates = Object.keys(series).sort((a, b) => (a > b ? -1 : 1));
  if (dates.length < 2) return null;
  return [dates[0], dates[1]];
}

async function fetchStock(
  symbol: string,
  name: string,
  apiKey?: string,
  asOfIso?: string
): Promise<Asset> {
  const cached = alphaCache.get(symbol);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.asset;
  }
  if (!apiKey) {
    const mockPct = mockDayPct(symbol, asOfIso?.slice(0, 10) ?? "no-key");
    const asset: Asset = {
      type: "stock",
      symbol,
      name: `${name} (mocked)`,
      price: 0,
      dayPct: mockPct,
    };
    return asset;
  }
  const url =
    "https://www.alphavantage.co/query?function=TIME_SERIES_DAILY_ADJUSTED" +
    `&symbol=${symbol}&apikey=${apiKey}`;
  const response = await fetch(url);
  const data = await response.json();
  if (data["Error Message"] || data.Note || !data["Time Series (Daily)"]) {
    const mockPct = mockDayPct(symbol, asOfIso?.slice(0, 10) ?? "rate-limit");
    const asset: Asset = {
      type: "stock",
      symbol,
      name: `${name} (mocked)`,
      price: 0,
      dayPct: mockPct,
    };
    return asset;
  }
  const series = data["Time Series (Daily)"] as Record<
    string,
    { ["4. close"]?: string }
  >;
  const latestKeys = pickLatestSeriesKeys(series);
  if (!latestKeys) {
    const mockPct = mockDayPct(symbol, asOfIso?.slice(0, 10) ?? "no-data");
    const asset: Asset = {
      type: "stock",
      symbol,
      name: `${name} (mocked)`,
      price: 0,
      dayPct: mockPct,
    };
    return asset;
  }
  const [latest, previous] = latestKeys;
  const latestClose = Number(series[latest]?.["4. close"]);
  const previousClose = Number(series[previous]?.["4. close"]);
  const dayPct = previousClose
    ? ((latestClose - previousClose) / previousClose) * 100
    : null;
  const asset: Asset = {
    type: "stock",
    symbol,
    name,
    price: latestClose,
    dayPct,
  };
  alphaCache.set(symbol, { asset, cachedAt: Date.now() });
  return asset;
}

async function fetchStocks(asOfIso: string, errors: string[]): Promise<Asset[]> {
  const apiKey = process.env.ALPHAVANTAGE_API_KEY;
  const results: Asset[] = new Array(TRACKED.stocks.length);
  let i = 0;

  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (i < TRACKED.stocks.length) {
        const index = i++;
        const stock = TRACKED.stocks[index];
        try {
          const asset = await fetchStock(stock.symbol, stock.name, apiKey, asOfIso);
          if (asset.name?.includes("(mocked)")) {
            errors.push(`Alpha Vantage unavailable for ${stock.symbol}; using mocked change.`);
          }
          results[index] = asset;
        } catch (error) {
          errors.push(`Alpha Vantage error for ${stock.symbol}.`);
          results[index] = {
            type: "stock",
            symbol: stock.symbol,
            name: `${stock.name} (mocked)`,
            price: 0,
            dayPct: mockDayPct(stock.symbol, asOfIso.slice(0, 10)),
          };
        }
      }
    })
  );

  return results;
}

function extractMetalsFromTimeseries(
  payload: {
    rates?: Record<string, Record<string, number>>;
    success?: boolean;
  },
  errors: string[]
): Asset[] | null {
  if (!payload?.rates || !payload.success) return null;
  const dates = Object.keys(payload.rates).sort((a, b) => (a > b ? -1 : 1));
  if (dates.length < 2) return null;
  const latest = dates[0];
  const previous = dates[1];
  return TRACKED.metals.map((metal) => {
    const latestPrice = payload.rates?.[latest]?.[metal.symbol];
    const prevPrice = payload.rates?.[previous]?.[metal.symbol];
    const dayPct =
      prevPrice && latestPrice
        ? ((latestPrice - prevPrice) / prevPrice) * 100
        : null;
    if (dayPct === null) {
      errors.push(`Metals API missing previous close for ${metal.symbol}.`);
    }
    const asset: Asset = {
      type: "metal",
      symbol: metal.symbol,
      name: metal.name,
      price: latestPrice ?? 0,
      dayPct,
    };
    return asset;
  });
}

async function fetchMetals(asOfIso: string, errors: string[]): Promise<Asset[]> {
  const apiKey = process.env.METALS_API_KEY;
  if (!apiKey) {
    errors.push("Missing METALS_API_KEY; metals prices unavailable.");
    return TRACKED.metals.map((metal) => {
      const asset: Asset = {
        type: "metal",
        symbol: metal.symbol,
        name: metal.name,
        price: 0,
        dayPct: null,
      };
      return asset;
    });
  }

  if (metalsCache.assets && metalsCache.cachedAt) {
    if (Date.now() - metalsCache.cachedAt < CACHE_TTL_MS) {
      return metalsCache.assets;
    }
  }

  const endDate = toIsoDate(new Date(asOfIso));
  const startDate = toIsoDate(new Date(Date.parse(asOfIso) - 2 * 86400000));
  const symbols = TRACKED.metals.map((item) => item.symbol).join(",");
  const url =
    "https://metals-api.com/api/timeseries" +
    `?access_key=${apiKey}&start_date=${startDate}&end_date=${endDate}` +
    `&base=USD&symbols=${symbols}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    const assets = extractMetalsFromTimeseries(data, errors);
    if (assets) {
      metalsCache.assets = assets;
      metalsCache.cachedAt = Date.now();
      return assets;
    }
  } catch (error) {
    errors.push("Metals API timeseries unavailable; using fallback.");
  }

  try {
    const latestUrl =
      "https://metals-api.com/api/latest" +
      `?access_key=${apiKey}&base=USD&symbols=${symbols}`;
    const response = await fetch(latestUrl);
    const data = await response.json();
    const dateKey = data?.date ?? asOfIso.slice(0, 10);
    const latestRates = data?.rates ?? {};
    const assets = TRACKED.metals.map((metal) => {
      const price = latestRates[metal.symbol];
      const previous = metalsCache.previous?.[metal.symbol];
      const dayPct =
        previous && price ? ((price - previous) / previous) * 100 : null;
      if (dayPct === null) {
        errors.push(
          `Metals fallback missing previous price for ${metal.symbol}.`
        );
      }
      const asset: Asset = {
        type: "metal",
        symbol: metal.symbol,
        name: metal.name,
        price: price ?? 0,
        dayPct,
      };
      return asset;
    });
    if (dateKey !== metalsCache.previousDate) {
      metalsCache.previous = Object.fromEntries(
        TRACKED.metals.map((metal) => [metal.symbol, latestRates[metal.symbol]])
      );
      metalsCache.previousDate = dateKey;
    }
    metalsCache.assets = assets;
    metalsCache.cachedAt = Date.now();
    return assets;
  } catch (error) {
    errors.push("Metals API unavailable; metals data skipped.");
    return TRACKED.metals.map((metal) => {
      const asset: Asset = {
        type: "metal",
        symbol: metal.symbol,
        name: metal.name,
        price: 0,
        dayPct: null,
      };
      return asset;
    });
  }
}

export default async function handler(req: any, res: any) {
  const ctx = beginRequest(req, res, "prices");

  if (req.method !== "GET") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  const asOf = new Date().toISOString();
  const errors: string[] = [];

  const [cryptoAssets, stockAssets, metalAssets] = await Promise.all([
    fetchCrypto().catch(() => {
      errors.push("CoinGecko request failed; crypto data skipped.");
      return [] as Asset[];
    }),
    fetchStocks(asOf, errors),
    fetchMetals(asOf, errors),
  ]);

  const assets = [...cryptoAssets, ...stockAssets, ...metalAssets];
  const moodScore = computeMoodScore(assets);
  const tier = tierForScore(moodScore);
  const suggestion: Suggestion = {
    tier,
    item: pickItemForDay(tier, asOf),
    reason: buildReason(moodScore),
  };

  const response: ApiResponse = {
    asOf,
    assets,
    moodScore,
    suggestion,
  };
  if (errors.length) response.errors = errors;

  return sendSuccess(res, ctx, response);
}
