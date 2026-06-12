export type FAQItem = {
  question: string
  answer: string
}

export const homeFAQs: FAQItem[] = [
  {
    question: 'Is AltoFi currently a bank?',
    answer:
      'No. AltoFi is a financial technology concept and is not currently a bank. Banking services are not currently offered.',
  },
  {
    question: 'Can I open an account or move money here?',
    answer:
      'No. This frontend is a concept preview. It does not open accounts, collect sensitive financial information, or move money.',
  },
  {
    question: 'What happens when I join the waitlist?',
    answer:
      'Your entry is saved locally in this browser for frontend demonstration purposes. A production implementation needs backend storage, consent records, email delivery, and privacy review.',
  },
  {
    question: 'Are fees, APY, cards, and payments final?',
    answer:
      'No. Pricing, APY, card, payment, deposit, and funds availability language is placeholder copy pending partner, legal, and compliance review.',
  },
]

export const helpCategories = [
  {
    title: 'Getting started',
    description: 'Waitlist status, concept availability, eligibility placeholders, and launch timing.',
    questions: ['How do I join the waitlist?', 'When will AltoFi launch?', 'Can I invite my team?'],
  },
  {
    title: 'Security',
    description: 'MFA, device controls, privacy, alerts, and security contact paths.',
    questions: ['How will MFA work?', 'How do I report a security issue?', 'What data is collected?'],
  },
  {
    title: 'Legal and disclosures',
    description: 'Terms, privacy, e-sign, deposit, cardholder, funds availability, and AML/KYC placeholders.',
    questions: ['Where are the legal placeholders?', 'Is FDIC insurance available?', 'What needs lawyer review?'],
  },
  {
    title: 'Products',
    description: 'Personal, business, checking, savings, cards, payments, and dashboard preview topics.',
    questions: ['Are cards live?', 'Can I send ACH or wires?', 'Is the dashboard connected to real data?'],
  },
]

export const helpFAQs: FAQItem[] = [
  ...homeFAQs,
  {
    question: 'Who do I contact for support?',
    answer: 'Use support@altofi.com for support questions and security@altofi.com for security reports.',
  },
  {
    question: 'Is the dashboard preview functional?',
    answer:
      'No. It uses mock balances, mock transactions, preview alerts, and disabled action concepts so no real bank action is implied.',
  },
]
