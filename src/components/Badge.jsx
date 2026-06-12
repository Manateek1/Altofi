/**
 * Badge component for labels, tags, and status indicators
 */
export default function Badge({
  children,
  variant = 'default',
  className = '',
  ...props
}) {
  const classes = [
    'badge',
    variant !== 'default' ? `badge-${variant}` : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
}
