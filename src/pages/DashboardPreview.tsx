import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { DashboardMockup } from '../components/DashboardMockup'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { dashboardData } from '../data/dashboard'
import { usePageMeta } from '../lib/meta'

export function DashboardPreviewPage() {
  usePageMeta({
    title: 'AltoFi Dashboard Preview | Non-functional mockup',
    description: 'A non-functional AltoFi dashboard preview with mock balances, transactions, transfers, insights, and security alerts.',
  })

  return (
    <>
      <PageHero
        eyebrow="Dashboard Preview"
        title="A product preview with mock data and disabled financial actions."
        description="The dashboard demonstrates balance views, checking, savings, card spend, transactions, transfers, insights, and security alerts without connecting to real financial systems."
        badge="Preview only"
        actions={<Button href="/waitlist">Join the Waitlist</Button>}
        aside={<DashboardMockup compact />}
      />
      <Section
        title="Full dashboard mockup"
        description="A complete static workspace view for reviewing layout, hierarchy, disabled actions, and guardrails."
      >
        <DashboardMockup />
      </Section>
      <Section title="Preview surfaces">
        <div className="grid grid--3">
          <Card icon="B">
            <h3>Mock balances</h3>
            <p>Total balance {dashboardData.balance}, checking, savings, and card spend are static mock values.</p>
          </Card>
          <Card icon="T">
            <h3>Transactions and transfers</h3>
            <p>Rows show labels and amounts only. The interface does not create, approve, or submit transfers.</p>
          </Card>
          <Card icon="A">
            <h3>Insights and alerts</h3>
            <p>Insights and security alerts are static examples for design review and no monitoring is active.</p>
          </Card>
        </div>
      </Section>
      <Section compact muted>
        <LegalNotice title="Dashboard limitation">
          This is a non-functional preview. There are no real balances, accounts, cards, payments, transfers, deposits, alerts, or bank actions.
        </LegalNotice>
      </Section>
    </>
  )
}
