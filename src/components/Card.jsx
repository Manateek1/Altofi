/**
 * Reusable Card component with variants
 */
export default function Card({
  children,
  icon,
  title,
  description,
  variant = 'default',
  className = '',
  onClick,
  ...props
}) {
  const classes = [
    'card',
    variant === 'flat' ? 'card-flat' : '',
    variant === 'glass' ? 'card-glass' : '',
    className,
  ].filter(Boolean).join(' ');

  // If icon/title/description provided, render structured card
  if (title) {
    return (
      <div className={classes} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} {...props}>
        {icon && <div className="card-icon" aria-hidden="true">{icon}</div>}
        <h3 className="card-title">{title}</h3>
        {description && <p className="card-description">{description}</p>}
        {children}
      </div>
    );
  }

  // Otherwise render children directly
  return (
    <div className={classes} onClick={onClick} {...props}>
      {children}
    </div>
  );
}
