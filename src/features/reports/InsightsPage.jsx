import React from "react";
import { MarketingCard, MarketingMetricCard, RevealBlock } from "../../app/appSupport.jsx";

function InsightsPage({ onLaunchRentmax, onViewPricing }) {
  return (
    <div className="marketingPage">
      <RevealBlock className="marketingHero marketingHeroCompact" delay={40} startVisible>
        <div className="marketingHeroGrid">
          <div className="marketingHeroCopy">
            <div className="marketingKicker">Insights</div>
            <h1 className="marketingTitle">See where rents are moving before you list, renew, or buy.</h1>
            <p className="marketingLead">
              Track rent momentum, pricing gaps, vacancy pressure, and yield risk without getting buried in noisy market data.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
                Start Analysis
              </button>
              <button className="btn btnSecondary marketingSecondaryButton" type="button" onClick={onViewPricing}>
                View Pricing
              </button>
            </div>
          </div>

          <div className="marketingHeroAside">
            <MarketingMetricCard
              label="Rent momentum"
              value="Neighborhood shifts"
              detail="See where rents are firming up or cooling off."
              tone="accent"
            />
            <MarketingMetricCard
              label="Vacancy pressure"
              value="Supply signal"
              detail="Spot softer pockets before they drag your assumptions."
            />
            <MarketingMetricCard
              label="Pricing gap"
              value="Comp check"
              detail="Know when your target sits above or below the market."
              tone="soft"
            />
          </div>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={80}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Signals that matter</div>
          <h2 className="marketingSectionTitle">A cleaner market read for real rental decisions.</h2>
          <p className="marketingSectionLead">
            Instead of crowding every signal into one place, Insights keeps the most useful landlord signals in clear blocks you can scan quickly.
          </p>
        </div>
        <div className="marketingCardGrid marketingCardGridWide">
          <MarketingCard
            eyebrow="Rent momentum"
            title="Watch where rents are drifting"
            text="See month-over-month movement and focus on the submarkets that are actually changing."
            accent="accent"
          />
          <MarketingCard
            eyebrow="Comp gap"
            title="Check your rent against nearby listings"
            text="Compare your target against verified comps before you lock in a number."
          />
          <MarketingCard
            eyebrow="Vacancy pressure"
            title="Catch softer pockets early"
            text="Watch when availability starts climbing so you can price more carefully."
            accent="soft"
          />
          <MarketingCard
            eyebrow="Yield guardrail"
            title="See when returns start thinning out"
            text="Pair market shifts with return pressure so a deal does not look better than it is."
          />
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionGrid">
          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">How to use it</div>
            <h2 className="marketingSectionTitle">Turn a market signal into a pricing decision faster.</h2>
            <p className="marketingSectionLead">
              Use Insights to decide when to lean into rent, when to stay conservative, and when a neighborhood deserves a harder second look.
            </p>
            <div className="marketingChecklist">
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">1</span>
                <p>Check rent movement and vacancy before setting the target rent.</p>
              </div>
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">2</span>
                <p>Compare your assumption to local comps and see whether it is stretching.</p>
              </div>
              <div className="marketingChecklistRow">
                <span className="marketingChecklistNumber">3</span>
                <p>Move into underwriting with a clearer view of rent quality and risk.</p>
              </div>
            </div>
          </div>

          <div className="marketingInfoGrid">
            <MarketingCard
              eyebrow="Pricing"
              title="Raise rent with more confidence"
              text="Push when demand is firm and comps support the move."
              accent="accent"
            />
            <MarketingCard
              eyebrow="Renewals"
              title="Know when to stay disciplined"
              text="Back off when vacancy pressure or pricing gaps tell a different story."
            />
            <MarketingCard
              eyebrow="Acquisitions"
              title="Screen neighborhoods faster"
              text="Spot weak rent support before you spend time underwriting the wrong deal."
              accent="soft"
            />
          </div>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingCTA" delay={150}>
        <div>
          <div className="marketingSectionEyebrow">From signal to action</div>
          <h2 className="marketingCTATitle">Use the market read, then underwrite the deal.</h2>
          <p className="marketingCTAText">
            Insights gives you the market context. RentMax AI turns that context into rent, cash flow, and returns.
          </p>
        </div>
        <div className="marketingActionRow marketingActionRowCompact">
          <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
            Start Analysis
          </button>
        </div>
      </RevealBlock>
    </div>
  );
}

export default InsightsPage;
