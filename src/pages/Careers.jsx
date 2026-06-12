import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import Card from '../components/Card';

/**
 * Careers page — culture, values, and open positions
 *
 * TODO: Integrate with ATS (Applicant Tracking System) for real job listings
 * TODO: Add employee testimonials / day-in-the-life content
 * TODO: Add benefits and perks section
 */
export default function Careers() {
  const cultureValues = [
    {
      icon: '🚀',
      title: 'Move Fast, Build Right',
      description: 'We ship quickly but never cut corners on quality. Speed and craftsmanship aren\'t mutually exclusive.',
    },
    {
      icon: '🤝',
      title: 'Collaboration First',
      description: 'The best ideas come from diverse perspectives. We work across disciplines and welcome every voice.',
    },
    {
      icon: '📚',
      title: 'Always Learning',
      description: 'Curiosity drives us. We invest in growth, share knowledge, and embrace new challenges with enthusiasm.',
    },
    {
      icon: '🎯',
      title: 'User Obsessed',
      description: 'Every decision starts with the user. We build empathy-driven products that solve real problems.',
    },
    {
      icon: '🌱',
      title: 'Ownership Mentality',
      description: 'We empower everyone to take initiative, make decisions, and own outcomes — not just tasks.',
    },
    {
      icon: '💡',
      title: 'Radical Transparency',
      description: 'We share context openly so everyone can do their best work. No politics, no hidden agendas.',
    },
  ];

  return (
    <div className="page page-careers">
      <SEO
        title="AltoFi | Careers"
        description="Join the AltoFi team and help build the future of modern banking. Explore our culture, values, and open positions."
      />

      {/* Hero */}
      <div className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">🚀 We're Hiring</span>
            <h1>Help Build the Future of Banking</h1>
            <p>
              Join a team of passionate engineers, designers, and financial experts who
              are reimagining what banking can be. We're just getting started — and we
              want you on the team.
            </p>
            <div className="hero-actions">
              <Button variant="primary" href="mailto:careers@altofi.com" size="lg">
                Get in Touch
              </Button>
              <Button variant="secondary" to="#open-positions" size="lg">
                View Positions
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Culture & Values */}
      <Section>
        <SectionHeader
          title="Our Culture"
          subtitle="What it's like to work at AltoFi — and the values that guide our team every day."
        />
        <div className="feature-grid stagger-children">
          {cultureValues.map((value, index) => (
            <Card
              key={index}
              icon={value.icon}
              title={value.title}
              description={value.description}
            />
          ))}
        </div>
      </Section>

      {/* Why AltoFi */}
      <Section variant="alt">
        <SectionHeader
          title="Why AltoFi?"
          subtitle="Here's what makes working with us different."
        />
        <div className="feature-grid feature-grid-2" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="card">
            <h3 className="card-title">🌍 Remote-Friendly</h3>
            <p className="card-description">
              Work from anywhere. We believe great talent isn't limited by geography
              and build our workflows around distributed teams.
            </p>
          </div>
          <div className="card">
            <h3 className="card-title">📈 Early-Stage Impact</h3>
            <p className="card-description">
              Shape the product, the culture, and the company from the ground floor.
              Your work will directly influence what AltoFi becomes.
            </p>
          </div>
          <div className="card">
            <h3 className="card-title">🧠 Growth & Learning</h3>
            <p className="card-description">
              We invest in your development with learning budgets, mentorship, and the
              freedom to explore new technologies and ideas.
            </p>
          </div>
          <div className="card">
            <h3 className="card-title">⚡ Modern Stack</h3>
            <p className="card-description">
              Work with cutting-edge technology. We use modern tools and frameworks
              so you can do your best work without fighting legacy systems.
            </p>
          </div>
        </div>
      </Section>

      {/* Open Positions */}
      <Section id="open-positions">
        <SectionHeader
          title="Open Positions"
          subtitle="We're just getting started and building our founding team."
        />
        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
          <span style={{ fontSize: 'var(--text-5xl)', display: 'block', marginBottom: 'var(--space-4)' }} aria-hidden="true">
            🏗️
          </span>
          <h3 style={{ marginBottom: 'var(--space-4)' }}>We're Just Getting Started...</h3>
          <p className="card-description" style={{ maxWidth: '520px', margin: '0 auto', marginBottom: 'var(--space-6)' }}>
            We don't have formal job postings yet, but we're always looking for talented
            people who are excited about building better financial tools. If that sounds
            like you, we'd love to hear from you.
          </p>
          <Button variant="primary" href="mailto:careers@altofi.com" size="lg">
            Send Us Your Resume
          </Button>
          <p style={{ marginTop: 'var(--space-4)', color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
            Email: <a href="mailto:careers@altofi.com">careers@altofi.com</a>
          </p>
          {/* TODO: Replace with actual job listings from ATS */}
        </div>
      </Section>

      {/* CTA */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Not Ready to Apply?
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Join the waitlist to stay updated on AltoFi's progress and future opportunities.
          </p>
          <Button to="/waitlist" variant="secondary" size="lg">
            Join the Waitlist
          </Button>
        </div>
      </Section>
    </div>
  );
}
