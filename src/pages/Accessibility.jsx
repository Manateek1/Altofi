import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';

/**
 * Accessibility page — WCAG 2.1 AA commitment and feedback
 *
 * TODO: Add VPAT (Voluntary Product Accessibility Template) download link
 * TODO: Add third-party accessibility audit results when available
 * TODO: Add accessibility roadmap and planned improvements
 */
export default function Accessibility() {
  return (
    <div className="page page-accessibility">
      <SEO
        title="AltoFi | Accessibility"
        description="AltoFi is committed to WCAG 2.1 AA accessibility standards. Learn about our accessibility practices and how to provide feedback."
      />

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            ♿ Accessibility
          </span>
          <h1>Accessibility Statement</h1>
          <p className="section-subtitle">
            We believe financial tools should be accessible to everyone, regardless of ability.
          </p>
        </div>
      </div>

      {/* Commitment */}
      <Section>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-6)' }}>
            Our Commitment
          </h2>
          <p style={{
            fontSize: 'var(--text-lg)',
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--space-6)',
          }}>
            AltoFi is committed to ensuring digital accessibility for people with disabilities.
            We are continually improving the user experience for everyone and applying the relevant
            accessibility standards to ensure we provide equal access to all users.
          </p>
          <div className="card" style={{
            background: 'var(--color-primary-bg)',
            borderColor: 'var(--color-primary-lighter)',
            textAlign: 'center',
            padding: 'var(--space-8)',
          }}>
            <h3 style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-2)' }}>
              WCAG 2.1 Level AA
            </h3>
            <p className="card-description">
              We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA.
              These guidelines explain how to make web content more accessible to people with a wide
              range of disabilities.
            </p>
          </div>
        </div>
      </Section>

      {/* What We Do */}
      <Section variant="alt">
        <SectionHeader
          title="What We Do"
          subtitle="Specific measures we take to ensure accessibility across our platform."
        />
        <div className="feature-grid stagger-children">
          <div className="card">
            <div className="card-icon" aria-hidden="true">⌨️</div>
            <h3 className="card-title">Keyboard Navigation</h3>
            <p className="card-description">
              All interactive elements are fully accessible via keyboard. We ensure logical
              tab ordering, visible focus indicators, and keyboard shortcuts where appropriate.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🏷️</div>
            <h3 className="card-title">Semantic HTML & ARIA</h3>
            <p className="card-description">
              We use semantic HTML elements and ARIA attributes to ensure our pages are
              properly structured and convey meaning to assistive technologies.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🎨</div>
            <h3 className="card-title">Color & Contrast</h3>
            <p className="card-description">
              We maintain WCAG AA contrast ratios for all text and interactive elements.
              Information is never conveyed through color alone.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📝</div>
            <h3 className="card-title">Clear Language</h3>
            <p className="card-description">
              We use plain, straightforward language throughout our platform. Error messages
              and instructions are clear and actionable.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">📱</div>
            <h3 className="card-title">Responsive Design</h3>
            <p className="card-description">
              Our platform adapts to different screen sizes, zoom levels, and orientations.
              Content remains usable at up to 200% zoom.
            </p>
          </div>
          <div className="card">
            <div className="card-icon" aria-hidden="true">🧪</div>
            <h3 className="card-title">Regular Testing</h3>
            <p className="card-description">
              We plan to conduct regular accessibility audits using automated tools and manual
              testing with assistive technologies to identify and fix issues.
            </p>
          </div>
        </div>
      </Section>

      {/* Assistive Technology Support */}
      <Section>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-6)' }}>
            Assistive Technology Support
          </h2>
          <p style={{
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--space-6)',
          }}>
            AltoFi is designed to be compatible with the following assistive technologies:
          </p>
          <div className="feature-grid feature-grid-2">
            <div className="card card-flat">
              <h3 className="card-title" style={{ fontSize: 'var(--text-base)' }}>Screen Readers</h3>
              <p className="card-description">
                VoiceOver (macOS/iOS), NVDA (Windows), JAWS (Windows), TalkBack (Android)
              </p>
            </div>
            <div className="card card-flat">
              <h3 className="card-title" style={{ fontSize: 'var(--text-base)' }}>Input Methods</h3>
              <p className="card-description">
                Keyboard-only navigation, switch access devices, voice control
              </p>
            </div>
            <div className="card card-flat">
              <h3 className="card-title" style={{ fontSize: 'var(--text-base)' }}>Display Preferences</h3>
              <p className="card-description">
                Screen magnification, high contrast modes, reduced motion preferences
              </p>
            </div>
            <div className="card card-flat">
              <h3 className="card-title" style={{ fontSize: 'var(--text-base)' }}>Browsers</h3>
              <p className="card-description">
                Latest versions of Chrome, Firefox, Safari, and Edge with assistive technologies
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Feedback */}
      <Section variant="alt">
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-4)' }}>
            Accessibility Feedback
          </h2>
          <p style={{
            color: 'var(--color-text-secondary)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--space-6)',
          }}>
            We welcome your feedback on the accessibility of AltoFi. If you encounter any
            accessibility barriers or have suggestions for improvement, please let us know.
            We take all feedback seriously and will do our best to address your concerns promptly.
          </p>
          <div className="card" style={{ textAlign: 'left', maxWidth: '480px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--text-lg)' }}>Contact Us</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <li style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-text)' }}>Email:</strong>{' '}
                <a href="mailto:accessibility@altofi.com">accessibility@altofi.com</a>
              </li>
              <li style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-text)' }}>General Contact:</strong>{' '}
                <a href="mailto:hello@altofi.com">hello@altofi.com</a>
              </li>
              <li style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                <strong style={{ color: 'var(--color-text)' }}>Response Time:</strong>{' '}
                We aim to respond within 2 business days
              </li>
            </ul>
          </div>
          <div style={{ marginTop: 'var(--space-8)' }}>
            <Button to="/contact" variant="primary" size="lg">
              Contact Us
            </Button>
          </div>
        </div>
      </Section>

      {/* Last Updated */}
      <Section size="sm">
        <div className="text-center">
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>
            This accessibility statement was last updated on June 2026.
            We regularly review and update our accessibility practices.
          </p>
        </div>
      </Section>
    </div>
  );
}
