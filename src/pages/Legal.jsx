import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Section, { SectionHeader } from '../components/Section';
import Card from '../components/Card';
import LegalNotice from '../components/LegalNotice';
import { legalIndex } from '../data/legal';

/**
 * Legal Index Page
 * Displays all legal/compliance documents as a navigable card grid.
 *
 * TODO: Add search/filter for legal documents
 * TODO: Add "last updated" badge to each card when content is finalized
 */
export default function Legal() {
  return (
    <div className="page page-legal">
      <SEO
        title="AltoFi | Legal"
        description="AltoFi legal documents, compliance information, and regulatory disclosures."
      />

      {/* Page Header */}
      <header className="page-header">
        <div className="container">
          <SectionHeader
            title="Legal & Compliance"
            subtitle="Review our legal documents, policies, and regulatory disclosures. All documents are provided for transparency and informational purposes."
          />
        </div>
      </header>

      {/* Draft Notice */}
      <Section size="sm">
        <LegalNotice>
          All documents below are drafts and must be reviewed by legal counsel before use.
        </LegalNotice>
      </Section>

      {/* Legal Documents Grid */}
      <Section>
        <div className="feature-grid feature-grid-2">
          {legalIndex.map((doc) => (
            <Link
              key={doc.path}
              to={doc.path}
              style={{ textDecoration: 'none', color: 'inherit' }}
              aria-label={`Read ${doc.title}`}
            >
              <Card
                title={doc.title}
                description={doc.description}
                icon="📄"
                className="legal-card"
              />
            </Link>
          ))}
        </div>
      </Section>

      {/* Bottom Legal Notice */}
      <Section size="sm">
        <LegalNotice />
      </Section>
    </div>
  );
}
