// vite.config.js
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const alpacaKey = env.ALPACA_KEY || process.env.ALPACA_KEY;
  const alpacaSecret = env.ALPACA_SECRET || process.env.ALPACA_SECRET;
  const metalsKey = env.METALSDEV_KEY || process.env.METALSDEV_KEY;
  const supabaseUrl =
    env.SUPABASE_URL ||
    process.env.SUPABASE_URL ||
    env.VITE_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    "";
  const supabaseAnonKey =
    env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";

  const sendJson = (res, status, payload) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(payload));
  };

  return {
    plugins: [
      react({
        fastRefresh: false, // disables eval-like HMR behavior
      }),
    ],
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(supabaseAnonKey),
    },
    base: "/", // required for SPA deep links so built assets resolve from the site root
    server: {
      port: 5173,
      strictPort: true,
      hmr: false, // disables hot reload eval in dev
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (!req.url) return next();
          const url = new URL(req.url, "http://localhost");

          if (url.pathname === "/api/stocks") {
            const symbolsParam = String(
              url.searchParams.get("symbols") || ""
            ).trim();
            if (!symbolsParam) {
              sendJson(res, 400, { error: "symbols query param is required" });
              return;
            }

            if (!alpacaKey || !alpacaSecret) {
              sendJson(res, 500, {
                error: "Missing Alpaca API credentials",
              });
              return;
            }

            const requestedSymbols = Array.from(
              new Set(
                symbolsParam
                  .split(",")
                  .map((symbol) => symbol.trim().toUpperCase())
                  .filter(Boolean)
              )
            );

            try {
              const snapshotUrl =
                "https://data.alpaca.markets/v2/stocks/snapshots" +
                `?symbols=${encodeURIComponent(requestedSymbols.join(","))}` +
                "&feed=iex";
              const response = await fetch(snapshotUrl, {
                headers: {
                  "APCA-API-KEY-ID": alpacaKey,
                  "APCA-API-SECRET-KEY": alpacaSecret,
                },
              });

              const contentType = response.headers.get("content-type") || "";
              const bodyText = await response.text();
              if (!contentType.includes("application/json")) {
                sendJson(res, 502, {
                  error: "Unexpected response from Alpaca",
                  details: bodyText.slice(0, 200),
                });
                return;
              }

              const data = JSON.parse(bodyText);
              if (!response.ok) {
                sendJson(res, response.status, data);
                return;
              }

              const missingSymbols = requestedSymbols.filter(
                (symbol) => !data?.[symbol]
              );
              let barsData = null;

              if (missingSymbols.length > 0) {
                const barsUrl =
                  "https://data.alpaca.markets/v2/stocks/bars" +
                  `?symbols=${encodeURIComponent(missingSymbols.join(","))}` +
                  "&timeframe=1Day&limit=2&feed=iex";
                const barsResponse = await fetch(barsUrl, {
                  headers: {
                    "APCA-API-KEY-ID": alpacaKey,
                    "APCA-API-SECRET-KEY": alpacaSecret,
                  },
                });
                if (barsResponse.ok) {
                  const barsContentType =
                    barsResponse.headers.get("content-type") || "";
                  if (barsContentType.includes("application/json")) {
                    barsData = await barsResponse.json();
                  }
                }
              }

              const results = requestedSymbols.map((symbol) => {
                const snapshot = data?.[symbol];
                const lastPrice =
                  snapshot?.latestTrade?.p ?? snapshot?.dailyBar?.c ?? null;
                const prevClose = snapshot?.prevDailyBar?.c ?? null;
                const bars = barsData?.bars?.[symbol] || [];
                const fallbackLast = bars.at(-1)?.c ?? null;
                const fallbackPrev = bars.length > 1 ? bars.at(-2)?.c : null;
                const finalLast = lastPrice ?? fallbackLast;
                const finalPrev = prevClose ?? fallbackPrev;
                const changePercent =
                  finalLast && finalPrev
                    ? ((finalLast - finalPrev) / finalPrev) * 100
                    : null;

                return {
                  symbol,
                  price: finalLast,
                  changePercent,
                  hasData: Boolean(snapshot || fallbackLast),
                };
              });

              sendJson(res, 200, { data: results });
            } catch (error) {
              sendJson(res, 500, {
                error: error?.message || "Unknown error",
              });
            }

            return;
          }

          if (url.pathname === "/api/metals") {
            const symbolsParam = String(
              url.searchParams.get("symbols") || ""
            ).trim();
            if (!symbolsParam) {
              sendJson(res, 400, { error: "symbols query param is required" });
              return;
            }

            if (!metalsKey) {
              sendJson(res, 500, {
                error: "Missing Metals.dev API credentials",
              });
              return;
            }

            const requestedSymbols = Array.from(
              new Set(
                symbolsParam
                  .split(",")
                  .map((symbol) => symbol.trim().toUpperCase())
                  .filter(Boolean)
              )
            );

            try {
              const url = `https://api.metals.dev/v1/latest?api_key=${metalsKey}&currency=USD&unit=toz`;
              const response = await fetch(url, {
                headers: { Accept: "application/json" },
              });

              const contentType = response.headers.get("content-type") || "";
              const bodyText = await response.text();
              if (!contentType.includes("application/json")) {
                sendJson(res, 502, {
                  error: "Unexpected response from Metals.dev",
                  status: response.status,
                  details: bodyText.slice(0, 200),
                });
                return;
              }

              const data = JSON.parse(bodyText);
              if (!response.ok || data?.error) {
                sendJson(res, response.status || 502, data);
                return;
              }

              const rates =
                data.metals ||
                data.rates ||
                data.data ||
                data.metal_prices ||
                data.metalPrices ||
                {};

              const resolvePrice = (symbol) => {
                if (Array.isArray(rates)) {
                  const match =
                    rates.find((item) => item.symbol === symbol) ||
                    rates.find((item) => item.metal === symbol);
                  return match?.price ?? match?.value ?? null;
                }

                const keyMap = {
                  XAU: "gold",
                  XAG: "silver",
                  XPT: "platinum",
                  XPD: "palladium",
                };

                const mappedKey = keyMap[symbol];
                return (
                  rates?.[symbol] ??
                  rates?.[symbol.toLowerCase()] ??
                  (mappedKey ? rates?.[mappedKey] : null)
                );
              };

              const results = requestedSymbols.map((symbol) => ({
                symbol,
                price: resolvePrice(symbol),
              }));

              const availableKeys = Array.isArray(rates)
                ? rates
                    .slice(0, 5)
                    .map((item) => item.symbol || item.metal)
                    .filter(Boolean)
                : rates && typeof rates === "object"
                ? Object.keys(rates).slice(0, 20)
                : [];

              sendJson(res, 200, {
                data: results,
                availableKeys,
                meta: {
                  status: response.status,
                  hasRates: Boolean(availableKeys.length),
                  rawKeys: Object.keys(data || {}).slice(0, 20),
                },
              });
            } catch (error) {
              sendJson(res, 500, {
                error: error?.message || "Unknown error",
              });
            }

            return;
          }

          next();
        });
      },
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
    build: {
      outDir: "dist", // ensures Vercel sees the output
      sourcemap: false,
      target: "es2017",
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/recharts")) {
              return "vendor-recharts";
            }
            return undefined;
          },
        },
      },
    },
  };
});
