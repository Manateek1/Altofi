import SEO from '../components/SEO';
import Section from '../components/Section';
import Button from '../components/Button';

/**
 * 404 Not Found Page
 * Clean, user-friendly error page for unmatched routes.
 */
export default function NotFound() {
  return (
    <div className="page page-not-found">
      <SEO
        title="AltoFi | Page Not Found"
        description="The page you're looking for doesn't exist or has been moved."
      />

      <Section size="lg">
        <div className="text-center" style={{ maxWidth: '540px', margin: '0 auto' }}>
          <p
            className="text-gradient"
            style={{
              fontSize: 'clamp(6rem, 15vw, 10rem)',
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-0.05em',
              marginBottom: 'var(--space-4)',
            }}
            aria-hidden="true"
          >
            404
          </p>

          <h1
            style={{
              fontSize: 'var(--text-3xl)',
              fontWeight: 700,
              marginBottom: 'var(--space-4)',
            }}
          >
            Page not found
          </h1>

          <p
            style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--color-text-secondary)',
              lineHeight: 'var(--leading-relaxed)',
              marginBottom: 'var(--space-10)',
            }}
          >
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
            Check the URL or head back to the homepage.
          </p>

          <div className="flex items-center justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            <Button to="/" variant="primary" size="lg">
              Go Home
            </Button>
            <Button to="/contact" variant="outline" size="lg">
              Contact Support
            </Button>
          </div>
        </div>
      </Section>
    </div>
  );
}
