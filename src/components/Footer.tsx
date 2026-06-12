import { Link } from 'react-router-dom'
import { brand, footerGroups, requiredDisclaimer } from '../data/site'
import { Button } from './Button'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__top">
          <div>
            <Link className="brand" to="/" aria-label="AltoFi home">
              <span className="brand__mark" aria-hidden="true" />
              <span className="brand__name">AltoFi</span>
            </Link>
            <p className="lead" style={{ color: 'rgba(255,255,255,.72)', marginTop: 16 }}>
              Premium fintech interface framework for secure, future-ready financial experiences.
            </p>
            <div className="cta-row" style={{ marginTop: 22 }}>
              <Button href="/waitlist">Join the Waitlist</Button>
              <Button href="/contact" variant="secondary">Contact</Button>
            </div>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            {footerGroups.map((group) => (
              <div key={group.label}>
                <h3>{group.label}</h3>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link to={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-disclaimer">
          <p className="fine-print" style={{ color: 'rgba(255,255,255,.64)' }}>
            {requiredDisclaimer}
          </p>
          <p className="fine-print" style={{ color: 'rgba(255,255,255,.54)', marginTop: 12 }}>
            Contact: {brand.helloEmail} · Support: {brand.supportEmail} · Security: {brand.securityEmail}
          </p>
        </div>
      </div>
    </footer>
  )
}
