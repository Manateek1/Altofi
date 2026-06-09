export const PLAN_IDS = Object.freeze({
  FREE: "free",
  PRO: "pro",
  PREMIER: "premier",
  ENTERPRISE: "enterprise",
});

export const PLAN_LOCAL_STORAGE_KEYS = Object.freeze({
  [PLAN_IDS.PRO]: "rentmax_pro",
  [PLAN_IDS.PREMIER]: "rentmax_premier",
  [PLAN_IDS.ENTERPRISE]: "rentmax_enterprise",
});


const unlimited = Infinity;

const PLAN_DEFINITIONS = Object.freeze({
  [PLAN_IDS.FREE]: Object.freeze({
    id: PLAN_IDS.FREE,
    label: "Free",
    title: "Free plan",
    badge: "Free",
    displayPrice: "Free",
    standardPrice: "",
    priceNote: "Start here",
    description: "For checking a few rental ideas.",
    accent: "default",
    limits: Object.freeze({
      exports: 10,
      autofill: 5,
    }),
    checkout: Object.freeze({
      enabled: false,
    }),
    stripe: Object.freeze({
      priceEnvKeys: Object.freeze([]),
    }),
    featureBullets(plan) {
      return [
        "Core underwriting inputs and performance snapshots.",
        "Reports saved to your workspace.",
        `Up to ${plan.limits.exports} exports per month.`,
        `Up to ${plan.limits.autofill} autofill runs per month.`,
      ];
    },
  }),
  [PLAN_IDS.PRO]: Object.freeze({
    id: PLAN_IDS.PRO,
    label: "Pro",
    title: "Pro",
    badge: "Most popular",
    displayPrice: "$4.99",
    standardPrice: "$19.99",
    priceNote: "Per month",
    description: "For small landlords who analyze rentals regularly.",
    accent: "accent",
    limits: Object.freeze({
      exports: 50,
      autofill: 20,
    }),
    checkout: Object.freeze({
      enabled: true,
    }),
    stripe: Object.freeze({
      priceEnvKeys: Object.freeze(["PRICE_ID_PRO", "PRICE_ID"]),
    }),
    featureBullets(plan) {
      return [
        `${plan.limits.exports} exports and ${plan.limits.autofill} autofills per month.`,
        "Saved report library.",
        "Clean PDF and CSV exports.",
        "Plain-English analysis summary.",
      ];
    },
  }),
  [PLAN_IDS.PREMIER]: Object.freeze({
    id: PLAN_IDS.PREMIER,
    label: "Premier",
    title: "Premier",
    badge: "Growing teams",
    displayPrice: "$9.99",
    standardPrice: "$29.99",
    priceNote: "Per month",
    description: "For higher-volume landlords or small teams.",
    accent: "soft",
    limits: Object.freeze({
      exports: unlimited,
      autofill: unlimited,
    }),
    checkout: Object.freeze({
      enabled: true,
    }),
    stripe: Object.freeze({
      priceEnvKeys: Object.freeze(["PRICE_ID_PREMIER"]),
    }),
    featureBullets() {
      return [
        "Unlimited exports across CSV, PDF, and JSON.",
        "Unlimited autofill for rental analyses.",
        "Team-friendly account controls.",
        "Priority support for report issues.",
      ];
    },
  }),
  [PLAN_IDS.ENTERPRISE]: Object.freeze({
    id: PLAN_IDS.ENTERPRISE,
    label: "Enterprise",
    title: "Enterprise",
    badge: "Enterprise",
    displayPrice: "Contact sales",
    standardPrice: "",
    priceNote: "Custom",
    description: "For larger organizations that need onboarding, SLAs, and tailored workflows.",
    accent: "soft",
    limits: Object.freeze({
      exports: unlimited,
      autofill: unlimited,
    }),
    checkout: Object.freeze({
      enabled: true,
    }),
    stripe: Object.freeze({
      priceEnvKeys: Object.freeze(["PRICE_ID_ENTERPRISE"]),
    }),
    featureBullets() {
      return [
        "Dedicated onboarding and rollout planning.",
        "Custom workflows and reporting support.",
        "SLA-backed support.",
        "Unlimited exports and autofills.",
      ];
    },
  }),
});

export const PRICING_PAGE_PLAN_IDS = Object.freeze([
  PLAN_IDS.FREE,
  PLAN_IDS.PRO,
  PLAN_IDS.PREMIER,
]);

export const CHECKOUT_PLAN_IDS = Object.freeze([
  PLAN_IDS.PRO,
  PLAN_IDS.PREMIER,
  PLAN_IDS.ENTERPRISE,
]);

export function normalizePlanId(planId, fallback = PLAN_IDS.FREE) {
  const normalized = String(planId || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(PLAN_DEFINITIONS, normalized) ? normalized : fallback;
}

export function getCheckoutPlanId(planId, fallback = PLAN_IDS.PRO) {
  const normalized = normalizePlanId(planId, fallback);
  return CHECKOUT_PLAN_IDS.includes(normalized) ? normalized : fallback;
}

export function getPlanDefinition(planId) {
  return PLAN_DEFINITIONS[normalizePlanId(planId)];
}

export function getPlanLabel(planId) {
  return getPlanDefinition(planId).label;
}

export function getEffectivePlanId({ isEnterprise = false, isPremier = false, isPro = false } = {}) {
  if (isEnterprise) {
    return PLAN_IDS.ENTERPRISE;
  }
  if (isPremier) {
    return PLAN_IDS.PREMIER;
  }
  if (isPro) {
    return PLAN_IDS.PRO;
  }
  return PLAN_IDS.FREE;
}

export function getUsageLimit(planId, field) {
  return getPlanDefinition(planId).limits[field];
}

export function planHasUnlimitedUsage(planId) {
  const limits = getPlanDefinition(planId).limits;
  return limits.exports === Infinity && limits.autofill === Infinity;
}

export function isPaidPlan(planId) {
  return normalizePlanId(planId) !== PLAN_IDS.FREE;
}

export function getPlanMarketingFeatures(planId) {
  const plan = getPlanDefinition(planId);
  return plan.featureBullets(plan);
}

export function getUpgradeAuthMessage(planId = PLAN_IDS.PRO) {
  return `Sign in to upgrade to ${getPlanLabel(getCheckoutPlanId(planId))}.`;
}

export function getStripePriceId(planId, env = {}) {
  const plan = getPlanDefinition(planId);
  const keys = plan.stripe?.priceEnvKeys || [];
  for (const key of keys) {
    const value = env?.[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

export function getPlanIdForStripePriceId(priceId, env = {}) {
  const normalizedPriceId = String(priceId || "").trim();
  if (!normalizedPriceId) {
    return null;
  }
  return CHECKOUT_PLAN_IDS.find((planId) => getStripePriceId(planId, env) === normalizedPriceId) || null;
}
