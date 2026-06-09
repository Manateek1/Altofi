import React from "react";
import {
  MarketingCard,
  PLAN_IDS,
  PRICING_PAGE_PLAN_IDS,
  RevealBlock,
  RoutedLink,
  getPlanDefinition,
  getPlanLabel,
  getPlanMarketingFeatures,
} from "../app/appSupport.jsx";

function PricingPage({
  onStartPro,
  isSignedIn,
  isPro,
  isPremier,
  isEnterprise,
  onRequireAuth,
  onContactSales,
  onNavigate,
}) {
  const isPaid = isPro || isPremier || isEnterprise;
  const showPricingDetails = false;
  const freeLabel = getPlanLabel(PLAN_IDS.FREE);
  const proLabel = getPlanLabel(PLAN_IDS.PRO);
  const premierLabel = getPlanLabel(PLAN_IDS.PREMIER);
  const enterpriseLabel = getPlanLabel(PLAN_IDS.ENTERPRISE);
  const primaryPlans = PRICING_PAGE_PLAN_IDS.map((planId) => {
    const plan = getPlanDefinition(planId);
    const action = (() => {
      if (planId === PLAN_IDS.FREE) return null;
      if (planId === PLAN_IDS.PRO) {
        return {
          label: isEnterprise ? `You're ${enterpriseLabel}` : isPremier ? `${premierLabel} included` : isPro ? `You're ${proLabel}` : isSignedIn ? `Upgrade to ${proLabel}` : "Sign in to upgrade",
          onClick: isSignedIn ? () => onStartPro(PLAN_IDS.PRO) : () => onRequireAuth(PLAN_IDS.PRO),
          disabled: isPaid,
        };
      }
      return {
        label: isEnterprise ? `You're ${enterpriseLabel}` : isPremier ? `You're ${premierLabel}` : isSignedIn ? `Upgrade to ${premierLabel}` : "Sign in to upgrade",
        onClick: isSignedIn ? () => onStartPro(PLAN_IDS.PREMIER) : () => onRequireAuth(PLAN_IDS.PREMIER),
        disabled: isPremier || isEnterprise,
      };
    })();

    return {
      id: plan.id,
      badge: plan.badge,
      price: plan.displayPrice,
      standardPrice: plan.standardPrice,
      note: plan.priceNote,
      title: plan.title,
      description: plan.description,
      features: getPlanMarketingFeatures(plan.id),
      action,
      accent: plan.accent,
    };
  });

  return (
    <div className="marketingPage marketingPagePricing">
      <RevealBlock className="marketingSection pricingPlansTop" delay={70}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Plans</div>
          <h1 className="marketingSectionTitle">Choose a plan.</h1>
          <p className="marketingSectionLead">
            Launch prices are shown beside estimated standard prices for rental analysis software.
          </p>
        </div>
        <div className="marketingPlans">
          {primaryPlans.map((plan, index) => (
            <RevealBlock
              key={plan.id}
              as="article"
              className={`marketingPlanCard marketingPlanCard-${plan.accent}`.trim()}
              delay={100 + (index * 40)}
            >
              <div className="marketingPlanTop">
                <span className="marketingPlanBadge">{plan.badge}</span>
                <div>
                  {plan.standardPrice ? <div className="marketingPlanStandard">{plan.standardPrice}</div> : null}
                  <div className="marketingPlanPrice">{plan.price}</div>
                </div>
              </div>
              <div className="marketingPlanNote">{plan.standardPrice ? "Launch discount" : plan.note} {plan.standardPrice ? `- ${plan.note}` : ""}</div>
              <h3 className="marketingPlanTitle">{plan.title}</h3>
              <p className="marketingPlanText">{plan.description}</p>
              <ul className="marketingFeatureList">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              {plan.action ? (
                <button
                  className="btn btnPrimary marketingPlanButton"
                  type="button"
                  onClick={plan.action.onClick}
                  disabled={plan.action.disabled}
                >
                  {plan.action.label}
                </button>
              ) : (
                <div className="marketingPlanSpacer" />
              )}
            </RevealBlock>
          ))}
        </div>
        <div className="legalMicrocopy">
          Paid plans renew monthly until canceled. Cancel anytime to stop the next payment; prior paid periods are not refundable except where required by law. Purchasing a subscription means agreeing to the{" "}
          <RoutedLink view="terms-and-conditions" onNavigate={onNavigate}>Terms and Conditions</RoutedLink>{" "}
          and{" "}
          <RoutedLink view="privacy-policy" onNavigate={onNavigate}>Privacy Policy</RoutedLink>.
        </div>
      </RevealBlock>

      {showPricingDetails && <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionGrid">
          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">How plans change</div>
            <h2 className="marketingSectionTitle">Upgrade when your workflow starts repeating.</h2>
            <p className="marketingSectionLead">
              {freeLabel} works for occasional checks. {proLabel} is the right fit for regular underwriting. {premierLabel} is for busier landlords who want fewer limits.
            </p>
          </div>
          <div className="marketingInfoGrid">
            <MarketingCard
              eyebrow={freeLabel}
              title="Enough for occasional deal checks"
              text="Use it when you want rent, cash flow, and a saved report without committing to a subscription."
            />
            <MarketingCard
              eyebrow={proLabel}
              title="Best fit for active small landlords"
              text="More runs, cleaner outputs, and a smoother workflow when you are making decisions every month."
              accent="accent"
            />
            <MarketingCard
              eyebrow={premierLabel}
              title="Useful when volume picks up"
              text="Use it when limits get in the way or multiple people need the reports."
              accent="soft"
            />
          </div>
        </div>
      </RevealBlock>}

      {showPricingDetails && <RevealBlock className="marketingCTA" delay={150}>
        <div>
          <div className="marketingSectionEyebrow">{enterpriseLabel}</div>
          <h2 className="marketingCTATitle">Need help rolling this out for a small team?</h2>
          <p className="marketingCTAText">
            {enterpriseLabel} stays available for larger organizations that need onboarding, SLAs, and tailored workflows.
          </p>
        </div>
        <div className="marketingActionRow marketingActionRowCompact">
          <button className="btn btnSecondary marketingSecondaryButton" type="button" onClick={onContactSales}>
            Contact sales
          </button>
        </div>
      </RevealBlock>}
    </div>
  );
}

export default PricingPage;
