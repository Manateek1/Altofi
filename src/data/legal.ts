export type LegalSection = {
  title: string
  body: string
}

export type LegalDocument = {
  slug: string
  title: string
  description: string
  updated: string
  sections: LegalSection[]
}

const reviewNote =
  'Lawyer-review placeholder. This section must be replaced by approved legal terms before any production launch.'

export const legalDocuments: LegalDocument[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    description: 'Placeholder privacy terms for data collection, sharing, cookies, and user choices.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Data collection',
        body: `${reviewNote} AltoFi should define categories of data collected, purposes, retention periods, and consent records.`,
      },
      {
        title: 'Data sharing',
        body: `${reviewNote} Future partners, processors, analytics vendors, fraud providers, and legal disclosures must be listed with clear limits.`,
      },
      {
        title: 'Cookies and analytics',
        body: `${reviewNote} Cookie categories, opt-out mechanics, analytics controls, and monitoring disclosures must be finalized.`,
      },
      {
        title: 'Privacy-first data',
        body: 'The frontend avoids sensitive financial data collection. Production systems need minimization, encryption, access controls, and deletion processes.',
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Use',
    description: 'Placeholder terms for eligibility, prohibited activities, disputes, liability, and updates.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Eligibility',
        body: `${reviewNote} Eligibility, geographic availability, age requirements, business authority, and identity verification rules must be approved.`,
      },
      {
        title: 'Prohibited activities',
        body: `${reviewNote} The final terms must define prohibited use, abuse, sanctions, fraud, illegal activity, and access restrictions.`,
      },
      {
        title: 'Complaints and disputes',
        body: `${reviewNote} Complaint intake, dispute handling, arbitration, regulator escalation, and response timelines must be finalized.`,
      },
      {
        title: 'Liability limits and governing law',
        body: `${reviewNote} Liability caps, indemnities, warranties, governing law, venue, and consumer rights carveouts require counsel review.`,
      },
      {
        title: 'Term changes and closure',
        body: `${reviewNote} The final terms must define notice, effective dates, suspension, termination, account closure, and data retention.`,
      },
    ],
  },
  {
    slug: 'e-sign',
    title: 'E-Sign Consent',
    description: 'Placeholder consent for electronic communications, records, hardware, and withdrawal.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Electronic communications',
        body: `${reviewNote} E-communications, delivery methods, consent records, and categories of electronic disclosures must be approved.`,
      },
      {
        title: 'Hardware and software',
        body: `${reviewNote} Browser, device, PDF, email, and storage requirements must be specific and accessible.`,
      },
      {
        title: 'Withdrawal and paper copies',
        body: `${reviewNote} Withdrawal process, paper copy fees if any, support contact, and impact on services need final legal language.`,
      },
    ],
  },
  {
    slug: 'funds-availability',
    title: 'Funds Availability Policy',
    description: 'Placeholder policy for deposit holds, cutoffs, exceptions, and availability timing.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Availability timing',
        body: `${reviewNote} Any future availability timing depends on partner bank rules, deposit method, cutoff times, risk controls, and regulations.`,
      },
      {
        title: 'Holds and exceptions',
        body: `${reviewNote} Case-by-case holds, new-customer holds, large deposits, redeposited checks, emergency conditions, and notice requirements must be reviewed.`,
      },
      {
        title: 'No current deposit services',
        body: 'AltoFi does not currently offer deposit services. This policy is a placeholder for a future approved program.',
      },
    ],
  },
  {
    slug: 'deposit-agreement',
    title: 'Deposit Agreement',
    description: 'Placeholder deposit agreement for future partner-bank program terms.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Partner bank disclosure',
        body: `${reviewNote} No partner bank has been finalized in this frontend. Future deposit services, if launched, would need licensed banking partners and final agreements.`,
      },
      {
        title: 'FDIC placeholder',
        body: `${reviewNote} FDIC insurance is not available through AltoFi unless a future approved partner-bank program provides eligible deposit accounts and required pass-through conditions are met.`,
      },
      {
        title: 'Account terms',
        body: `${reviewNote} Opening, ownership, fees, statements, interest, overdraft, setoff, closure, death, power of attorney, and error resolution terms must be finalized.`,
      },
    ],
  },
  {
    slug: 'cardholder-agreement',
    title: 'Cardholder Agreement',
    description: 'Placeholder cardholder agreement for debit, virtual card, wallet, disputes, and limits.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Issuer and network',
        body: `${reviewNote} Card issuer, network, wallet provisioning, transaction authorization, declines, limits, and fees require final agreement language.`,
      },
      {
        title: 'Disputes and errors',
        body: `${reviewNote} Unauthorized transfer rights, card disputes, provisional credit, investigation timelines, and consumer/business differences need legal review.`,
      },
      {
        title: 'Controls',
        body: 'Freeze, unfreeze, spend limit, and merchant controls shown in the product preview are not connected to a live card program.',
      },
    ],
  },
  {
    slug: 'bsa-aml-kyc',
    title: 'BSA/AML/KYC Program Notice',
    description: 'Placeholder compliance notice for identity verification, sanctions, monitoring, and records.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Identity verification',
        body: `${reviewNote} Future KYC/KYB, beneficial ownership, sanctions, fraud, and document collection requirements must be defined before onboarding.`,
      },
      {
        title: 'Monitoring and reporting',
        body: `${reviewNote} BSA/AML monitoring, SAR/CTR workflows, sanctions escalation, record retention, and partner responsibilities require compliance approval.`,
      },
      {
        title: 'Eligibility restrictions',
        body: `${reviewNote} Geographic, industry, product, transaction, and risk-based restrictions must be approved and reflected in onboarding flows.`,
      },
    ],
  },
  {
    slug: 'security-practices',
    title: 'Security Practices',
    description: 'Placeholder security practices for encryption, MFA, monitoring, audit, and disclosure intake.',
    updated: 'Draft placeholder',
    sections: [
      {
        title: 'Security controls',
        body: 'Planned controls include encryption, MFA, fraud monitoring, device/session controls, alerts, infrastructure hardening, and privacy-first data minimization.',
      },
      {
        title: 'Audits and validation',
        body: 'Real controls, security audits, partner-bank review, and compliance validation are required before launch.',
      },
      {
        title: 'Security contact',
        body: 'Security reports should be directed to security@altofi.com. A production vulnerability disclosure policy is a TODO.',
      },
    ],
  },
]

export const legalIndexTopics = [
  'Terms and privacy',
  'E-sign and electronic communications',
  'Funds availability placeholder',
  'Deposit and cardholder agreement placeholders',
  'BSA/AML/KYC program notice',
  'Partner bank and FDIC placeholder language',
  'Complaints, disputes, governing law, and liability limits',
  'Prohibited activities, eligibility, account closure, and term changes',
  'Data sharing, cookies, monitoring, and security practices',
]
