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

  const apiKey = process.env.METALSDEV_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Missing Metals.dev API credentials" });
    return;
  }

  try {
    const url = `https://api.metals.dev/v1/latest?api_key=${apiKey}&currency=USD&unit=toz`;
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });

    const contentType = response.headers.get("content-type") || "";
    const bodyText = await response.text();

    if (!contentType.includes("application/json")) {
      res.status(502).json({
        error: "Unexpected response from Metals.dev",
        status: response.status,
        details: bodyText.slice(0, 200),
      });
      return;
    }

    const data = JSON.parse(bodyText);
    if (!response.ok || data?.error) {
      res.status(response.status || 502).json(data);
      return;
    }

    const rates =
      data.metals ||
      data.rates ||
      data.data ||
      data.metal_prices ||
      data.metalPrices ||
      {};

    const resolvePrice = (symbol: string) => {
      if (Array.isArray(rates)) {
        const match =
          rates.find((item) => item.symbol === symbol) ||
          rates.find((item) => item.metal === symbol);
        return match?.price ?? match?.value ?? null;
      }

      const keyMap: Record<string, string> = {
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

    res.json({
      data: results,
      availableKeys,
      meta: {
        status: response.status,
        hasRates: Boolean(availableKeys.length),
        rawKeys: Object.keys(data || {}).slice(0, 20),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || "Unknown error" });
  }
}
