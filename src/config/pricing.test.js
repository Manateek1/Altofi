import { describe, expect, it } from "vitest";
import {
  PLAN_IDS,
  getPlanDefinition,
  getPlanIdForStripePriceId,
  getPlanMarketingFeatures,
  getStripePriceId,
  getUsageLimit,
} from "./pricing.js";

describe("pricing config", () => {
  it("keeps display prices and usage limits in plan definitions", () => {
    expect(getPlanDefinition(PLAN_IDS.PRO)).toMatchObject({
      label: "Pro",
      displayPrice: "$4.99",
      standardPrice: "$19.99",
    });
    expect(getUsageLimit(PLAN_IDS.FREE, "exports")).toBe(10);
    expect(getUsageLimit(PLAN_IDS.FREE, "autofill")).toBe(5);
    expect(getUsageLimit(PLAN_IDS.PRO, "exports")).toBe(50);
    expect(getUsageLimit(PLAN_IDS.PRO, "autofill")).toBe(20);
    expect(getUsageLimit(PLAN_IDS.PREMIER, "exports")).toBe(Infinity);
  });

  it("renders feature copy from the same limits", () => {
    expect(getPlanMarketingFeatures(PLAN_IDS.FREE)).toContain("Up to 10 exports per month.");
    expect(getPlanMarketingFeatures(PLAN_IDS.PRO)).toContain("50 exports and 20 autofills per month.");
  });

  it("resolves Stripe price ids from configured env keys", () => {
    const env = {
      PRICE_ID: "price_legacy",
      PRICE_ID_PRO: "price_pro",
      PRICE_ID_PREMIER: "price_premier",
    };

    expect(getStripePriceId(PLAN_IDS.PRO, env)).toBe("price_pro");
    expect(getStripePriceId(PLAN_IDS.PREMIER, env)).toBe("price_premier");
    expect(getStripePriceId(PLAN_IDS.PRO, { PRICE_ID: "price_legacy" })).toBe("price_legacy");
  });

  it("maps Stripe price ids back to the same plan ids", () => {
    const env = {
      PRICE_ID_PRO: "price_pro",
      PRICE_ID_PREMIER: "price_premier",
    };

    expect(getPlanIdForStripePriceId("price_pro", env)).toBe(PLAN_IDS.PRO);
    expect(getPlanIdForStripePriceId("price_premier", env)).toBe(PLAN_IDS.PREMIER);
    expect(getPlanIdForStripePriceId("price_missing", env)).toBeNull();
  });
});

