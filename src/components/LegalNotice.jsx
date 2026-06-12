/**
 * Legal notice/disclaimer banner component
 */
export default function LegalNotice({
  children,
  compact = false,
  className = '',
}) {
  const defaultText =
    'AltoFi is a financial technology company and is not a bank. Banking services are not currently offered. Future banking services, if launched, would be provided by one or more FDIC-insured banking partners, subject to regulatory approval, eligibility, and agreements.';

  return (
    <div
      className={`legal-notice ${compact ? 'legal-notice-compact' : ''} ${className}`}
      role="note"
      aria-label="Legal disclaimer"
    >
      <strong>Important Disclosure: </strong>
      {children || defaultText}
    </div>
  );
}
