declare const process: {
  env: Record<string, string | undefined>;
};

export default async function handler(req: any, res: any) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const symbolsParam = String(req.query?.symbols ?? "").trim();
  if (!symbolsParam) {
    res.status(400).json({ error: "symbols query param is required" });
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

  const apiKey = process.env.ALPACA_KEY;
  const apiSecret = process.env.ALPACA_SECRET;

  if (!apiKey || !apiSecret) {
    res.status(500).json({ error: "Missing Alpaca API credentials" });
    return;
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
      res.status(502).json({
        error: "Unexpected response from Alpaca",
        details: bodyText.slice(0, 200),
      });
      return;
    }

    const data = JSON.parse(bodyText);
    if (!response.ok) {
      res.status(response.status).json(data);
      return;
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
        price: finalLast,
        changePercent,
        hasData: Boolean(snapshot || fallbackLast),
      };
    });

    res.json({ data: results });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Unknown error" });
  }
}
