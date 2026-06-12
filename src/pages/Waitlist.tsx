import { Card } from '../components/Card'
import { LegalNotice } from '../components/LegalNotice'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { WaitlistForm } from '../components/WaitlistForm'
import { usePageMeta } from '../lib/meta'

export function WaitlistPage() {
  usePageMeta({
    title: 'Join the AltoFi Waitlist',
    description: 'Join the AltoFi concept waitlist. This frontend stores entries locally and does not send data externally.',
  })

  return (
    <>
      <PageHero
        eyebrow="Waitlist"
        title="Join the waitlist for AltoFi updates."
        description="Tell us which concept area interests you. This demo stores entries locally in your browser and avoids sensitive financial information."
        badge="Local browser storage only"
      />
      <Section>
        <div className="grid grid--2">
          <Card elevated>
            <h2>Join the Waitlist</h2>
            <WaitlistForm />
          </Card>
          <div className="grid">
            <LegalNotice />
            <Card>
              <h3>Implementation TODOs</h3>
              <ul className="feature-list">
                <li>Backend API, database, email provider, and consent capture.</li>
                <li>Privacy policy, data retention, analytics, monitoring, and support workflows.</li>
                <li>Auth, partner-bank review, KYC/KYB, payments, and compliance review before regulated launch.</li>
              </ul>
            </Card>
          </div>
        </div>
      </Section>
    </>
  )
}
