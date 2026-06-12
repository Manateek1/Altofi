import SEO from '../components/SEO';
import Section from '../components/Section';
import Button from '../components/Button';
import FAQSection from '../components/FAQSection';
import LegalNotice from '../components/LegalNotice';
import { pricingTiers } from '../data/features';
import { pricingFAQ } from '../data/faq';
import './Pricing.css';

/**
 * Pricing page — displays tier comparison cards and FAQ
 *
 * TODO: Add annual vs monthly toggle with discount
 * TODO: Add feature comparison table for detailed view
 * TODO: Connect CTA buttons to waitlist with tier pre-selection
 */
export default function Pricing() {
  return (
    <div className="page page-pricing">
      <SEO
        title="AltoFi | Pricing & Fees"
        description="Simple, transparent pricing. AltoFi offers Personal (free), Premium, and Business banking tiers. No hidden fees."
      />

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            💰 Simple Pricing
          </span>
          <h1>Pricing &amp; Fees</h1>
          <p className="section-subtitle">
            Transparent pricing with no hidden fees. Choose the plan that fits your needs.
          </p>
        </div>
      </div>

      {/* Pricing Cards */}
      <Section>
        <div className="pricing-grid">
          {pricingTiers.map((tier, index) => (
            <div
              key={index}
              className={`pricing-card ${tier.highlighted ? 'pricing-card-highlighted' : ''}`}
            >
              {tier.highlighted && (
                <span className="pricing-popular-badge" aria-label="Most popular plan">
                  Most Popular
                </span>
              )}
              <div className="pricing-card-header">
                <h2 className="pricing-card-name">{tier.name}</h2>
                <div className="pricing-card-price">
                  {tier.price}
                  <span>{tier.period}</span>
                </div>
                <p className="pricing-card-description">{tier.description}</p>
              </div>
              <ul className="pricing-card-features" aria-label={`${tier.name} plan features`}>
                {tier.features.map((feature, i) => (
                  <li key={i}>{feature}</li>
                ))}
              </ul>
              <div className="pricing-card-cta">
                <Button
                  to="/waitlist"
                  variant={tier.highlighted ? 'primary' : 'outline'}
                  size="lg"
                >
                  {tier.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>
        <p className="pricing-note">
          Pricing is preliminary and subject to change before launch.
        </p>
      </Section>

      {/* Pricing FAQ */}
      <Section variant="alt">
        <FAQSection
          title="Pricing Questions"
          subtitle="Common questions about AltoFi's pricing and fees."
          items={pricingFAQ}
        />
      </Section>

      {/* CTA */}
      <Section variant="primary">
        <div className="text-center">
          <h2 className="section-title" style={{ color: 'var(--color-text-inverse)' }}>
            Ready to Get Started?
          </h2>
          <p className="section-subtitle" style={{ marginBottom: 'var(--space-8)' }}>
            Join the waitlist today and be the first to access AltoFi when we launch.
          </p>
          <Button to="/waitlist" variant="secondary" size="lg">
            Join the Waitlist
          </Button>
        </div>
      </Section>

      {/* Legal Notice */}
      <Section size="sm">
        <LegalNotice />
      </Section>
    </div>
  );
}
