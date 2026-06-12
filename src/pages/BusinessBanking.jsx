import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FeatureGrid from '../components/FeatureGrid';
import LegalNotice from '../components/LegalNotice';
import { businessFeatures } from '../data/features';

/**
 * Business Banking product page
 * Highlights banking tools designed for businesses of all sizes
 */
export default function BusinessBanking() {
  return (
    <div className="page page-business-banking">
      <SEO
        title="AltoFi | Business Banking"
        description="Banking built for business. Powerful checking, expense cards, invoicing, cash management, and API integrations for modern companies."
      />

      {/* Hero / Page Header */}
      <header className="page-header page-header-dark">
        <div className="container">
          <span className="badge badge-dark mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>Business Banking</span>
          <h1>Banking Built for Business</h1>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Powerful financial tools designed for modern businesses — from solopreneurs to
            growing teams. Manage expenses, issue cards, and automate payments in one place.
          </p>
          <div className="hero-actions mt-8" style={{ marginTop: 'var(--space-8)' }}>
            <Button variant="primary" size="lg" to="/waitlist">
              Join the Waitlist
            </Button>
            <Button variant="outline" size="lg" to="/pricing" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              See Business Pricing
            </Button>
          </div>
        </div>
      </header>

      {/* Features Overview */}
      <Section id="business-features">
        <SectionHeader
          badge="Built for Business"
          title="Everything Your Business Needs"
          subtitle="From day-to-day operations to strategic treasury management, AltoFi Business has you covered."
        />
        <FeatureGrid features={businessFeatures} columns={3} />
      </Section>

      {/* Business Checking */}
      <Section variant="alt" id="business-checking">
        <SectionHeader
          title="Business Checking"
          subtitle="A checking account built for businesses — no hidden fees, unlimited transactions, and real-time visibility."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏢</div>
            <h3 className="card-title">Unlimited Transactions</h3>
            <p className="card-description">
              No caps on deposits, withdrawals, or transfers. Your business moves fast
              — your bank account should keep up.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📊</div>
            <h3 className="card-title">Real-Time Dashboard</h3>
            <p className="card-description">
              See your cash position, pending transactions, and account activity in
              real time. Always know where your money is.
            </p>
          </div>
        </div>
      </Section>

      {/* Expense Cards */}
      <Section id="expense-cards">
        <SectionHeader
          title="Expense Cards for Your Team"
          subtitle="Issue physical and virtual cards to employees with granular spend controls."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💳</div>
            <h3 className="card-title">Custom Limits</h3>
            <p className="card-description">
              Set daily, weekly, or per-transaction spending limits for each card.
              Adjust limits instantly as needs change.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏷️</div>
            <h3 className="card-title">Category Controls</h3>
            <p className="card-description">
              Restrict spending to specific merchant categories. Allow office
              supplies but block personal purchases.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📸</div>
            <h3 className="card-title">Receipt Capture</h3>
            <p className="card-description">
              Employees snap a photo of receipts right in the app. Receipts are
              automatically matched to transactions.
            </p>
          </div>
        </div>
      </Section>

      {/* Invoicing & Payments */}
      <Section variant="alt" id="invoicing">
        <SectionHeader
          title="Invoicing & Payments"
          subtitle="Send professional invoices, accept payments, and reconcile automatically."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">📄</div>
            <h3 className="card-title">Professional Invoices</h3>
            <p className="card-description">
              Create and send branded invoices in minutes. Track payment status and
              send automated reminders for overdue balances.
            </p>
            {/* TODO: Add invoice template preview image */}
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔄</div>
            <h3 className="card-title">Auto-Reconciliation</h3>
            <p className="card-description">
              Incoming payments are automatically matched to open invoices. Spend
              less time on bookkeeping, more time on your business.
            </p>
            {/* TODO: Connect to accounting integration backend */}
          </div>
        </div>
      </Section>

      {/* Cash Management */}
      <Section id="cash-management">
        <SectionHeader
          title="Cash Management"
          subtitle="Optimize your cash flow with intelligent tools designed for growing businesses."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">💰</div>
            <h3 className="card-title">Cash Flow Forecasting</h3>
            <p className="card-description">
              See projected inflows and outflows based on scheduled payments,
              invoices, and historical patterns.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📈</div>
            <h3 className="card-title">Sweep Accounts</h3>
            <p className="card-description">
              Automatically move excess funds into higher-yield accounts. Keep your
              idle cash working for you.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔔</div>
            <h3 className="card-title">Balance Alerts</h3>
            <p className="card-description">
              Set low-balance alerts so you're never caught off guard. Get
              notifications via email, SMS, or push.
            </p>
          </div>
        </div>
      </Section>

      {/* Team Permissions */}
      <Section variant="alt" id="team-permissions">
        <SectionHeader
          title="Team Permissions & Roles"
          subtitle="Give your team the access they need — and nothing more."
        />
        <div className="feature-grid feature-grid-2">
          <div className="card">
            <div className="card-icon" aria-hidden="true">👥</div>
            <h3 className="card-title">Role-Based Access</h3>
            <p className="card-description">
              Define roles like Admin, Bookkeeper, and Employee. Each role has
              carefully scoped permissions for viewing, approving, and spending.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">✅</div>
            <h3 className="card-title">Approval Workflows</h3>
            <p className="card-description">
              Require approvals for large transactions or new vendors. Set thresholds
              and designate approvers by role.
            </p>
            {/* TODO: Add approval workflow configuration backend */}
          </div>
        </div>
      </Section>

      {/* Treasury & API Tools */}
      <Section id="treasury-api">
        <SectionHeader
          title="Treasury & API Tools"
          subtitle="For teams that need programmable banking and deep integrations."
        />
        <div className="feature-grid">
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔗</div>
            <h3 className="card-title">REST API Access</h3>
            <p className="card-description">
              Build custom workflows with our developer-friendly API. Automate
              payments, pull transaction data, and more.
            </p>
            {/* TODO: Link to API documentation when available */}
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🔌</div>
            <h3 className="card-title">Accounting Integrations</h3>
            <p className="card-description">
              Sync with QuickBooks, Xero, and other accounting software.
              Transactions flow automatically — no manual exports.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏛️</div>
            <h3 className="card-title">Treasury Management</h3>
            <p className="card-description">
              Multi-account structures, sub-accounts for departments, and
              consolidated reporting for finance teams.
            </p>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary" id="business-cta">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Ready to Grow Your Business?
          </h2>
          <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto var(--space-8)' }}>
            Join the waitlist for AltoFi Business and get early access to
            banking tools built for modern companies.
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
