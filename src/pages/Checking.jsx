import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { checkingFeatures } from '../data/features';

/**
 * Checking Account product page
 * Deep dive into AltoFi's checking account features
 */
export default function Checking() {
  return (
    <div className="page page-checking">
      <SEO
        title="AltoFi | Checking Account"
        description="Checking without the hassle. No monthly fees, early direct deposit, a free debit card, and mobile check deposit — all from AltoFi."
      />

      {/* Hero / Page Header */}
      <header className="page-header">
        <div className="container">
          <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Checking Account</span>
          <h1>Checking, Without the Hassle</h1>
          <p className="section-subtitle">
            No monthly fees. No minimum balance. No overdraft charges. Just a modern
            checking account that gets out of your way and lets you focus on life.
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
      <Section id="checking-features">
        <SectionHeader
          badge="Features"
          title="A Better Checking Account"
          subtitle="Everything you expect from a checking account — plus features the big banks don't offer."
        />
        <FeatureGrid features={checkingFeatures} columns={3} />
      </Section>

      {/* No Monthly Fees Detail */}
      <Section variant="alt" id="no-fees">
        <SectionHeader
          title="No Monthly Fees — Really"
          subtitle="We believe checking accounts should be free. No hidden fees, no gotchas."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">✅</div>
            <h3 className="card-title">$0 Monthly Maintenance</h3>
            <p className="card-description">
              No monthly fees, ever. No minimum balance requirements. Your checking
              account stays free regardless of your balance.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🚫</div>
            <h3 className="card-title">No Overdraft Fees</h3>
            <p className="card-description">
              Transactions that would overdraft your account are declined instead of
              charged. No surprise fees — just honest banking.
            </p>
          </div>
        </div>
      </Section>

      {/* Early Direct Deposit Detail */}
      <Section id="direct-deposit">
        <SectionHeader
          title="Get Paid Up to 2 Days Early"
          subtitle="Set up direct deposit and access your paycheck before payday."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">⚡</div>
            <h3 className="card-title">Early Access</h3>
            <p className="card-description">
              When your employer sends your paycheck via direct deposit, we make
              funds available up to 2 days early. No action required — it's automatic.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔔</div>
            <h3 className="card-title">Deposit Notifications</h3>
            <p className="card-description">
              Get an instant push notification the moment your direct deposit lands.
              Know exactly when your money arrives.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔄</div>
            <h3 className="card-title">Easy Setup</h3>
            <p className="card-description">
              Switch your direct deposit in minutes. We provide your routing and
              account numbers right in the app with a simple share feature.
            </p>
          </div>
        </div>
      </Section>

      {/* Debit Card Detail */}
      <Section variant="alt" id="debit-card">
        <SectionHeader
          title="A Debit Card You'll Love"
          subtitle="Visa debit card with tap-to-pay, worldwide acceptance, and real-time controls."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💳</div>
            <h3 className="card-title">Tap-to-Pay Everywhere</h3>
            <p className="card-description">
              Your debit card supports contactless payments worldwide. Add it to
              Apple Pay, Google Pay, or Samsung Pay for even faster checkout.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔒</div>
            <h3 className="card-title">Real-Time Controls</h3>
            <p className="card-description">
              Freeze your card instantly if it's lost. Set spending limits, block
              specific merchants, and get alerts for every transaction.
            </p>
          </div>
        </div>
      </Section>

      {/* Mobile Deposit Detail */}
      <Section id="mobile-deposit">
        <SectionHeader
          title="Mobile Check Deposit"
          subtitle="Deposit checks from anywhere with just your phone camera."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Snap & Deposit</h3>
            <p className="card-description">
              Take a photo of the front and back of your check, confirm the amount,
              and submit. It's deposited in minutes.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">⏱️</div>
            <h3 className="card-title">Fast Availability</h3>
            <p className="card-description">
              Most mobile deposits are available within one business day. No trips
              to the ATM or bank branch required.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🛡️</div>
            <h3 className="card-title">Secure Processing</h3>
            <p className="card-description">
              Check images are encrypted and transmitted securely. We never store
              unencrypted images of your checks on your device.
            </p>
          </div>
        </div>
      </Section>

      {/* Bill Pay & ATM */}
      <Section variant="alt" id="bill-pay-atm">
        <SectionHeader
          title="Bill Pay & ATM Access"
          subtitle="Pay bills from your account and access cash at thousands of fee-free ATMs."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💸</div>
            <h3 className="card-title">Automated Bill Pay</h3>
            <p className="card-description">
              Pay any company or person. Set up one-time or recurring payments and
              never worry about missing a due date again.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏧</div>
            <h3 className="card-title">Nationwide ATM Network</h3>
            <p className="card-description">
              Access a network of fee-free ATMs nationwide. Find the nearest one
              right in the AltoFi app with our ATM locator.
            </p>
          </div>
        </div>
      </Section>

      {/* Disclosures */}
      <Section size="sm" id="disclosures">
        <div className="card card-flat" style={{ background: 'var(--color-bg-alt)' }}>
          <h3 className="card-title" style={{ fontSize: 'var(--text-lg)' }}>Account Disclosures</h3>
          <p className="card-description" style={{ marginTop: 'var(--space-2)' }}>
            {/* TODO: Replace with actual disclosure content from legal/compliance team */}
            Early direct deposit availability depends on timing of your employer's payroll
            submission. Funds may be available up to 2 days early but timing is not guaranteed.
            Mobile check deposit limits and availability may vary. ATM network details and
            fee reimbursement terms are subject to change. AltoFi is not a bank. Banking services
            would be provided by a partner bank, subject to regulatory approval.
          </p>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="checking-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Checking That Actually Works for You
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist and be among the first to open an AltoFi checking account.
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
