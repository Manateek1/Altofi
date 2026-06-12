import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import FAQSection from '../components/FAQSection';
import { helpCategories, generalFAQ, securityFAQ, accountFAQ } from '../data/faq';

/**
 * Help Center page — categories, FAQs, and support contact
 *
 * TODO: Add search functionality for help articles
 * TODO: Add individual help article pages with full content
 * TODO: Integrate live chat widget
 * TODO: Add help article view tracking / analytics
 */
export default function HelpCenter() {
  return (
    <div className="page page-help-center">
      <SEO
        title="AltoFi | Help Center"
        description="Find answers to your questions about AltoFi. Browse help topics, read FAQs, and contact our support team."
      />

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            ❓ Help Center
          </span>
          <h1>How Can We Help?</h1>
          <p className="section-subtitle">
            Find answers to common questions or get in touch with our support team.
          </p>
        </div>
      </div>

      {/* Help Categories */}
      <Section>
        <SectionHeader
          title="Browse Topics"
          subtitle="Select a topic to find the help you need."
        />
        <div className="feature-grid stagger-children">
          {helpCategories.map((category, index) => (
            <div key={index} className="card">
              <div className="card-icon" aria-hidden="true">{category.icon}</div>
              <h3 className="card-title">{category.title}</h3>
              <ul style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
                marginTop: 'var(--space-4)',
              }}>
                {category.items.map((item, i) => (
                  <li
                    key={i}
                    style={{
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <span style={{ color: 'var(--color-primary)', fontSize: 'var(--text-xs)' }} aria-hidden="true">›</span>
                    {item}
                  </li>
                ))}
              </ul>
              {/* TODO: Link to individual help category pages */}
            </div>
          ))}
        </div>
      </Section>

      {/* General FAQ */}
      <Section variant="alt">
        <FAQSection
          title="Frequently Asked Questions"
          subtitle="Quick answers to the most common questions about AltoFi."
          items={generalFAQ}
        />
      </Section>

      {/* Security FAQ */}
      <Section>
        <FAQSection
          title="Security Questions"
          subtitle="Learn how we plan to keep your data and money safe."
          items={securityFAQ}
        />
      </Section>

      {/* Account FAQ */}
      <Section variant="alt">
        <FAQSection
          title="Account Questions"
          subtitle="Everything you need to know about AltoFi accounts."
          items={accountFAQ}
        />
      </Section>

      {/* Support Contact */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Still Need Help?
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Our support team is here for you. Reach out and we'll get back to you as soon as possible.
          </p>
          <div className="flex justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            <Button variant="secondary" href="mailto:support@altofi.com" size="lg">
              Email Support
            </Button>
            <Button to="/contact" variant="outline" size="lg" style={{ borderColor: '#fff', color: '#fff' }}>
              Contact Page
            </Button>
          </div>
          <p style={{ marginTop: 'var(--space-4)', color: 'rgba(255,255,255,0.7)', fontSize: 'var(--text-sm)' }}>
            Email: <a href="mailto:support@altofi.com" style={{ color: '#fff' }}>support@altofi.com</a>
          </p>
        </div>
      </Section>
    </div>
  );
}
