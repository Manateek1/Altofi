import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { usePageMeta } from '../lib/meta'

export function PricingPage() {
  usePageMeta({
    title: 'AltoFi Pricing | Placeholder model',
    description: 'Placeholder pricing concepts for AltoFi personal, business, card, payment, and savings surfaces.',
  })

  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Transparent by design, pending final economics."
        description="Pricing is intentionally marked as placeholder until partner-bank, card, payment, compliance, and legal reviews are complete."
        badge="Not final pricing"
        actions={<Button href="/waitlist">Join the Waitlist</Button>}
      />
      <Section title="Placeholder plan concepts">
        <div className="grid grid--3">
          <Card elevated>
            <Badge>Personal</Badge>
            <h3>$0 monthly fee placeholder</h3>
            <p>Planned everyday experience. Fee schedules, limits, and eligibility are not final.</p>
          </Card>
          <Card elevated dark>
            <Badge tone="blue">Business</Badge>
            <h3>Simple operating plan placeholder</h3>
            <p>Business features, team seats, cards, payments, and support levels require final approval.</p>
          </Card>
          <Card elevated>
            <Badge tone="gold">Savings</Badge>
            <h3>APY pending</h3>
            <p>APY, compounding, and deposit limits are placeholders and not an offer.</p>
          </Card>
        </div>
      </Section>
      <Section compact muted>
        <LegalNotice title="Pricing disclosure">
          Pricing, APY, card fees, payment fees, ATM fees, transfer limits, and funds availability are placeholders pending final agreements and legal review.
        </LegalNotice>
      </Section>
    </>
  )
}
