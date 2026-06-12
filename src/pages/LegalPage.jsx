import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Button from '../components/Button';
import LegalNotice from '../components/LegalNotice';
import { legalPages } from '../data/legal';
import './LegalPage.css';

/**
 * Reusable Legal Page Component
 * Renders a full legal document based on a pageKey prop that maps
 * into the legalPages data object.
 *
 * TODO: Add print-friendly stylesheet
 * TODO: Add table of contents sidebar for longer documents
 * TODO: Add "copy link to section" functionality
 */
export default function LegalPage({ pageKey }) {
  const page = legalPages[pageKey];

  // Guard: if the key doesn't match a legal page, show fallback
  if (!page) {
    return (
      <div className="page page-legal-detail">
        <SEO title="AltoFi | Legal Document Not Found" />
        <Section>
          <div className="text-center">
            <h2>Document Not Found</h2>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-4)' }}>
              The legal document you&apos;re looking for could not be found.
            </p>
            <Button to="/legal" variant="primary" style={{ marginTop: 'var(--space-8)' }}>
              View All Legal Documents
            </Button>
          </div>
        </Section>
      </div>
    );
  }

  return (
    <div className="page page-legal-detail">
      <SEO
        title={`AltoFi | ${page.title}`}
        description={`${page.title} — AltoFi legal document.`}
      />

      {/* Page Header */}
      <header className="page-header">
        <div className="container">
          <nav aria-label="Breadcrumb" className="legal-breadcrumb">
            <Link to="/legal">Legal</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{page.title}</span>
          </nav>
          <SectionHeader title={page.title} />
          <p className="legal-last-updated">
            <strong>Last Updated:</strong> {page.lastUpdated}
          </p>
        </div>
      </header>

      {/* Draft Notice Banner */}
      <Section size="sm">
        <div className="legal-draft-banner" role="alert">
          <span aria-hidden="true">⚠️</span>
          <p>
            <strong>Draft Document:</strong> This document is a draft and has not been reviewed by
            legal counsel. It must not be relied upon as a binding legal agreement.
          </p>
        </div>
      </Section>

      {/* Document Sections */}
      <Section>
        <div className="legal-content">
          {page.sections.map((section, index) => (
            <article
              key={index}
              className="legal-section"
              id={`section-${index}`}
            >
              <h3 className="legal-section-heading">{section.heading}</h3>
              <p className="legal-section-content">{section.content}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* Bottom Legal Notice & Navigation */}
      <Section size="sm">
        <LegalNotice />
        <div className="legal-nav-footer">
          <Button to="/legal" variant="secondary">
            ← Back to Legal Documents
          </Button>
          <Button to="/contact" variant="outline">
            Contact Us
          </Button>
        </div>
      </Section>
    </div>
  );
}
