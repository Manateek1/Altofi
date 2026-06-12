/**
 * AltoFi FAQ Data
 * Organized by category for Help Center and page-specific FAQs
 */

export const generalFAQ = [
  {
    question: 'What is AltoFi?',
    answer: 'AltoFi is an online banking platform concept designed to make money management simple, secure, and modern. We are building a financial technology product that aims to offer checking, savings, cards, and payment features through licensed banking partners.',
  },
  {
    question: 'Is AltoFi a bank?',
    answer: 'No. AltoFi is a financial technology company, not a chartered bank. If banking services are offered in the future, they would be provided through one or more FDIC-insured partner banking institutions, subject to regulatory approval and eligibility.',
  },
  {
    question: 'Is my money FDIC insured?',
    answer: 'AltoFi does not currently offer deposit accounts. If deposit services are launched in the future, deposits would be held at FDIC-insured partner banks, and eligible deposits would be insured up to $250,000 per depositor, per institution.',
  },
  {
    question: 'How do I sign up?',
    answer: 'AltoFi is currently in development. You can join our waitlist to be notified when we launch and get early access to the platform.',
  },
  {
    question: 'What features will AltoFi offer?',
    answer: 'We are building checking and savings accounts, debit and virtual cards, payments and transfers, budgeting tools, and business banking features. All features are subject to regulatory approval and partner agreements.',
  },
  {
    question: 'Is there a mobile app?',
    answer: 'A mobile app is planned for launch. Join the waitlist to be among the first to access the AltoFi mobile experience on iOS and Android.',
  },
];

export const securityFAQ = [
  {
    question: 'How does AltoFi protect my data?',
    answer: 'We plan to use industry-standard 256-bit AES encryption for data at rest and TLS 1.3 for data in transit. Our infrastructure would be hosted on SOC 2 compliant cloud platforms with regular security audits.',
  },
  {
    question: 'What authentication methods will be supported?',
    answer: 'We plan to support multi-factor authentication including biometrics (Face ID, fingerprint), authenticator apps (TOTP), SMS verification, and hardware security keys (FIDO2/WebAuthn).',
  },
  {
    question: 'What happens if I lose my phone or card?',
    answer: 'You would be able to instantly freeze your card and deauthorize devices from any logged-in session or by contacting support. We plan to offer 24/7 fraud support.',
  },
  {
    question: 'How do you handle fraud?',
    answer: 'We plan to implement real-time transaction monitoring using machine learning models to detect unusual patterns. Suspicious transactions would be flagged and you would be notified immediately.',
  },
];

export const pricingFAQ = [
  {
    question: 'Does AltoFi charge monthly fees?',
    answer: 'Our Personal plan is designed to be free with no monthly maintenance fees. Premium and Business plans would have monthly subscription fees for advanced features. All pricing is preliminary and subject to change.',
  },
  {
    question: 'Are there ATM fees?',
    answer: 'We plan to offer access to a nationwide network of fee-free ATMs. ATM fees charged by out-of-network ATM operators may apply. Premium accounts would include ATM fee rebates.',
  },
  {
    question: 'Are there transfer fees?',
    answer: 'Standard ACH transfers are planned to be free. Wire transfers and expedited transfers may have associated fees. Peer-to-peer transfers within AltoFi would be free.',
  },
  {
    question: 'Can I try Premium features for free?',
    answer: 'We plan to offer a free trial period for Premium features when we launch. Join the waitlist to learn more about launch promotions.',
  },
];

export const accountFAQ = [
  {
    question: 'What documents do I need to open an account?',
    answer: 'When accounts become available, you would typically need a valid government-issued photo ID, Social Security Number (SSN) or Individual Taxpayer Identification Number (ITIN), and a US residential address. Business accounts may require additional documentation.',
  },
  {
    question: 'Can I have multiple accounts?',
    answer: 'We plan to support multiple checking and savings accounts under a single login, including the ability to create separate savings vaults for different goals.',
  },
  {
    question: 'Is there a minimum balance requirement?',
    answer: 'Our Personal checking account is designed to have no minimum balance requirement. Some premium features or higher APY tiers may require minimum balances.',
  },
  {
    question: 'How long does it take to open an account?',
    answer: 'We aim to make account opening fast — typically a few minutes with instant identity verification. Some applications may require additional review.',
  },
];

export const helpCategories = [
  {
    title: 'Getting Started',
    icon: '🚀',
    items: ['Creating an account', 'Setting up direct deposit', 'Ordering a debit card', 'Linking external accounts', 'Downloading the mobile app'],
  },
  {
    title: 'Account Management',
    icon: '👤',
    items: ['Updating personal information', 'Changing your password', 'Managing notifications', 'Account statements', 'Closing an account'],
  },
  {
    title: 'Payments & Transfers',
    icon: '💸',
    items: ['Sending money', 'Receiving transfers', 'Bill pay setup', 'International transfers', 'Transfer limits'],
  },
  {
    title: 'Cards',
    icon: '💳',
    items: ['Activating your card', 'Replacing a lost card', 'Card controls', 'Digital wallet setup', 'Dispute a transaction'],
  },
  {
    title: 'Security',
    icon: '🔒',
    items: ['Two-factor authentication', 'Suspicious activity', 'Reporting fraud', 'Device management', 'Password security'],
  },
  {
    title: 'Billing & Fees',
    icon: '💰',
    items: ['Understanding your statement', 'Fee schedule', 'Subscription management', 'Refund requests', 'ATM fee rebates'],
  },
];
