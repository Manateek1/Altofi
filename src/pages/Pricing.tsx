import { Badge } from '../components/Badge'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { usePageMeta } from '../lib/meta'

const pricingRows = [
  {
    feature: 'Monthly fee',
    personal: '$0 placeholder',
    business: 'Plan pending',
    notes: 'Final fees require program economics and legal review.',
  },
  {
    feature: 'Card access',
    personal: 'Debit concept',
    business: 'Team cards concept',
    notes: 'Issuer, network, and cardholder terms are required.',
  },
  {
    feature: 'Payments',
    personal: 'Bill pay preview',
    business: 'ACH, wire, vendor preview',
    notes: 'No payment instruction can be created by this frontend.',
  },
  {
    feature: 'Savings yield',
    personal: 'APY pending',
    business: 'Reserve planning',
    notes: 'No savings product or APY is currently offered.',
  },
]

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
      <Section
        muted
        title="What still needs pricing approval"
        description="The comparison table keeps common fee questions visible while avoiding final claims."
      >
        <div className="pricing-table-wrap" role="region" aria-label="Pricing comparison" tabIndex={0}>
          <table className="pricing-table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Personal preview</th>
                <th scope="col">Business preview</th>
                <th scope="col">Approval note</th>
              </tr>
            </thead>
            <tbody>
              {pricingRows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  <td>{row.personal}</td>
                  <td>{row.business}</td>
                  <td>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
