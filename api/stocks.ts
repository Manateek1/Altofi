import { beginRequest, sendError, sendSuccess } from "../server/request.js";

declare const process: {
  env: Record<string, string | undefined>;
};

async function fetchStockAssetNames(symbols: string[], apiKey: string, apiSecret: string) {
  // ⚡ Bolt Performance Optimization: Replace unbounded Promise.all with a
  // concurrency limiter (worker pool pattern). This prevents rate limit
  // exhaustion, socket timeouts, and memory spikes when fetching many symbols.
  const entries: [string, string][] = new Array(symbols.length);
  let i = 0;

  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (i < symbols.length) {
        const index = i++;
        const symbol = symbols[index];
        try {
          const response = await fetch(`https://paper-api.alpaca.markets/v2/assets/${encodeURIComponent(symbol)}`, {
            headers: {
              "APCA-API-KEY-ID": apiKey,
              "APCA-API-SECRET-KEY": apiSecret,
              Accept: "application/json",
            },
          });
          if (!response.ok) {
            entries[index] = [symbol, ""];
            continue;
          }
          const asset = await response.json();
          entries[index] = [symbol, String(asset?.name || "").trim()];
        } catch {
          entries[index] = [symbol, ""];
        }
      }
    })
  );

  return Object.fromEntries(entries.filter(([, name]) => name));
}

export default async function handler(req: any, res: any) {
  const ctx = beginRequest(req, res, "stocks");

  if (req.method !== "GET") {
    return sendError(res, ctx, 405, "METHOD_NOT_ALLOWED", "Method not allowed.");
  }

  const symbolsParam = String(req.query?.symbols ?? "").trim();
  if (!symbolsParam) {
    return sendError(res, ctx, 400, "MISSING_SYMBOLS", "symbols query param is required.");
  }

  const requestedSymbols = Array.from(
    new Set(
      symbolsParam
        .split(",")
        .map((symbol) => symbol.trim().toUpperCase())
        .filter(Boolean)
    )
  );

  const apiKey = process.env.ALPACA_KEY;
  const apiSecret = process.env.ALPACA_SECRET;

  if (!apiKey || !apiSecret) {
    return sendError(res, ctx, 500, "CONFIG_ALPACA_KEYS_MISSING", "Missing Alpaca API credentials.");
  }

  try {
    const snapshotUrl =
      "https://data.alpaca.markets/v2/stocks/snapshots" +
      `?symbols=${encodeURIComponent(requestedSymbols.join(","))}` +
      "&feed=iex";
    const response = await fetch(snapshotUrl, {
      headers: {
        "APCA-API-KEY-ID": apiKey,
        "APCA-API-SECRET-KEY": apiSecret,
      },
    });

    const contentType = response.headers.get("content-type") || "";
    const bodyText = await response.text();

    if (!contentType.includes("application/json")) {
      return sendError(
        res,
        ctx,
        502,
        "UPSTREAM_INVALID_RESPONSE",
        "Unexpected response from Alpaca.",
        bodyText.slice(0, 200)
      );
    }

    const data = JSON.parse(bodyText);
    if (!response.ok) {
      return sendError(
        res,
        ctx,
        response.status,
        "UPSTREAM_ALPACA_ERROR",
        data?.message || "Alpaca request failed.",
        data
      );
    }

    const missingSymbols = requestedSymbols.filter(
      (symbol) => !data?.[symbol]
    );
    let barsData: any = null;

    if (missingSymbols.length > 0) {
      const barsUrl =
        "https://data.alpaca.markets/v2/stocks/bars" +
        `?symbols=${encodeURIComponent(missingSymbols.join(","))}` +
        "&timeframe=1Day&limit=2&feed=iex";
      const barsResponse = await fetch(barsUrl, {
        headers: {
          "APCA-API-KEY-ID": apiKey,
          "APCA-API-SECRET-KEY": apiSecret,
        },
      });
      if (barsResponse.ok) {
        const barsContentType = barsResponse.headers.get("content-type") || "";
        if (barsContentType.includes("application/json")) {
          barsData = await barsResponse.json();
        }
      }
    }

    const assetNames = await fetchStockAssetNames(requestedSymbols, apiKey, apiSecret);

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
        finalLast && finalPrev ? ((finalLast - finalPrev) / finalPrev) * 100 : null;

      return {
        symbol,
        name: assetNames[symbol] || symbol,
        price: finalLast,
        changePercent,
        hasData: Boolean(snapshot || fallbackLast),
      };
    });

    return sendSuccess(res, ctx, { data: results });
  } catch (error: any) {
    return sendError(
      res,
      ctx,
      500,
      "STOCKS_HANDLER_FAILED",
      "Unable to fetch stock data.",
      error?.message || "Unknown error"
    );
  }
}
