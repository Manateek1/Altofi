import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { savingsFeatures } from '../data/features';

/**
 * Savings Account product page
 * Highlights high-yield savings, vaults, automatic savings, and growth tools
 */
export default function Savings() {
  return (
    <div className="page page-savings">
      <SEO
        title="AltoFi | Savings Account"
        description="Save smarter, earn more. Competitive APY, automatic savings rules, goal-based vaults, and no lock-up periods — all with AltoFi."
      />

      {/* Hero / Page Header */}
      <header className="page-header">
        <div className="container">
          <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Savings Account</span>
          <h1>Save Smarter, Earn More</h1>
          <p className="section-subtitle">
            A high-yield savings account with tools to automate your savings,
            track your goals, and earn competitive interest on every dollar.
          </p>
          <div className="hero-actions mt-8" style={{ marginTop: 'var(--space-8)' }}>
            <Button variant="primary" size="lg" to="/waitlist">
              Join the Waitlist
            </Button>
            <Button variant="secondary" size="lg" to="/personal">
              Explore Personal Banking
            </Button>
          </div>
        </div>
      </header>

      {/* Features Overview */}
      <Section id="savings-features">
        <SectionHeader
          badge="Features"
          title="A Savings Account That Works Harder"
          subtitle="Stop settling for savings accounts that earn next to nothing. AltoFi helps your money grow."
        />
        <FeatureGrid features={savingsFeatures} columns={3} />
      </Section>

      {/* Competitive APY */}
      <Section variant="alt" id="apy">
        <SectionHeader
          title="Competitive APY on Every Dollar"
          subtitle="Earn a rate that keeps up with (or beats) the competition."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📈</div>
            <h3 className="card-title">High-Yield Interest</h3>
            <p className="card-description">
              Your savings earn a competitive annual percentage yield — applied to
              your entire balance, not just part of it. Watch your money grow daily.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">💎</div>
            <h3 className="card-title">No Tiers, No Tricks</h3>
            <p className="card-description">
              The same competitive rate applies to your first dollar and your last.
              No tiered rates, no promotional periods that expire.
            </p>
          </div>
        </div>
        {/* APY Disclosure */}
        <div className="card card-flat mt-8" style={{ background: 'var(--color-bg)', marginTop: 'var(--space-8)' }}>
          <p className="card-description" style={{ fontSize: 'var(--text-xs)' }}>
            {/* TODO: Replace with actual APY once rates are finalized */}
            <strong>APY Disclosure:</strong> Annual Percentage Yield (APY) is variable and
            subject to change. The advertised APY is accurate as of the date displayed and
            may change before or after account opening. Fees could reduce earnings. APY
            details, including the current rate, will be provided at account opening. AltoFi
            is not a bank; savings would be held at an FDIC-insured partner bank, subject
            to applicable terms and regulatory requirements.
          </p>
        </div>
      </Section>

      {/* Automatic Savings */}
      <Section id="automatic-savings">
        <SectionHeader
          title="Save Automatically"
          subtitle="Set rules and let AltoFi move money into savings for you — effortlessly."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🤖</div>
            <h3 className="card-title">Round-Ups</h3>
            <p className="card-description">
              Round up every debit card purchase to the nearest dollar and save the
              difference. Small amounts add up fast.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📅</div>
            <h3 className="card-title">Scheduled Transfers</h3>
            <p className="card-description">
              Set up weekly, biweekly, or monthly automatic transfers from checking
              to savings. Set it once and forget it.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">💰</div>
            <h3 className="card-title">Paycheck Percentage</h3>
            <p className="card-description">
              Automatically save a percentage of every direct deposit. Choose 5%, 10%,
              or any custom amount that works for you.
            </p>
          </div>
        </div>
      </Section>

      {/* Savings Vaults */}
      <Section variant="alt" id="vaults">
        <SectionHeader
          title="Goal-Based Savings Vaults"
          subtitle="Create separate vaults for every goal and track your progress visually."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🎯</div>
            <h3 className="card-title">Separate Vaults</h3>
            <p className="card-description">
              Create named vaults for vacation, emergency fund, a new car, or anything
              else. Each vault has its own balance and progress bar.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📊</div>
            <h3 className="card-title">Visual Progress</h3>
            <p className="card-description">
              See how close you are to each goal with visual progress indicators.
              Celebrate milestones and stay motivated.
            </p>
          </div>
        </div>
      </Section>

      {/* Access & Protection */}
      <Section id="access-protection">
        <SectionHeader
          title="Your Money, Your Rules"
          subtitle="Access your savings anytime — no penalties, no lock-up periods."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔓</div>
            <h3 className="card-title">No Lock-Up Periods</h3>
            <p className="card-description">
              Withdraw from your savings anytime. Transfer to checking instantly
              with no fees or penalties. Your money is always accessible.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🛡️</div>
            <h3 className="card-title">Protected Savings</h3>
            <p className="card-description">
              Your deposits would be held at an FDIC-insured partner bank, providing
              protection up to the applicable limits, subject to regulatory approval.
            </p>
          </div>
        </div>
      </Section>

      {/* Regulatory Placeholder */}
      <Section size="sm" id="regulatory">
        <div className="card card-flat" style={{ background: 'var(--color-bg-alt)' }}>
          <h3 className="card-title" style={{ fontSize: 'var(--text-lg)' }}>Regulatory Information</h3>
          <p className="card-description" style={{ marginTop: 'var(--space-2)' }}>
            {/* TODO: Replace with actual regulatory disclosures from compliance team */}
            AltoFi is a financial technology company and is not a bank. If launched,
            deposit accounts would be provided through one or more FDIC-insured banking
            partners. FDIC insurance coverage is subject to applicable limits and
            requirements. Interest rates and APY are variable and subject to change at
            any time without notice. The information provided on this page is for
            illustrative purposes only and does not constitute an offer of banking services.
            All products and features described are subject to change and regulatory approval.
          </p>
          {/* TODO: Add links to partner bank disclosures */}
          {/* TODO: Add Regulation D / transfer limit disclosures if applicable */}
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="savings-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Start Saving Smarter
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist and be among the first to open an AltoFi
            high-yield savings account.
          </p>
          <Button variant="secondary" size="lg" to="/waitlist">
            Join the Waitlist
          </Button>
        </div>
      </Section>

      {/* Legal Notice */}
      <Section size="sm">
        <LegalNotice />
      </Section>
    </div>
  );
}
