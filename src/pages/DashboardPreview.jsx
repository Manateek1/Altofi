import SEO from '../components/SEO';
import Section from '../components/Section';
import Card from '../components/Card';
import Button from '../components/Button';
import LegalNotice from '../components/LegalNotice';
import './DashboardPreview.css';

/**
 * Dashboard Preview Page
 * A concept mockup of what the AltoFi dashboard could look like.
 * All data is static/mock — no live backend integration.
 *
 * TODO: Replace mock data with real API calls when backend is ready
 * TODO: Add interactive charts (recharts, chart.js) for spending trends
 * TODO: Add account switcher functionality
 * TODO: Connect Quick Actions to real flows
 */

const mockTransactions = [
  { id: 1, date: 'Jun 10, 2026', description: 'Whole Foods Market', category: 'Groceries', amount: -87.34, type: 'debit' },
  { id: 2, date: 'Jun 9, 2026', description: 'Direct Deposit — Employer', category: 'Income', amount: 3250.00, type: 'credit' },
  { id: 3, date: 'Jun 8, 2026', description: 'Netflix Subscription', category: 'Entertainment', amount: -15.99, type: 'debit' },
  { id: 4, date: 'Jun 7, 2026', description: 'Shell Gas Station', category: 'Transportation', amount: -52.40, type: 'debit' },
  { id: 5, date: 'Jun 6, 2026', description: 'Transfer to Savings', category: 'Transfer', amount: -500.00, type: 'debit' },
  { id: 6, date: 'Jun 5, 2026', description: 'Amazon.com', category: 'Shopping', amount: -34.99, type: 'debit' },
];

const quickActions = [
  { icon: '💸', label: 'Transfer' },
  { icon: '📃', label: 'Pay Bills' },
  { icon: '📥', label: 'Deposit' },
  { icon: '💳', label: 'Cards' },
];

export default function DashboardPreview() {
  return (
    <div className="page page-dashboard-preview">
      <SEO
        title="AltoFi | Dashboard Preview"
        description="Preview the AltoFi dashboard concept. This is a product mockup and not a live banking dashboard."
      />

      {/* Preview Banner */}
      <div className="dashboard-preview-banner" role="alert">
        <div className="container">
          <p>
            <strong>Product Preview</strong> — This is a concept mockup, not a live dashboard.
            All data shown is fictional and for demonstration purposes only.
          </p>
        </div>
      </div>

      {/* Account Summary Cards */}
      <Section size="sm">
        <div className="dashboard-grid-4">
          <Card className="dashboard-stat-card">
            <p className="dashboard-stat-label">Total Balance</p>
            <p className="dashboard-stat-value">$12,450.00</p>
            <p className="dashboard-stat-change dashboard-stat-positive">↑ 3.2% this month</p>
          </Card>
          <Card className="dashboard-stat-card">
            <p className="dashboard-stat-label">Checking</p>
            <p className="dashboard-stat-value">$8,230.50</p>
            <p className="dashboard-stat-detail">••••  4821</p>
          </Card>
          <Card className="dashboard-stat-card">
            <p className="dashboard-stat-label">Savings</p>
            <p className="dashboard-stat-value">$4,219.50</p>
            <p className="dashboard-stat-detail">••••  7293</p>
          </Card>
          <Card className="dashboard-stat-card">
            <p className="dashboard-stat-label">Card Spend This Month</p>
            <p className="dashboard-stat-value">$1,847.23</p>
            <p className="dashboard-stat-change dashboard-stat-negative">↓ 12% vs last month</p>
          </Card>
        </div>
      </Section>

      {/* Main Content: Transactions + Sidebar */}
      <Section>
        <div className="dashboard-main-grid">
          {/* Recent Transactions */}
          <div className="dashboard-transactions">
            <h3 style={{ marginBottom: 'var(--space-6)' }}>Recent Transactions</h3>
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table" aria-label="Recent transactions">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col" className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {mockTransactions.map((txn) => (
                    <tr key={txn.id}>
                      <td className="dashboard-table-date">{txn.date}</td>
                      <td>{txn.description}</td>
                      <td>
                        <span className="badge">{txn.category}</span>
                      </td>
                      <td className={`text-right ${txn.type === 'credit' ? 'dashboard-amount-credit' : 'dashboard-amount-debit'}`}>
                        {txn.type === 'credit' ? '+' : ''}
                        ${Math.abs(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sidebar */}
          <div className="dashboard-sidebar">
            {/* Quick Actions */}
            <Card>
              <h4 style={{ marginBottom: 'var(--space-4)' }}>Quick Actions</h4>
              <div className="dashboard-quick-actions">
                {quickActions.map((action) => (
                  <button
                    key={action.label}
                    className="dashboard-action-btn"
                    aria-label={action.label}
                    disabled
                    title="This is a preview — actions are disabled"
                  >
                    <span className="dashboard-action-icon" aria-hidden="true">{action.icon}</span>
                    <span className="dashboard-action-label">{action.label}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Insights */}
            <Card>
              <h4 style={{ marginBottom: 'var(--space-4)' }}>Spending Insights</h4>
              <div className="dashboard-chart-placeholder" aria-label="Spending trend chart placeholder">
                <span aria-hidden="true">📊</span>
                <p>Spending trend chart</p>
                <p className="dashboard-chart-note">Interactive charts coming soon</p>
              </div>
            </Card>

            {/* Security Alerts */}
            <Card>
              <h4 style={{ marginBottom: 'var(--space-4)' }}>Security Alerts</h4>
              <div className="dashboard-alert-list">
                <div className="dashboard-alert dashboard-alert-success">
                  <span aria-hidden="true">✅</span>
                  <div>
                    <p className="dashboard-alert-title">All Clear</p>
                    <p className="dashboard-alert-desc">No suspicious activity detected.</p>
                  </div>
                </div>
                <div className="dashboard-alert dashboard-alert-info">
                  <span aria-hidden="true">🔒</span>
                  <div>
                    <p className="dashboard-alert-title">2FA Enabled</p>
                    <p className="dashboard-alert-desc">Your account is protected with two-factor authentication.</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Want the real thing?
          </h2>
          <p className="section-subtitle" style={{ maxWidth: '540px', margin: 'var(--space-4) auto var(--space-8)' }}>
            This is just a preview. Join the waitlist to be first in line when AltoFi launches.
          </p>
          <Button to="/waitlist" variant="secondary" size="lg">
            Join the Waitlist
          </Button>
        </div>
      </Section>

      {/* Legal Notice */}
      <Section size="sm">
        <LegalNotice>
          This dashboard is a product concept mockup. All account balances, transactions, and data shown are entirely fictional. AltoFi is a financial technology concept and is not currently a bank. No real accounts, funds, or financial services are represented.
        </LegalNotice>
      </Section>
    </div>
  );
}
