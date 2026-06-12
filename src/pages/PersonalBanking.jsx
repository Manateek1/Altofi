import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { personalFeatures } from '../data/features';

/**
 * Personal Banking product page
 * Highlights everyday banking features for individual customers
 */
export default function PersonalBanking() {
  return (
    <div className="page page-personal-banking">
      <SEO
        title="AltoFi | Personal Banking"
        description="Banking built around you. Fee-free checking, high-yield savings, smart cards, and budgeting tools — all in one modern platform."
      />

      {/* Hero / Page Header */}
      <header className="page-header">
        <div className="container">
          <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Personal Banking</span>
          <h1>Banking Built Around You</h1>
          <p className="section-subtitle">
            Everyday banking made simple. Manage your money with fee-free accounts,
            smart budgeting tools, and a beautifully designed mobile experience.
          </p>
          <div className="hero-actions mt-8" style={{ marginTop: 'var(--space-8)' }}>
            <Button variant="primary" size="lg" to="/waitlist">
              Join the Waitlist
            </Button>
            <Button variant="secondary" size="lg" to="/pricing">
              View Pricing
            </Button>
          </div>
        </div>
      </header>

      {/* Features Overview */}
      <Section id="personal-features">
        <SectionHeader
          badge="What You Get"
          title="Everything You Need, Nothing You Don't"
          subtitle="AltoFi Personal gives you a complete set of banking tools designed for how you actually manage money."
        />
        <FeatureGrid features={personalFeatures} columns={3} />
      </Section>

      {/* Checking Overview */}
      <Section variant="alt" id="checking-overview">
        <SectionHeader
          title="Fee-Free Checking"
          subtitle="A checking account that works for you — no monthly fees, no minimum balance, and early direct deposit."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">✅</div>
            <h3 className="card-title">No Hidden Fees</h3>
            <p className="card-description">
              No monthly maintenance fees, no minimum balance requirements, and no
              overdraft charges. Keep more of your money.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">⚡</div>
            <h3 className="card-title">Early Direct Deposit</h3>
            <p className="card-description">
              Get your paycheck up to 2 days early when you set up direct deposit.
              No more waiting for payday.
            </p>
          </div>
        </div>
        <div className="text-center mt-8" style={{ marginTop: 'var(--space-8)' }}>
          <Button variant="outline" to="/checking">
            Learn More About Checking →
          </Button>
        </div>
      </Section>

      {/* Savings Overview */}
      <Section id="savings-overview">
        <SectionHeader
          title="High-Yield Savings"
          subtitle="Put your money to work with competitive rates and automated savings tools."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📈</div>
            <h3 className="card-title">Competitive APY</h3>
            <p className="card-description">
              Earn a competitive annual percentage yield on every dollar. Your savings
              grow while you sleep.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🎯</div>
            <h3 className="card-title">Savings Vaults</h3>
            <p className="card-description">
              Create separate vaults for different goals — vacation, emergency fund,
              or a big purchase. Track progress visually.
            </p>
          </div>
        </div>
        <div className="text-center mt-8" style={{ marginTop: 'var(--space-8)' }}>
          <Button variant="outline" to="/savings">
            Learn More About Savings →
          </Button>
        </div>
      </Section>

      {/* Cards Overview */}
      <Section variant="alt" id="cards-overview">
        <SectionHeader
          title="Cards You Control"
          subtitle="Physical and virtual debit cards with real-time controls at your fingertips."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💳</div>
            <h3 className="card-title">Physical & Virtual Cards</h3>
            <p className="card-description">
              Get a sleek physical debit card and create unlimited virtual cards
              for secure online shopping.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">❄️</div>
            <h3 className="card-title">Instant Controls</h3>
            <p className="card-description">
              Freeze your card, set spending limits, and block merchant categories
              — all from the app in real time.
            </p>
          </div>
        </div>
        <div className="text-center mt-8" style={{ marginTop: 'var(--space-8)' }}>
          <Button variant="outline" to="/cards">
            Learn More About Cards →
          </Button>
        </div>
      </Section>

      {/* Transfers */}
      <Section id="transfers">
        <SectionHeader
          title="Easy Transfers & Payments"
          subtitle="Send money to friends, pay bills, or move funds between accounts — all in seconds."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">👥</div>
            <h3 className="card-title">Peer-to-Peer</h3>
            <p className="card-description">
              Send money instantly to anyone with an AltoFi account. No fees, no delays.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">💸</div>
            <h3 className="card-title">Bill Pay</h3>
            <p className="card-description">
              Pay any bill from your account. Set up recurring payments so you never miss a due date.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔄</div>
            <h3 className="card-title">Account Transfers</h3>
            <p className="card-description">
              Move money between your checking and savings instantly. Schedule automatic transfers.
            </p>
          </div>
        </div>
        <div className="text-center mt-8" style={{ marginTop: 'var(--space-8)' }}>
          <Button variant="outline" to="/payments">
            Explore Payments →
          </Button>
        </div>
      </Section>

      {/* Budgeting & Insights */}
      <Section variant="alt" id="budgeting">
        <SectionHeader
          title="Budgeting & Spending Insights"
          subtitle="Understand where your money goes with automatic categorization, trends, and smart alerts."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📊</div>
            <h3 className="card-title">Automatic Categorization</h3>
            <p className="card-description">
              Every transaction is automatically categorized so you can see your
              spending patterns at a glance.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📉</div>
            <h3 className="card-title">Spending Trends</h3>
            <p className="card-description">
              Visual charts show how your spending changes over time. Spot habits
              and make smarter decisions.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔔</div>
            <h3 className="card-title">Smart Alerts</h3>
            <p className="card-description">
              Get notified when you're approaching a budget limit, when a large
              transaction hits, or when a subscription renews.
            </p>
          </div>
        </div>
      </Section>

      {/* Mobile Banking */}
      <Section id="mobile-banking">
        <SectionHeader
          title="Banking From Anywhere"
          subtitle="A beautifully designed mobile app that puts your entire financial life in your pocket."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Mobile-First Design</h3>
            <p className="card-description">
              Designed from the ground up for mobile. Deposit checks, send money,
              manage cards, and track spending — all from your phone.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔐</div>
            <h3 className="card-title">Biometric Security</h3>
            <p className="card-description">
              Sign in with Face ID, Touch ID, or fingerprint. Your account stays
              secure without the hassle of passwords.
            </p>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="personal-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Ready to Bank Smarter?
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist for AltoFi Personal and be among the first to
            experience modern, fee-free banking.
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
