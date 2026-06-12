import { Link } from 'react-router-dom';
import { footerLinks, legalDisclaimer } from '../data/navigation';
import './Footer.css';

/**
 * Full-featured footer with organized link groups and legal disclaimer
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        {/* Main Footer */}
        <div className="footer-main">
          {/* Brand Column */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo" aria-label="AltoFi home">
              <span className="logo-mark">A</span>
              <span className="logo-text">AltoFi</span>
            </Link>
            <p className="footer-tagline">
              Modern online banking, designed around you.
            </p>
            <div className="footer-contact">
              <a href="mailto:hello@altofi.com" className="footer-contact-link">
                hello@altofi.com
              </a>
            </div>
          </div>

          {/* Link Groups */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group} className="footer-group">
              <h3 className="footer-group-title">{group}</h3>
              <ul className="footer-group-links">
                {links.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Legal Disclaimer */}
        <div className="footer-disclaimer" role="note" aria-label="Legal disclaimer">
          <p>{legalDisclaimer}</p>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} AltoFi, Inc. All rights reserved.
          </p>
          <div className="footer-bottom-links">
            <Link to="/legal/privacy">Privacy</Link>
            <Link to="/legal/terms">Terms</Link>
            <Link to="/accessibility">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
