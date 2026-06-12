import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Card from '../components/Card';
import WaitlistForm from '../components/WaitlistForm';
import LegalNotice from '../components/LegalNotice';

/**
 * Waitlist Page
 * Dedicated page for early access signup with the full WaitlistForm.
 *
 * TODO: Connect form to backend waitlist API (POST /api/waitlist)
 * TODO: Add referral tracking (query params for attribution)
 * TODO: Display live waitlist count or position after signup
 * TODO: Add social sharing after successful signup
 */
export default function Waitlist() {
  const expectations = [
    {
      icon: '🚀',
      title: 'Early Access',
      description:
        'Be among the first to experience AltoFi when we launch. Early members get priority onboarding and setup assistance.',
    },
    {
      icon: '📬',
      title: 'Product Updates',
      description:
        'Stay in the loop with development milestones, feature announcements, and launch timeline updates delivered to your inbox.',
    },
    {
      icon: '✨',
      title: 'Exclusive Features',
      description:
        'Waitlist members may receive access to exclusive features, promotional offers, and founding member benefits at launch.',
    },
  ];

  return (
    <div className="page page-waitlist">
      <SEO
        title="AltoFi | Join the Waitlist"
        description="Join the AltoFi waitlist for early access to modern online banking. Be first in line when we launch."
      />

      {/* Page Header */}
      <header className="page-header">
        <div className="container">
          <SectionHeader
            badge="Early Access"
            title="Be First in Line"
            subtitle="Join the AltoFi waitlist to get early access when we launch. We're building a smarter, more transparent approach to everyday banking — and we want you along for the ride."
          />
        </div>
      </header>

      {/* Waitlist Form */}
      <Section>
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <WaitlistForm compact={false} />
        </div>
      </Section>

      {/* What to Expect */}
      <Section variant="alt">
        <SectionHeader
          title="What to Expect"
          subtitle="Here's what happens after you join the waitlist."
        />
        <div className="feature-grid">
          {expectations.map((item) => (
            <Card
              key={item.title}
              icon={item.icon}
              title={item.title}
              description={item.description}
            />
          ))}
        </div>
      </Section>

      {/* Legal Notice */}
      <Section size="sm">
        <LegalNotice>
          AltoFi is a financial technology concept and is not currently a bank. Joining the waitlist does not create a banking relationship, guarantee account approval, or constitute an offer of financial services. Your information will only be used to communicate updates about AltoFi.
        </LegalNotice>
      </Section>
    </div>
  );
}
