import { beginRequest, sendError, sendSuccess } from "../server/request.js";

declare const process: {
  env: Record<string, string | undefined>;
};

export default async function handler(req: any, res: any) {
  const ctx = beginRequest(req, res, "metals");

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

  const apiKey = process.env.METALSDEV_KEY;
  if (!apiKey) {
    return sendError(res, ctx, 500, "CONFIG_METALS_KEY_MISSING", "Missing Metals.dev API credentials.");
  }

  try {
    const url = `https://api.metals.dev/v1/latest?api_key=${apiKey}&currency=USD&unit=toz`;
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });

    const contentType = response.headers.get("content-type") || "";
    const bodyText = await response.text();

    if (!contentType.includes("application/json")) {
      return sendError(
        res,
        ctx,
        502,
        "UPSTREAM_INVALID_RESPONSE",
        "Unexpected response from Metals.dev.",
        bodyText.slice(0, 200)
      );
    }

    const data = JSON.parse(bodyText);
    if (!response.ok || data?.error) {
      return sendError(
        res,
        ctx,
        response.status || 502,
        "UPSTREAM_METALS_ERROR",
        data?.error || "Metals.dev request failed.",
        data
      );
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

    return sendSuccess(res, ctx, {
      data: results,
      availableKeys,
      meta: {
        status: response.status,
        hasRates: Boolean(availableKeys.length),
        rawKeys: Object.keys(data || {}).slice(0, 20),
      },
    });
  } catch (error: any) {
    return sendError(
      res,
      ctx,
      500,
      "METALS_HANDLER_FAILED",
      "Unable to fetch metals data.",
      error?.message || "Unknown error"
    );
  }
}
