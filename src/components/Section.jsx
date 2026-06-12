/**
 * Reusable Section wrapper component
 */
export default function Section({
  children,
  variant = 'default',
  size = 'md',
  id,
  className = '',
  ...props
}) {
  const sectionClasses = [
    'section',
    size === 'sm' ? 'section-sm' : '',
    size === 'lg' ? 'section-lg' : '',
    variant === 'dark' ? 'section-dark' : '',
    variant === 'alt' ? 'section-alt' : '',
    variant === 'primary' ? 'section-primary' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <section id={id} className={sectionClasses} {...props}>
      <div className="container">
        {children}
      </div>
    </section>
  );
}

/**
 * Section header with title and optional subtitle
 */
export function SectionHeader({ title, subtitle, badge, className = '' }) {
  return (
    <div className={`section-header ${className}`}>
      {badge && <span className="badge mb-4" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>{badge}</span>}
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}
