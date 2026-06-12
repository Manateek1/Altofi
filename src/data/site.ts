export const brand = {
  name: 'AltoFi',
  tagline: 'Financial technology concept',
  helloEmail: 'hello@altofi.com',
  supportEmail: 'support@altofi.com',
  businessEmail: 'business@altofi.com',
  pressEmail: 'press@altofi.com',
  securityEmail: 'security@altofi.com',
}

export const requiredDisclaimer =
  'AltoFi is a financial technology concept and is not currently a bank. Banking services are not currently offered. Future banking services, if launched, would be provided by licensed banking partners, subject to approval, eligibility, and final agreements.'

export type NavLink = {
  label: string
  href: string
  description?: string
}

export type NavGroup = {
  label: string
  links: NavLink[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Products',
    links: [
      { label: 'Personal', href: '/personal', description: 'Everyday money concepts for individuals.' },
      { label: 'Business', href: '/business', description: 'Operating finance previews for teams.' },
      { label: 'Checking', href: '/checking', description: 'Planned checking experience placeholder.' },
      { label: 'Savings', href: '/savings', description: 'Goals, vaults, and APY placeholder.' },
      { label: 'Cards', href: '/cards', description: 'Debit and virtual card controls concept.' },
      { label: 'Payments', href: '/payments', description: 'Future ACH, wires, bill pay, and APIs.' },
    ],
  },
  {
    label: 'Trust',
    links: [
      { label: 'Security', href: '/security', description: 'Controls, monitoring, alerts, and review notes.' },
      { label: 'Pricing', href: '/pricing', description: 'Transparent placeholder pricing model.' },
      { label: 'Dashboard Preview', href: '/dashboard-preview', description: 'Non-functional product interface preview.' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'About', href: '/about', description: 'Concept, principles, and launch readiness.' },
      { label: 'Contact', href: '/contact', description: 'General, support, business, press, and security contacts.' },
      { label: 'Help Center', href: '/help', description: 'Searchable support categories and common questions.' },
      { label: 'Careers', href: '/careers', description: 'Early-stage hiring placeholder.' },
    ],
  },
  {
    label: 'Legal',
    links: [
      { label: 'Legal Center', href: '/legal', description: 'Lawyer-review placeholders and disclosures.' },
      { label: 'Privacy', href: '/legal/privacy', description: 'Data practices placeholder.' },
      { label: 'Terms', href: '/legal/terms', description: 'Platform terms placeholder.' },
      { label: 'E-Sign', href: '/legal/e-sign', description: 'Electronic communications placeholder.' },
      { label: 'Accessibility', href: '/accessibility', description: 'Accessibility commitment placeholder.' },
    ],
  },
]

export const footerGroups: NavGroup[] = [
  navGroups[0],
  navGroups[1],
  {
    label: 'Support',
    links: [
      { label: 'Help Center', href: '/help' },
      { label: 'Contact', href: '/contact' },
      { label: 'Security Practices', href: '/legal/security-practices' },
      { label: 'Accessibility', href: '/accessibility' },
    ],
  },
  {
    label: 'Legal',
    links: [
      { label: 'Privacy', href: '/legal/privacy' },
      { label: 'Terms', href: '/legal/terms' },
      { label: 'Deposit Agreement', href: '/legal/deposit-agreement' },
      { label: 'Cardholder Agreement', href: '/legal/cardholder-agreement' },
      { label: 'BSA/AML/KYC', href: '/legal/bsa-aml-kyc' },
    ],
  },
]

export const seoDefaults = {
  title: 'AltoFi | Financial technology concept',
  description:
    'AltoFi is a premium financial technology concept focused on secure, modern money experiences. Join the waitlist for updates.',
  image: '/og-placeholder.svg',
}

export const launchReadinessTodos = [
  'TODO: Select and contract with licensed banking partners before presenting regulated banking services.',
  'TODO: Complete partner-bank review, compliance validation, legal review, risk assessment, and product approvals.',
  'TODO: Build backend services, authentication, authorization, audit logging, encrypted storage, and session controls.',
  'TODO: Implement database persistence, transactional email, waitlist lifecycle emails, analytics, monitoring, and alerting.',
  'TODO: Integrate KYC/KYB, BSA/AML workflows, sanctions screening, fraud operations, disputes, complaints, and record retention.',
  'TODO: Build payments, ACH, wire, bill pay, card issuing, mobile deposit, and funds availability integrations only after approval.',
]
