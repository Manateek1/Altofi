/**
 * AltoFi Navigation Data
 * Centralized navigation structure for header and footer
 */

export const mainNav = [
  {
    label: 'Personal',
    path: '/personal',
    children: [
      { label: 'Overview', path: '/personal' },
      { label: 'Checking', path: '/checking' },
      { label: 'Savings', path: '/savings' },
      { label: 'Cards', path: '/cards' },
      { label: 'Payments', path: '/payments' },
    ],
  },
  {
    label: 'Business',
    path: '/business',
    children: [
      { label: 'Overview', path: '/business' },
      { label: 'Business Checking', path: '/business#checking' },
      { label: 'Expense Cards', path: '/business#cards' },
      { label: 'Payments', path: '/business#payments' },
    ],
  },
  {
    label: 'Security',
    path: '/security',
  },
  {
    label: 'Pricing',
    path: '/pricing',
  },
  {
    label: 'About',
    path: '/about',
  },
];

export const footerLinks = {
  Products: [
    { label: 'Personal Banking', path: '/personal' },
    { label: 'Business Banking', path: '/business' },
    { label: 'Checking', path: '/checking' },
    { label: 'Savings', path: '/savings' },
    { label: 'Cards', path: '/cards' },
    { label: 'Payments', path: '/payments' },
    { label: 'Pricing & Fees', path: '/pricing' },
  ],
  Company: [
    { label: 'About AltoFi', path: '/about' },
    { label: 'Careers', path: '/careers' },
    { label: 'Security', path: '/security' },
    { label: 'Contact', path: '/contact' },
    { label: 'Press', path: '/contact#press' },
  ],
  Resources: [
    { label: 'Help Center', path: '/help' },
    { label: 'Security Practices', path: '/security-practices' },
    { label: 'Accessibility', path: '/accessibility' },
    { label: 'Dashboard Preview', path: '/dashboard' },
  ],
  Legal: [
    { label: 'Terms of Service', path: '/legal/terms' },
    { label: 'Privacy Policy', path: '/legal/privacy' },
    { label: 'Electronic Disclosures', path: '/legal/electronic-communications' },
    { label: 'Deposit Agreement', path: '/legal/deposit-agreement' },
    { label: 'Cardholder Agreement', path: '/legal/cardholder-agreement' },
    { label: 'BSA/AML/KYC', path: '/legal/bsa-aml-kyc' },
    { label: 'All Legal', path: '/legal' },
  ],
};

export const legalDisclaimer =
  'AltoFi is a financial technology company and is not a bank. Banking services are not currently offered. Future banking services, if launched, would be provided by one or more FDIC-insured banking partners, subject to regulatory approval, eligibility, and agreements. AltoFi is not FDIC insured. This website is a product/brand prototype.';
