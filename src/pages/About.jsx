import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import Card from '../components/Card';

/**
 * About page — mission, values, story, and team
 *
 * TODO: Add real team member photos and bios
 * TODO: Add company timeline / milestones
 * TODO: Add investor / press logos section
 */
export default function About() {
  const values = [
    {
      icon: '✨',
      title: 'Simplicity',
      description: 'Banking should be easy to understand and effortless to use. We strip away complexity so you can focus on what matters — your money and your goals.',
    },
    {
      icon: '🔒',
      title: 'Security',
      description: 'Your trust is our most important asset. We build security into every layer of our platform, not as an afterthought but as a foundation.',
    },
    {
      icon: '👁️',
      title: 'Transparency',
      description: 'No hidden fees, no confusing terms, no surprises. We believe you deserve to know exactly how your money is handled and what you\'re paying for.',
    },
    {
      icon: '🚀',
      title: 'Innovation',
      description: 'We leverage modern technology to build banking experiences that were previously impossible — faster, smarter, and more accessible than ever before.',
    },
  ];

  return (
    <div className="page page-about">
      <SEO
        title="AltoFi | About Us"
        description="Learn about AltoFi's mission to make modern banking simple, secure, and accessible for everyone. Meet our team and discover our values."
      />

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            🏦 About AltoFi
          </span>
          <h1>About Us</h1>
          <p className="section-subtitle">
            We're on a mission to make modern banking simple, secure, and accessible for everyone.
          </p>
        </div>
      </div>

      {/* Mission Statement */}
      <Section>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 className="section-title">Our Mission</h2>
          <p style={{
            fontSize: 'var(--text-xl)',
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--leading-relaxed)',
            marginTop: 'var(--space-6)',
          }}>
            AltoFi exists to reimagine what banking can be. We believe that managing your
            money should be intuitive, transparent, and empowering — not frustrating,
            confusing, or expensive. We're building a financial platform that puts people first,
            using modern technology to deliver the banking experience everyone deserves.
          </p>
          <p style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-tertiary)',
            marginTop: 'var(--space-4)',
            fontStyle: 'italic',
          }}>
            AltoFi is a financial technology concept and is not currently a bank.
          </p>
        </div>
      </Section>

      {/* Values */}
      <Section variant="alt">
        <SectionHeader
          title="Our Values"
          subtitle="The principles that guide every decision we make."
        />
        <div className="feature-grid feature-grid-2 stagger-children">
          {values.map((value, index) => (
            <Card
              key={index}
              icon={value.icon}
              title={value.title}
              description={value.description}
            />
          ))}
        </div>
      </Section>

      {/* Our Story / Vision */}
      <Section>
        <div className="feature-grid feature-grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
              📖 Our Story
            </span>
            <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-4)' }}>
              Why We're Building AltoFi
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
              Traditional banking hasn't kept up with the way people live and work today.
              Outdated technology, hidden fees, and frustrating experiences have left millions
              of people underserved. We saw an opportunity to do better.
            </p>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
              AltoFi is being built from the ground up with modern technology, thoughtful
              design, and a relentless focus on the customer experience. Whether you're
              managing personal finances or running a business, we want banking to feel
              effortless.
            </p>
          </div>
          <div>
            <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
              🔭 Our Vision
            </span>
            <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-4)' }}>
              The Future of Banking
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-4)' }}>
              We envision a world where financial tools are as intuitive as the best
              consumer apps — where managing money is empowering, not stressful, and where
              everyone has access to the same quality of financial services.
            </p>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
              We're working toward a platform that understands your financial life, helps
              you make smarter decisions, and adapts to your needs — all while keeping your
              data safe and your costs transparent.
            </p>
          </div>
        </div>
      </Section>

      {/* Team Placeholder */}
      <Section variant="alt">
        <SectionHeader
          title="Our Team"
          subtitle="We're a team of engineers, designers, and financial experts passionate about building better banking."
        />
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
          <span style={{ fontSize: 'var(--text-5xl)', display: 'block', marginBottom: 'var(--space-4)' }} aria-hidden="true">
            👥
          </span>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>Team page coming soon</h3>
          <p className="card-description" style={{ maxWidth: '480px', margin: '0 auto' }}>
            We're assembling a world-class team to bring AltoFi to life.
            Interested in joining us? Check out our open positions.
          </p>
          {/* TODO: Add team member cards with photos, names, titles, and bios */}
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Join Us on This Journey
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Be part of the future of banking — whether as an early user or a team member.
          </p>
          <div className="flex justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            <Button to="/waitlist" variant="secondary" size="lg">
              Join the Waitlist
            </Button>
            <Button to="/careers" variant="outline" size="lg" style={{ borderColor: '#fff', color: '#fff' }}>
              View Careers
            </Button>
          </div>
        </div>
      </Section>
    </div>
  );
}
