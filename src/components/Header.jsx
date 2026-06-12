import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { mainNav } from '../data/navigation';
import './Header.css';

/**
 * Sticky header with responsive navigation and dropdown menus
 */
export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const location = useLocation();
  const navRef = useRef(null);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveDropdown(null);
  }, [location.pathname]);

  // Scroll detection for header styling
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const toggleDropdown = (label) => {
    setActiveDropdown(activeDropdown === label ? null : label);
  };

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`} role="banner">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="container">
        <nav className="header-nav" ref={navRef} aria-label="Main navigation">
          <Link to="/" className="header-logo" aria-label="AltoFi home">
            <span className="logo-mark">A</span>
            <span className="logo-text">AltoFi</span>
          </Link>

          {/* Desktop Nav */}
          <ul className="header-links" role="menubar">
            {mainNav.map((item) => (
              <li
                key={item.label}
                className={`header-link-item ${item.children ? 'has-dropdown' : ''}`}
                role="none"
              >
                {item.children ? (
                  <>
                    <button
                      className="header-link header-dropdown-trigger"
                      onClick={() => toggleDropdown(item.label)}
                      aria-expanded={activeDropdown === item.label}
                      aria-haspopup="true"
                      role="menuitem"
                    >
                      {item.label}
                      <svg className="dropdown-arrow" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
                        <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    {activeDropdown === item.label && (
                      <ul className="header-dropdown animate-slide-down" role="menu">
                        {item.children.map((child) => (
                          <li key={child.path} role="none">
                            <Link to={child.path} className="header-dropdown-link" role="menuitem">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link to={item.path} className="header-link" role="menuitem">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          {/* Desktop Actions */}
          <div className="header-actions">
            <Link to="/waitlist" className="btn btn-primary btn-sm">
              Join Waitlist
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            className="header-mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            <span className={`hamburger ${mobileOpen ? 'hamburger-open' : ''}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </nav>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}
      <div
        id="mobile-menu"
        className={`mobile-menu ${mobileOpen ? 'mobile-menu-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <nav aria-label="Mobile navigation">
          <ul className="mobile-links">
            {mainNav.map((item) => (
              <li key={item.label}>
                {item.children ? (
                  <div className="mobile-group">
                    <span className="mobile-group-label">{item.label}</span>
                    <ul>
                      {item.children.map((child) => (
                        <li key={child.path}>
                          <Link to={child.path} className="mobile-link" onClick={() => setMobileOpen(false)}>
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <Link to={item.path} className="mobile-link" onClick={() => setMobileOpen(false)}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mobile-actions">
            <Link to="/waitlist" className="btn btn-primary btn-lg w-full" onClick={() => setMobileOpen(false)}>
              Join the Waitlist
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
