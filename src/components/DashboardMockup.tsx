import { dashboardData } from '../data/dashboard'
import { Badge } from './Badge'

export function DashboardMockup() {
  return (
    <section className="dashboard-shell" aria-label="Non-functional AltoFi dashboard preview">
      <div className="dashboard-shell__chrome" aria-hidden="true">
        <span className="dashboard-shell__dot" />
        <span className="dashboard-shell__dot" />
        <span className="dashboard-shell__dot" />
      </div>
      <div className="dashboard-shell__body">
        <div className="dashboard-topline">
          <div className="mock-balance">
            {dashboardData.balance}
            <span>Mock total balance</span>
          </div>
          <Badge tone="gold">Preview only</Badge>
        </div>
        <div className="dashboard-grid">
          <div className="mock-panel">
            <h4>Balances</h4>
            <div className="mock-row">
              <strong>Checking preview</strong>
              <span>{dashboardData.checking}</span>
            </div>
            <div className="mock-row">
              <strong>Savings preview</strong>
              <span>{dashboardData.savings}</span>
            </div>
            <div className="mock-row">
              <strong>Card spend preview</strong>
              <span>{dashboardData.cardSpend}</span>
            </div>
            <div className="meter" aria-hidden="true">
              <span className="meter__fill" style={{ width: '64%' }} />
            </div>
          </div>
          <div className="mock-panel">
            <h4>Security alerts</h4>
            {dashboardData.securityAlerts.map((alert) => (
              <div className="mock-row" key={alert.name}>
                <strong>{alert.name}</strong>
                <span>{alert.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="dashboard-grid">
          <div className="mock-panel">
            <h4>Recent activity</h4>
            {dashboardData.transactions.map((transaction) => (
              <div className="mock-row" key={transaction.name}>
                <div>
                  <strong>{transaction.name}</strong>
                  <span>{transaction.detail}</span>
                </div>
                <strong>{transaction.amount}</strong>
              </div>
            ))}
          </div>
          <div className="mock-panel">
            <h4>Transfers and insights</h4>
            {dashboardData.transfers.map((transfer) => (
              <div className="mock-row" key={transfer.name}>
                <div>
                  <strong>{transfer.name}</strong>
                  <span>{transfer.detail}</span>
                </div>
                <strong>{transfer.amount}</strong>
              </div>
            ))}
            <ul className="feature-list">
              {dashboardData.insights.map((insight) => (
                <li key={insight}>{insight}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
