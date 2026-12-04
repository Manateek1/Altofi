import { dashboardData } from '../data/dashboard'
import { Badge } from './Badge'

type DashboardMockupProps = {
  compact?: boolean
}

export function DashboardMockup({ compact = false }: DashboardMockupProps) {
  return (
    <section
      className={`dashboard-shell${compact ? ' dashboard-shell--compact' : ''}`}
      aria-label={compact ? 'Compact dashboard preview' : 'Full dashboard preview'}
    >
      <div className="dashboard-shell__chrome" aria-hidden="true">
        <div className="dashboard-shell__dots">
          <span className="dashboard-shell__dot" />
          <span className="dashboard-shell__dot" />
          <span className="dashboard-shell__dot" />
        </div>
        <span className="dashboard-shell__title">AltoFi preview workspace</span>
      </div>
      <div className="dashboard-shell__body">
        <aside className="dashboard-rail" aria-hidden="true">
          <span className="dashboard-rail__brand">AF</span>
          <span className="dashboard-rail__item is-active" />
          <span className="dashboard-rail__item" />
          <span className="dashboard-rail__item" />
          <span className="dashboard-rail__item" />
        </aside>
        <div className="dashboard-main">
          <div className="dashboard-topline">
            <div className="mock-balance">
              {dashboardData.balance}
              <span>Mock total balance</span>
            </div>
            <div className="dashboard-topline__badges">
              <Badge tone="gold">Preview only</Badge>
              <Badge tone="blue">No live data</Badge>
            </div>
          </div>

          <div className="account-health" aria-label="Mock account health markers">
            {dashboardData.accountHealth.map((item) => (
              <div className="account-health__item" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <small>{item.status}</small>
              </div>
            ))}
          </div>

          <div className="disabled-actions" aria-label="Disabled financial action previews">
            {dashboardData.disabledActions.map((action) => (
              <button type="button" disabled key={action}>
                {action}
              </button>
            ))}
          </div>

          {!compact ? (
            <div className="account-grid">
              {dashboardData.accounts.map((account) => (
                <article className="account-card" key={account.name}>
                  <span>{account.name}</span>
                  <strong>{account.balance}</strong>
                  <div>
                    <small>{account.detail}</small>
                    <b>{account.trend}</b>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {compact ? (
            <div className="compact-ledger">
              {dashboardData.transactions.slice(0, 2).map((transaction) => (
                <div className="mock-row" key={transaction.name}>
                  <div>
                    <strong>{transaction.name}</strong>
                    <span>{transaction.detail}</span>
                  </div>
                  <strong>{transaction.amount}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-grid">
              <div className="mock-panel mock-panel--accent">
                <h3>Cash-flow preview</h3>
                {dashboardData.cashflow.map((item) => (
                  <div className="cashflow-row" key={item.label}>
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.value}</span>
                    </div>
                    <div className="meter" aria-hidden="true">
                      <span className="meter__fill" style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mock-panel">
                <h3>Security alerts</h3>
                {dashboardData.securityAlerts.map((alert) => (
                  <div className="mock-row" key={alert.name}>
                    <div>
                      <strong>{alert.name}</strong>
                      <span>{alert.detail}</span>
                    </div>
                    <span className="status-pill">{alert.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!compact ? (
            <div className="dashboard-grid">
              <div className="mock-panel">
                <h3>Recent activity</h3>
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
                <h3>Transfers and insights</h3>
                {dashboardData.transfers.map((transfer) => (
                  <div className="mock-row" key={transfer.name}>
                    <div>
                      <strong>{transfer.name}</strong>
                      <span>{transfer.detail}</span>
                    </div>
                    <strong>{transfer.amount}</strong>
                  </div>
                ))}
                <ul className="feature-list feature-list--compact">
                  {dashboardData.insights.map((insight) => (
                    <li key={insight}>{insight}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
