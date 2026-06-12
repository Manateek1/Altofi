import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { cardFeatures } from '../data/features';

/**
 * Cards product page
 * Showcases physical/virtual cards, controls, and digital wallet support
 */
export default function Cards() {
  return (
    <div className="page page-cards">
      <SEO
        title="AltoFi | Cards"
        description="Cards you control. Physical and virtual debit cards with instant freeze, spend limits, merchant controls, and digital wallet support."
      />

      {/* Hero / Page Header */}
      <header className="page-header">
        <div className="container">
          <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Cards</span>
          <h1>Cards You Control</h1>
          <p className="section-subtitle">
            Physical and virtual debit cards with real-time controls. Freeze, set
            limits, block merchants, and get instant notifications — all from the app.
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
      <Section id="card-features">
        <SectionHeader
          badge="Features"
          title="Modern Cards for Modern Life"
          subtitle="Your AltoFi card puts you in complete control of every transaction."
        />
        <FeatureGrid features={cardFeatures} columns={3} />
      </Section>

      {/* Physical & Virtual Cards */}
      <Section variant="alt" id="card-types">
        <SectionHeader
          title="Physical & Virtual Cards"
          subtitle="A beautiful physical card for in-store shopping and unlimited virtual cards for online purchases."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💳</div>
            <h3 className="card-title">Physical Debit Card</h3>
            <p className="card-description">
              A sleek, modern debit card with tap-to-pay technology. Accepted
              everywhere Visa is accepted, worldwide. Your card, your style.
            </p>
            {/* TODO: Add card design preview image */}
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔮</div>
            <h3 className="card-title">Virtual Cards</h3>
            <p className="card-description">
              Generate unlimited virtual card numbers for online shopping.
              Use a unique number for each merchant to protect your real card details.
            </p>
          </div>
        </div>
      </Section>

      {/* Card Controls Detail */}
      <Section id="card-controls">
        <SectionHeader
          title="Total Control, Real Time"
          subtitle="Manage every aspect of your card from the AltoFi app — instantly."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">❄️</div>
            <h3 className="card-title">Instant Freeze & Unfreeze</h3>
            <p className="card-description">
              Misplaced your card? Freeze it instantly from the app. Found it again?
              Unfreeze with a tap. No need to call anyone.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📊</div>
            <h3 className="card-title">Spending Limits</h3>
            <p className="card-description">
              Set daily, weekly, or monthly spending limits. Stay within your budget
              and get alerts before you reach your cap.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏪</div>
            <h3 className="card-title">Merchant Controls</h3>
            <p className="card-description">
              Allow or block specific merchant categories like gambling, ATM
              withdrawals, or international transactions. You decide where your card works.
            </p>
          </div>
        </div>

        {/* Advanced Controls */}
        <div className="feature-grid feature-grid-2 mt-8" style={{ marginTop: 'var(--space-8)' }}>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📍</div>
            <h3 className="card-title">Location-Based Controls</h3>
            <p className="card-description">
              Set your card to only work in specific regions or countries. Traveling?
              Enable international transactions with one tap.
            </p>
            {/* TODO: Integrate with geolocation services */}
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">⏰</div>
            <h3 className="card-title">Time-Based Controls</h3>
            <p className="card-description">
              Schedule your card to only work during certain hours. Perfect for
              business cards that should only be used during work hours.
            </p>
            {/* TODO: Build scheduling UI for card time restrictions */}
          </div>
        </div>
      </Section>

      {/* Digital Wallet */}
      <Section variant="alt" id="digital-wallet">
        <SectionHeader
          title="Digital Wallet Ready"
          subtitle="Add your AltoFi card to your favorite digital wallet for fast, contactless payments."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🍎</div>
            <h3 className="card-title">Apple Pay</h3>
            <p className="card-description">
              Add your AltoFi card to Apple Pay for secure, contactless payments with
              your iPhone, Apple Watch, iPad, and Mac.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🤖</div>
            <h3 className="card-title">Google Pay</h3>
            <p className="card-description">
              Use Google Pay for fast, secure payments on Android devices, in apps,
              and on the web. Tap and go, everywhere.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Samsung Pay</h3>
            <p className="card-description">
              Samsung Pay works at almost any payment terminal — even those that
              don't support contactless. Pay with confidence.
            </p>
          </div>
        </div>
      </Section>

      {/* Real-Time Notifications */}
      <Section id="notifications">
        <SectionHeader
          title="Know Every Transaction, Instantly"
          subtitle="Real-time push notifications for every purchase, with rich transaction details."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔔</div>
            <h3 className="card-title">Instant Alerts</h3>
            <p className="card-description">
              Get a push notification within seconds of every card transaction.
              See the amount, merchant name, and location immediately.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🛡️</div>
            <h3 className="card-title">Fraud Detection</h3>
            <p className="card-description">
              Suspicious transaction? Confirm or deny it right from the notification.
              If it's not you, freeze your card and report it instantly.
            </p>
            {/* TODO: Connect to fraud detection backend service */}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="cards-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Get a Card That Puts You in Control
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist and be the first to get an AltoFi debit card with
            real-time controls and instant notifications.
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
