import React from "react";
import {
  HOMEPAGE_COMPARISON_ROWS,
  HOMEPAGE_FAQS,
  HOMEPAGE_SEO_TOPICS,
  MarketingCard,
  MarketingMetricCard,
  RevealBlock,
  RoutedLink,
} from "../app/appSupport.jsx";

function ComparisonMark({ positive }) {
  return (
    <span
      className={`comparisonMark ${positive ? "isCheck" : "isX"}`}
      aria-label={positive ? "Included" : "Missing"}
    >
      {positive ? "✓" : "×"}
    </span>
  );
}

function Home({ onLaunchRentmax, onShowAuth, isSignedIn, showChecklist, checklistItems, onDismissChecklist, onNavigate }) {
  const onboardingComplete = checklistItems.every((item) => item.done);

  return (
    <div className="marketingPage marketingPageHome">
      <RevealBlock className="marketingHero marketingHeroHome" delay={40} startVisible>
        <div className="marketingHeroGrid">
          <div className="marketingHeroCopy">
            <div className="marketingKicker">Built for small landlords</div>
            <h1 className="marketingTitle">
              RentMax AI helps small landlords price rent and see cash flow.
            </h1>
            <p className="marketingMicrocopy">
              Compare local rent, monthly cash flow, and ROI in one calm workflow.
            </p>
            <div className="marketingActionRow">
              <button className="btn btnPrimary marketingHeroButton" type="button" onClick={onLaunchRentmax}>
                Start Analysis
              </button>
              {!isSignedIn ? (
                <button className="ghostBtn marketingGhostButton" type="button" onClick={onShowAuth}>
                  Log in / Sign up
                </button>
              ) : null}
            </div>
          </div>

          <aside className="marketingHeroAside marketingHeroVisual" aria-label="RentMax AI analysis preview">
            <div className="productPreview marketingHeroPreview">
              <div className="productPreviewTop">
                <div>
                  <div className="productPreviewTitle">Duplex underwriting</div>
                  <div className="productPreviewMeta">Rent, cash flow, ROI</div>
                </div>
                <span className="pillTag heroPreviewStatus">Saved</span>
              </div>
              <div className="productPreviewTabs">
                <span className="productPreviewTab active">Rent</span>
                <span className="productPreviewTab">Cash flow</span>
                <span className="productPreviewTab">ROI</span>
              </div>
              <div className="productPreviewPanel">
                <div className="productPreviewMetric">
                  <div>
                    <div className="productPreviewLabel">Recommended rent</div>
                    <div className="productPreviewMeta">Local band checked</div>
                  </div>
                  <div className="productPreviewValue">$2,450</div>
                </div>
                <div className="rentBandPreview">
                  <div className="rentBandPreviewRow">
                    <span>Low</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentLow" /></span>
                    <strong>$2.2k</strong>
                  </div>
                  <div className="rentBandPreviewRow">
                    <span>Target</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentTarget" /></span>
                    <strong>$2.45k</strong>
                  </div>
                  <div className="rentBandPreviewRow">
                    <span>High</span>
                    <span className="rentBandPreviewTrack"><span className="rentBandPreviewFill heroRentHigh" /></span>
                    <strong>$2.7k</strong>
                  </div>
                </div>
                <div className="heroPreviewChart" aria-hidden="true">
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                  <span className="heroPreviewBar" />
                </div>
              </div>
              <div className="productPreviewFooter">
                <span className="heroPreviewFooterNote">Monthly cash flow</span>
                <span className="heroPreviewDelta">+$425</span>
              </div>
            </div>
          </aside>
        </div>
      </RevealBlock>

      {showChecklist && !onboardingComplete ? (
        <RevealBlock className="marketingSection marketingChecklistSection" delay={90}>
          <div className="marketingSectionHeader marketingSectionHeaderInline">
            <div>
              <div className="marketingSectionEyebrow">Quick start</div>
              <h2 className="marketingSectionTitle">Start with one address and one rent decision.</h2>
            </div>
          </div>
          <div className="marketingChecklistGrid">
            {checklistItems.map((item) => (
              <div
                key={item.id}
                className={`marketingChecklistItem ${item.done ? "isDone" : ""}`.trim()}
              >
                <span className="marketingChecklistMark" aria-hidden="true">{item.done ? "Done" : "Next"}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </RevealBlock>
      ) : null}

      <RevealBlock className="marketingSection" delay={120}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">Platform workflow</div>
          <h2 className="marketingSectionTitle">From rent signal to portfolio decision.</h2>
          <p className="marketingSectionLead">
            RentMax keeps the core rental workflow compact: market-backed rent, operating assumptions, return metrics, saved reports, and portfolio context.
          </p>
        </div>
        <div className="marketingCardGrid marketingCardGridWide">
          <MarketingCard
            eyebrow="RentMax"
            title="Underwrite with the market in view"
            text="Compare rent bands, expenses, financing, and risk flags without switching tools."
            accent="accent"
          />
          <MarketingCard
            eyebrow="Reports"
            title="Save decisions as clean records"
            text="Keep property assumptions, outputs, notes, and exports organized for later review."
          />
          <MarketingCard
            eyebrow="WealthMax"
            title="Track holdings beside properties"
            text="Bring saved rentals and manual positions into one portfolio dashboard."
            accent="soft"
          />
          <MarketingCard
            eyebrow="Consistency"
            title="Move through one unified interface"
            text="RentMax and WealthMax now share navigation, actions, tabs, tables, and loading states."
          />
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingComparisonSection" delay={135}>
        <div className="marketingSectionHeader marketingSectionHeaderInline marketingComparisonHeader">
          <div>
            <div className="marketingSectionEyebrow">Comparison</div>
            <h2 className="marketingSectionTitle">RentMax vs older tools.</h2>
          </div>
          <p className="marketingSectionLead">
            Built for landlords who want faster rent calls, cleaner reports, and better margins.
          </p>
        </div>
        <div className="marketingComparisonTableWrap">
          <table className="marketingComparisonTable">
            <thead>
              <tr>
                <th scope="col">Capability</th>
                <th scope="col">Older tools</th>
                <th scope="col">RentMax AI</th>
              </tr>
            </thead>
            <tbody>
              {HOMEPAGE_COMPARISON_ROWS.map((row) => (
                <tr key={row.capability}>
                  <th scope="row">{row.capability}</th>
                  <td>
                    <span className="comparisonCell">
                      <ComparisonMark positive={false} />
                      <span>{row.older}</span>
                    </span>
                  </td>
                  <td className="comparisonRentMax">
                    <span className="comparisonCell">
                      <ComparisonMark positive />
                      <span>{row.rentmax}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingSeoSection" delay={142}>
        <div className="marketingSeoGrid">
          {HOMEPAGE_SEO_TOPICS.map((topic) => (
            <article className="marketingSeoCard" key={topic.title}>
              <h2 className="marketingSeoTitle">{topic.title}</h2>
              <p className="marketingSeoText">{topic.text}</p>
            </article>
          ))}
        </div>
        <nav className="marketingInternalLinks" aria-label="RentMax AI public pages">
          <RoutedLink className="marketingTextLink" view="rentmax" onNavigate={onNavigate}>Start a rental analysis</RoutedLink>
          <RoutedLink className="marketingTextLink" view="pricing" onNavigate={onNavigate}>Compare pricing</RoutedLink>
          <RoutedLink className="marketingTextLink" view="contact" onNavigate={onNavigate}>Contact support</RoutedLink>
        </nav>
      </RevealBlock>

      <RevealBlock className="marketingSection marketingFaqSection" delay={146}>
        <div className="marketingSectionHeader">
          <div className="marketingSectionEyebrow">FAQ</div>
          <h2 className="marketingSectionTitle">Rental analysis questions.</h2>
        </div>
        <div className="marketingFaqList">
          {HOMEPAGE_FAQS.map((item) => (
            <article className="marketingFaqItem" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </RevealBlock>

      <RevealBlock className="marketingSection" delay={150}>
        <div className="marketingSectionGrid marketingSectionGridReverse">
          <div className="marketingPanel">
            <div className="marketingPanelEyebrow">Decision model</div>
            <div className="marketingPanelValue">Edit once, read everywhere</div>
            <p className="marketingPanelText">
              Every assumption feeds the same live results, saved-report library, comparison charts, and WealthMax real-estate positions.
            </p>
            <div className="marketingPanelGrid">
              <MarketingMetricCard
                label="Inputs"
                value="Property + financing"
                detail="Core assumptions stay grouped and editable."
                tone="accent"
              />
              <MarketingMetricCard
                label="Outputs"
                value="Cash flow + ROI"
                detail="Important results stay visible while you work."
              />
              <MarketingMetricCard
                label="Portfolio"
                value="Holdings + reports"
                detail="Real estate and market assets share one view."
                tone="soft"
              />
            </div>
          </div>

          <div className="marketingSectionCopy">
            <div className="marketingSectionEyebrow">Why it matters</div>
            <h2 className="marketingSectionTitle">Less spreadsheet friction, more underwriting clarity.</h2>
            <p className="marketingSectionLead">
              The app is built for repeated rental decisions: quick enough for screening, structured enough for saved reports, and dense enough for portfolio review.
            </p>
            <div className="marketingInfoGrid">
              <MarketingCard
                eyebrow="Scan"
                title="Important numbers are easier to compare"
                text="Rent, cash flow, cap rate, DSCR, and cash invested sit in a consistent hierarchy."
              />
              <MarketingCard
                eyebrow="Act"
                title="Primary actions are predictable"
                text="Buttons, tabs, active states, and exports use one interaction pattern across modules."
              />
            </div>
          </div>
        </div>
      </RevealBlock>
    </div>
  );
}

export default Home;
