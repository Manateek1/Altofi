import { Card } from '../components/Card'
import { ContactForm } from '../components/ContactForm'
import { FAQ } from '../components/FAQ'
import { PageHero } from '../components/PageHero'
import { Section } from '../components/Section'
import { helpFAQs } from '../data/faqs'
import { brand } from '../data/site'
import { usePageMeta } from '../lib/meta'

const contacts = [
  ['General', brand.helloEmail],
  ['Support', brand.supportEmail],
  ['Business', brand.businessEmail],
  ['Press', brand.pressEmail],
  ['Security', brand.securityEmail],
]

export function ContactPage() {
  usePageMeta({
    title: 'Contact AltoFi',
    description: 'Contact AltoFi for general, support, business, press, and security topics.',
  })

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Reach the right AltoFi inbox."
        description="Use the dedicated contact paths below. Do not send sensitive personal, financial, payment, or identity information through these frontend forms."
        badge="No external form submission"
      />
      <Section title="Contact paths">
        <div className="grid grid--2">
          <Card elevated>
            <h3>Send a frontend-only message</h3>
            <ContactForm />
          </Card>
          <Card>
            <h3>Email contacts</h3>
            <ul className="feature-list">
              {contacts.map(([label, email]) => (
                <li key={email}>
                  <strong>{label}:</strong> {email}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>
      <Section muted title="Support FAQs">
        <FAQ items={helpFAQs.slice(0, 4)} />
      </Section>
    </>
  )
}
