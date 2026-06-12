import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { paymentFeatures } from '../data/features';

/**
 * Payments product page
 * Covers all payment types: ACH, wire, bill pay, P2P, business payments, and API
 */
export default function Payments() {
  return (
    <div className="page page-payments">
      <SEO
        title="AltoFi | Payments"
        description="Move money your way. ACH transfers, wire transfers, bill pay, peer-to-peer payments, and a developer API — all from AltoFi."
      />

      {/* Hero / Page Header */}
      <header className="page-header">
        <div className="container">
          <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Payments</span>
          <h1>Move Money Your Way</h1>
          <p className="section-subtitle">
            Send, receive, and schedule payments with ease. Whether it's paying a
            friend, settling a bill, or wiring funds internationally — AltoFi has you covered.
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
      <Section id="payment-features">
        <SectionHeader
          badge="Payment Options"
          title="Every Way to Move Money"
          subtitle="From everyday transfers to business payroll, AltoFi supports the payment types you need."
        />
        <FeatureGrid features={paymentFeatures} columns={3} />
      </Section>

      {/* ACH Transfers */}
      <Section variant="alt" id="ach">
        <SectionHeader
          title="ACH Transfers"
          subtitle="The backbone of US banking — send and receive money between any US bank account."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏦</div>
            <h3 className="card-title">Standard ACH</h3>
            <p className="card-description">
              Send or receive funds via ACH with typical 1–3 business day settlement.
              Free for incoming transfers and outgoing to linked accounts.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">⚡</div>
            <h3 className="card-title">Same-Day ACH</h3>
            <p className="card-description">
              Need it faster? Same-day ACH gets your money there by end of business day.
              Available for a small fee on eligible transfers.
            </p>
            {/* TODO: Display actual same-day ACH fee when finalized */}
          </div>
        </div>
      </Section>

      {/* Wire Transfers */}
      <Section id="wire">
        <SectionHeader
          title="Wire Transfers"
          subtitle="When speed matters, domestic and international wire transfers deliver."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🇺🇸</div>
            <h3 className="card-title">Domestic Wires</h3>
            <p className="card-description">
              Send domestic wire transfers for same-day delivery. Ideal for real
              estate closings, large purchases, and urgent business payments.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🌍</div>
            <h3 className="card-title">International Wires</h3>
            <p className="card-description">
              Send money internationally with competitive exchange rates and transparent
              fees. Track your wire's status in real time.
            </p>
            {/* TODO: Integrate with FX rate provider for live rates */}
          </div>
        </div>
      </Section>

      {/* Bill Pay */}
      <Section variant="alt" id="bill-pay">
        <SectionHeader
          title="Bill Pay"
          subtitle="Pay any bill from your AltoFi account. Schedule it once or set it to recurring."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📋</div>
            <h3 className="card-title">Pay Any Company</h3>
            <p className="card-description">
              Pay utilities, rent, credit cards, or any company that accepts payments.
              Add payees by name and we handle the rest.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔄</div>
            <h3 className="card-title">Recurring Payments</h3>
            <p className="card-description">
              Set up recurring bill payments so they go out automatically. Never
              miss a due date or pay a late fee again.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📅</div>
            <h3 className="card-title">Scheduled Payments</h3>
            <p className="card-description">
              Schedule one-time payments for a future date. Perfect for timing
              payments with your paycheck or billing cycle.
            </p>
          </div>
        </div>
      </Section>

      {/* Peer-to-Peer */}
      <Section id="p2p">
        <SectionHeader
          title="Peer-to-Peer Payments"
          subtitle="Send money to friends and family instantly — no fees, no delays."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">👥</div>
            <h3 className="card-title">Instant Transfers</h3>
            <p className="card-description">
              Send money to other AltoFi users instantly. Split dinner, pay rent to a
              roommate, or send a birthday gift — it arrives in seconds.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Send by Phone or Email</h3>
            <p className="card-description">
              Don't know their account number? Send money using their phone number
              or email address. They'll get a notification to accept.
            </p>
            {/* TODO: Implement contact lookup service */}
          </div>
        </div>
      </Section>

      {/* Business Payments */}
      <Section variant="alt" id="business-payments">
        <SectionHeader
          title="Business Payments"
          subtitle="Payroll, vendor payments, and batch processing for business accounts."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💼</div>
            <h3 className="card-title">Payroll</h3>
            <p className="card-description">
              Run payroll directly from your AltoFi business account. Set up
              employees and schedule recurring pay runs.
            </p>
            {/* TODO: Integrate with payroll providers (Gusto, Rippling, etc.) */}
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏢</div>
            <h3 className="card-title">Vendor Payments</h3>
            <p className="card-description">
              Pay vendors and suppliers via ACH or wire. Save payee details for
              quick repeat payments.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📦</div>
            <h3 className="card-title">Batch Processing</h3>
            <p className="card-description">
              Upload a CSV to process multiple payments at once. Ideal for monthly
              vendor runs or commission payouts.
            </p>
            {/* TODO: Build batch payment upload & processing UI */}
          </div>
        </div>
      </Section>

      {/* Developer API Teaser */}
      <Section id="developer-api">
        <SectionHeader
          badge="Coming Soon"
          title="Developer API"
          subtitle="Build custom payment flows, automate transfers, and integrate AltoFi into your product."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔗</div>
            <h3 className="card-title">RESTful API</h3>
            <p className="card-description">
              A clean, well-documented REST API for initiating payments, querying
              transaction history, and managing accounts programmatically.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔐</div>
            <h3 className="card-title">Secure Authentication</h3>
            <p className="card-description">
              OAuth 2.0 authentication with scoped API keys. Fine-grained permissions
              let you control exactly what each integration can access.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📚</div>
            <h3 className="card-title">Developer Docs</h3>
            <p className="card-description">
              Comprehensive documentation with code examples in Python, JavaScript,
              Ruby, and Go. Get started in minutes, not days.
            </p>
          </div>
        </div>
        <div className="text-center mt-8" style={{ marginTop: 'var(--space-8)' }}>
          {/* TODO: Link to actual API documentation when available */}
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
            The AltoFi API is currently in development. Join the waitlist to get early access.
          </p>
          <Button variant="outline" to="/waitlist">
            Get API Early Access
          </Button>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="payments-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Ready to Move Money Smarter?
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist and be the first to experience payments that just work.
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
