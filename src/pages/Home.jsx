import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import Card from '../components/Card';
import FeatureGrid from '../components/FeatureGrid';
import FAQSection from '../components/FAQSection';
import WaitlistForm from '../components/WaitlistForm';
import LegalNotice from '../components/LegalNotice';
import {
  coreFeatures,
  trustBadges,
  personalFeatures,
  businessFeatures,
  securityFeatures,
} from '../data/features';
import { generalFAQ } from '../data/faq';
import './Home.css';

/**
 * AltoFi Homepage
 *
 * The primary landing page showcasing AltoFi's value proposition,
 * core features, product offerings, and waitlist signup.
 *
 * TODO: Add scroll-triggered animations with Intersection Observer
 * TODO: Add social proof / testimonial section when available
 * TODO: Add live metrics counter (waitlist signups, etc.) via API
 * TODO: Add A/B testing for hero CTA copy
 */

/** Product preview cards for the product section */
const productCards = [
  {
    icon: '🏦',
    title: 'Checking',
    description: 'Fee-free everyday checking with instant notifications and early direct deposit.',
    link: '/checking',
  },
  {
    icon: '📈',
    title: 'Savings',
    description: 'High-yield savings with goal-based vaults and automatic savings rules.',
    link: '/savings',
  },
  {
    icon: '💳',
    title: 'Cards',
    description: 'Physical and virtual debit cards with real-time controls and tap-to-pay.',
    link: '/cards',
  },
  {
    icon: '⚡',
    title: 'Transfers',
    description: 'Instant peer-to-peer payments, ACH transfers, and scheduled bill pay.',
    link: '/payments',
  },
];

export default function Home() {
  return (
    <div className="page page-home">
      <SEO
        title="AltoFi | Modern Online Banking, Reimagined"
        description="AltoFi is a modern online banking platform designed to make money management simple, secure, and accessible. Fee-free checking, high-yield savings, smart cards, and more. Join the waitlist today."
      />

      {/* =============================================
          1. HERO SECTION
          ============================================= */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="container">
          <div className="hero-content animate-fade-in-up">
            <span className="hero-badge" aria-label="Tagline">
              ✦ Modern Banking, Reimagined
            </span>

            <h1 id="hero-heading">
              Banking That Works{' '}
              <span className="text-gradient">As Hard As You Do</span>
            </h1>

            <p>
              Modern online banking built around simple, secure money management.
              No hidden fees, no outdated systems — just smarter banking designed for the way you live.
            </p>

            <div className="hero-actions">
              <Button to="/waitlist" variant="primary" size="lg">
                Join the Waitlist
              </Button>
              <Button to="/personal" variant="secondary" size="lg">
                Explore AltoFi
              </Button>
            </div>

            {/* Trust badges */}
            <div className="hero-trust" role="list" aria-label="Security features">
              {trustBadges.map((badge, index) => (
                <div className="hero-trust-item" role="listitem" key={index}>
                  <span className="hero-trust-icon" aria-hidden="true">{badge.icon}</span>
                  <span className="hero-trust-label">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =============================================
          2. CORE FEATURES SECTION
          ============================================= */}
      <Section id="features">
        <SectionHeader
          badge="Why AltoFi"
          title="Everything You Need, Nothing You Don't"
          subtitle="Banking should be simple. We built AltoFi around the features that actually matter — and left out the hidden fees and fine print."
        />
        <FeatureGrid features={coreFeatures} columns={3} />
      </Section>

      {/* =============================================
          3. PRODUCT PREVIEW SECTION
          ============================================= */}
      <Section variant="alt" id="products">
        <SectionHeader
          badge="Our Products"
          title="Built for the Way You Bank"
          subtitle="From everyday spending to long-term savings, AltoFi gives you the tools to manage your money with confidence."
        />
        <div className="product-grid">
          {productCards.map((product) => (
            <Link
              to={product.link}
              className="product-card"
              key={product.title}
              aria-label={`Learn more about ${product.title}`}
            >
              <Card icon={product.icon} title={product.title} description={product.description}>
                <span className="product-card-link" aria-hidden="true">
                  Learn more →
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </Section>

      {/* =============================================
          4. SECURITY SECTION
          ============================================= */}
      <Section variant="dark" id="security">
        <SectionHeader
          badge="🔒 Security First"
          title="Your Money, Protected"
          subtitle="Bank-grade security isn't optional — it's foundational. Every layer of AltoFi is designed to keep your data and money safe."
        />
        <FeatureGrid features={securityFeatures} columns={3} className="security-feature-grid" />
        <div className="text-center mt-8">
          <Button to="/security" variant="outline" size="lg" className="btn-outline-light">
            Learn About Our Security →
          </Button>
        </div>
      </Section>

      {/* =============================================
          5. PERSONAL BANKING SECTION
          ============================================= */}
      <Section id="personal">
        <SectionHeader
          badge="Personal Banking"
          title="Banking That Fits Your Life"
          subtitle="Whether you're building an emergency fund, paying bills, or just keeping track of daily spending — AltoFi makes personal banking effortless."
        />
        <FeatureGrid features={personalFeatures} columns={3} />
        <div className="text-center mt-8">
          <Button to="/personal" variant="outline" size="lg">
            Explore Personal Banking →
          </Button>
        </div>
      </Section>

      {/* =============================================
          6. BUSINESS BANKING SECTION
          ============================================= */}
      <Section variant="alt" id="business">
        <SectionHeader
          badge="Business Banking"
          title="Scale Your Business, Not Your Banking Headaches"
          subtitle="Powerful tools for businesses of every size. Expense cards, invoicing, team permissions, and API access — all in one place."
        />
        <FeatureGrid features={businessFeatures} columns={3} />
        <div className="text-center mt-8">
          <Button to="/business" variant="outline" size="lg">
            Explore Business Banking →
          </Button>
        </div>
      </Section>

      {/* =============================================
          7. MOBILE BANKING SECTION
          ============================================= */}
      <Section className="mobile-section" id="mobile">
        <div className="mobile-layout">
          <div className="mobile-visual" aria-hidden="true">
            <div className="mobile-phone">
              <div className="mobile-phone-screen">
                <div className="mobile-screen-header">
                  <span className="mobile-screen-greeting">Good morning ☀️</span>
                  <span className="mobile-screen-name">Welcome back</span>
                </div>
                <div className="mobile-screen-balance">
                  <span className="mobile-balance-label">Total Balance</span>
                  <span className="mobile-balance-amount">$12,458.32</span>
                </div>
                <div className="mobile-screen-actions">
                  <span className="mobile-action-btn">Send</span>
                  <span className="mobile-action-btn">Request</span>
                  <span className="mobile-action-btn">Save</span>
                </div>
                <div className="mobile-screen-transactions">
                  <div className="mobile-txn"><span>☕ Coffee Shop</span><span>-$4.50</span></div>
                  <div className="mobile-txn"><span>💰 Direct Deposit</span><span className="mobile-txn-positive">+$2,400</span></div>
                  <div className="mobile-txn"><span>🛒 Grocery Store</span><span>-$67.23</span></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mobile-content">
            <span className="badge">📱 Mobile App</span>
            <h2 className="section-title">Your Bank,<br />In Your Pocket</h2>
            <p className="section-subtitle">
              Manage your accounts, send money, deposit checks, and track spending — all from your phone.
              The AltoFi mobile app is designed for speed, simplicity, and security.
            </p>
            <ul className="mobile-features" role="list">
              <li>✓ Mobile check deposit</li>
              <li>✓ Instant notifications</li>
              <li>✓ Biometric login</li>
              <li>✓ Card controls on the go</li>
              <li>✓ Apple Pay &amp; Google Pay</li>
            </ul>
            <div className="mobile-app-badges">
              {/* TODO: Replace with real app store links when apps are published */}
              <span className="app-store-badge" aria-label="Coming soon to App Store">
                🍎 App Store — Coming Soon
              </span>
              <span className="app-store-badge" aria-label="Coming soon to Google Play">
                ▶️ Google Play — Coming Soon
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* =============================================
          8. PRICING TEASER SECTION
          ============================================= */}
      <Section variant="alt" id="pricing-preview" size="sm">
        <div className="pricing-teaser">
          <div className="pricing-teaser-content">
            <span className="badge">Transparent Pricing</span>
            <h2 className="section-title">Simple, Honest Pricing</h2>
            <p className="section-subtitle">
              No hidden fees. No gotchas. Our Personal plan is designed to be free forever.
              Premium and Business plans unlock advanced features at straightforward monthly rates.
            </p>
          </div>
          <div className="pricing-teaser-cards">
            <div className="pricing-mini-card">
              <span className="pricing-mini-name">Personal</span>
              <span className="pricing-mini-price">$0<small>/mo</small></span>
              <span className="pricing-mini-desc">Free forever</span>
            </div>
            <div className="pricing-mini-card pricing-mini-featured">
              <span className="pricing-mini-badge">Popular</span>
              <span className="pricing-mini-name">Premium</span>
              <span className="pricing-mini-price">$9.99<small>/mo</small></span>
              <span className="pricing-mini-desc">Power features</span>
            </div>
            <div className="pricing-mini-card">
              <span className="pricing-mini-name">Business</span>
              <span className="pricing-mini-price">$19.99<small>/mo</small></span>
              <span className="pricing-mini-desc">Built to scale</span>
            </div>
          </div>
          <div className="text-center mt-8">
            <Button to="/pricing" variant="primary" size="lg">
              View Full Pricing →
            </Button>
          </div>
        </div>
      </Section>

      {/* =============================================
          9. FAQ SECTION
          ============================================= */}
      <Section id="faq">
        <FAQSection
          items={generalFAQ}
          title="Frequently Asked Questions"
          subtitle="Have questions? We have answers. If you don't see what you're looking for, reach out to our team."
        />
        <div className="text-center mt-8">
          <Button to="/help" variant="ghost">
            Visit Help Center →
          </Button>
        </div>
      </Section>

      {/* =============================================
          10. WAITLIST CTA SECTION
          ============================================= */}
      <Section variant="primary" id="waitlist-cta" size="lg">
        <div className="waitlist-cta-wrapper">
          <SectionHeader
            title="Ready to Rethink Banking?"
            subtitle="Join thousands of people waiting for a better way to bank. Sign up for early access and be the first to experience AltoFi."
          />
          <div className="waitlist-cta-form">
            <WaitlistForm compact />
          </div>
        </div>
      </Section>

      {/* =============================================
          11. LEGAL DISCLAIMER
          ============================================= */}
      <Section size="sm" className="home-legal-section">
        <LegalNotice compact />
      </Section>
    </div>
  );
}
