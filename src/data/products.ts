export type ProductId = 'personal' | 'business' | 'checking' | 'savings' | 'cards' | 'payments'

export type ProductPageContent = {
  id: ProductId
  title: string
  eyebrow: string
  description: string
  badge: string
  heroBullets: string[]
  audience: string
  outcomes: string[]
  journey: Array<{
    step: string
    title: string
    description: string
  }>
  features: Array<{
    title: string
    description: string
    icon: string
  }>
  stats: Array<{
    value: string
    label: string
  }>
  disclosures: string[]
  readiness: Array<{
    label: string
    status: string
  }>
}

export const productPages: Record<ProductId, ProductPageContent> = {
  personal: {
    id: 'personal',
    eyebrow: 'Personal preview',
    title: 'A refined personal finance concept for everyday clarity.',
    description:
      'Explore how AltoFi could bring checking, savings, cards, transfers, budgeting, insights, and mobile controls into one calm interface after future approvals.',
    badge: 'Preview only',
    heroBullets: ['Planned checking and savings surfaces', 'Budgeting and insight concepts', 'Mobile-first controls'],
    audience: 'Individuals who want calmer daily money visibility before any real financial connection exists.',
    outcomes: ['One place for mock balances', 'Spending clarity', 'Visible safety guardrails'],
    journey: [
      {
        step: '01',
        title: 'See the day',
        description: 'Start with mock balances, upcoming bills, and alerts without connecting real accounts.',
      },
      {
        step: '02',
        title: 'Plan the month',
        description: 'Review budget, savings, and card concepts as frontend states pending backend work.',
      },
      {
        step: '03',
        title: 'Confirm guardrails',
        description: 'Security, legal, and partner-bank dependencies stay visible before launch.',
      },
    ],
    features: [
      {
        title: 'Checking workspace',
        description: 'A planned everyday-money view for deposits, bills, card spend, and direct deposit status.',
        icon: 'C',
      },
      {
        title: 'Savings goals',
        description: 'Vault-style goals, automated transfers, and APY placeholders pending final program terms.',
        icon: 'G',
      },
      {
        title: 'Cards and controls',
        description: 'Debit and virtual card concepts with freeze, spend limits, merchant controls, and wallet placeholders.',
        icon: 'V',
      },
      {
        title: 'Transfers and bill planning',
        description: 'Future transfer and bill pay concepts are shown for planning only and do not move money.',
        icon: 'T',
      },
      {
        title: 'Budgeting',
        description: 'Category-level budgeting concepts designed to turn recurring spending into clearer decisions.',
        icon: 'B',
      },
      {
        title: 'Insights',
        description: 'Privacy-conscious insights for cash flow, subscriptions, upcoming bills, and unusual spend.',
        icon: 'I',
      },
    ],
    stats: [
      { value: '0', label: 'Real financial actions in this frontend' },
      { value: '24/7', label: 'Planned alert coverage concept' },
      { value: '100%', label: 'Preview data is mock data' },
    ],
    disclosures: [
      'Personal product concepts are not currently offered and are subject to partner bank, compliance, and legal review.',
      'Transfers, direct deposit, card activity, and bill pay shown here are non-functional previews.',
    ],
    readiness: [
      { label: 'Partner-bank approval', status: 'Required' },
      { label: 'Consumer disclosures', status: 'Draft' },
      { label: 'Backend account system', status: 'Not connected' },
    ],
  },
  business: {
    id: 'business',
    eyebrow: 'Business preview',
    title: 'Operating finance concepts for lean teams and founders.',
    description:
      'A business-facing concept for financial workspaces, expense cards, invoicing, payments, cash visibility, permissions, and treasury planning after future approvals.',
    badge: 'Business concept',
    heroBullets: ['Role-based permissions', 'Expense card controls', 'Cash management planning'],
    audience: 'Founders, operators, and finance teams evaluating future operating-finance workflows.',
    outcomes: ['Team permission clarity', 'Expense policy previews', 'Cash runway visibility'],
    journey: [
      {
        step: '01',
        title: 'Map roles',
        description: 'Preview owner, finance, approver, and employee access before authorization logic exists.',
      },
      {
        step: '02',
        title: 'Review spend',
        description: 'Inspect card, invoice, vendor, and runway states using static mock information.',
      },
      {
        step: '03',
        title: 'Prepare controls',
        description: 'Keep treasury, payments, audit, and KYB dependencies explicit before launch.',
      },
    ],
    features: [
      {
        title: 'Business workspace',
        description: 'A future company finance workspace concept for cash views, approvals, and operational context.',
        icon: 'W',
      },
      {
        title: 'Expense cards',
        description: 'Planned physical and virtual card controls with team budgets, limits, and merchant policies.',
        icon: 'E',
      },
      {
        title: 'Invoicing',
        description: 'Invoice tracking placeholders for status, payment terms, and customer reminders.',
        icon: 'N',
      },
      {
        title: 'Business payments',
        description: 'Future ACH, wire, vendor, and bill pay concepts shown without money movement.',
        icon: 'P',
      },
      {
        title: 'Cash management',
        description: 'Forecasts, reserves, runway markers, and sweep-style treasury planning as design placeholders.',
        icon: 'M',
      },
      {
        title: 'Permissions',
        description: 'Owner, finance, approver, and employee access models pending backend authorization design.',
        icon: 'R',
      },
    ],
    stats: [
      { value: '4', label: 'Role concepts' },
      { value: '0', label: 'External payment submissions' },
      { value: 'Prelaunch', label: 'Treasury and compliance status' },
    ],
    disclosures: [
      'Business product concepts are placeholders and do not create business deposit products or payment capabilities.',
      'Treasury, invoicing, and payment workflows require partner, compliance, and risk approval before launch.',
    ],
    readiness: [
      { label: 'KYB workflow', status: 'Required' },
      { label: 'Role authorization', status: 'Planned' },
      { label: 'Payment operations', status: 'Not connected' },
    ],
  },
  checking: {
    id: 'checking',
    eyebrow: 'Checking preview',
    title: 'A planned checking experience with clear controls and disclosures.',
    description:
      'A concept page for no-monthly-fee placeholder pricing, direct deposit, debit card access, bill pay, mobile deposit, ATM access, and disclosures.',
    badge: 'Subject to approval',
    heroBullets: ['No-monthly-fee placeholder', 'Mobile deposit concept', 'ATM access placeholder'],
    audience: 'People reviewing a future everyday account experience with conservative fee language.',
    outcomes: ['Clear fee placeholders', 'Direct-deposit planning', 'Visible deposit caveats'],
    journey: [
      {
        step: '01',
        title: 'Review account fit',
        description: 'See fee, access, and support placeholders without opening a deposit account.',
      },
      {
        step: '02',
        title: 'Preview movement',
        description: 'Direct deposit, bill pay, card, ATM, and deposit states stay disabled.',
      },
      {
        step: '03',
        title: 'Validate terms',
        description: 'Final agreements, limits, and funds availability remain launch blockers.',
      },
    ],
    features: [
      {
        title: 'Fee placeholder',
        description: 'No monthly maintenance fee is a placeholder and must be validated against final program economics.',
        icon: '$',
      },
      {
        title: 'Direct deposit',
        description: 'Direct deposit status and employer instructions are represented as non-functional UI states.',
        icon: 'D',
      },
      {
        title: 'Debit card',
        description: 'Debit card controls are planned concepts and depend on future card program agreements.',
        icon: 'C',
      },
      {
        title: 'Bill pay',
        description: 'Bill pay previews show scheduling and reminders only; no bill payments can be submitted.',
        icon: 'B',
      },
      {
        title: 'Mobile deposit',
        description: 'Mobile deposit requires eligibility, controls, deposit review, and funds availability terms.',
        icon: 'M',
      },
      {
        title: 'ATM access',
        description: 'ATM access is a placeholder pending network, fee, and geographic availability decisions.',
        icon: 'A',
      },
    ],
    stats: [
      { value: '$0', label: 'Monthly fee placeholder' },
      { value: 'N/A', label: 'ATM network pending' },
      { value: 'Draft', label: 'Disclosures need legal review' },
    ],
    disclosures: [
      'Checking concepts do not represent available deposit accounts, banking services, or final fee schedules.',
      'Direct deposit, mobile deposit, debit card, ATM, and bill pay features require final agreements and controls.',
    ],
    readiness: [
      { label: 'Deposit program terms', status: 'Required' },
      { label: 'Funds availability policy', status: 'Draft' },
      { label: 'Core banking integration', status: 'Not connected' },
    ],
  },
  savings: {
    id: 'savings',
    eyebrow: 'Savings preview',
    title: 'Goal-based savings concepts with APY clearly marked as pending.',
    description:
      'A future savings concept for high-yield placeholder messaging, goals, vaults, automatic savings, APY disclosures, and regulatory notes.',
    badge: 'APY pending',
    heroBullets: ['High-yield placeholder', 'Goals and vaults', 'Automatic savings concepts'],
    audience: 'Customers comparing future savings organization tools while APY remains unannounced.',
    outcomes: ['Goal progress visibility', 'APY discipline', 'Automated transfer previews'],
    journey: [
      {
        step: '01',
        title: 'Set a purpose',
        description: 'Organize mock savings around goals and vaults before any deposit product exists.',
      },
      {
        step: '02',
        title: 'Model contributions',
        description: 'Preview scheduled and round-up savings concepts without moving money.',
      },
      {
        step: '03',
        title: 'Approve yield copy',
        description: 'APY, compounding, eligibility, and limits must be approved before launch.',
      },
    ],
    features: [
      {
        title: 'High-yield placeholder',
        description: 'Any yield language is placeholder copy and must be replaced with approved APY terms if launched.',
        icon: 'Y',
      },
      {
        title: 'Goals',
        description: 'Savings goals show labels, progress, and contribution planning using mock balances.',
        icon: 'G',
      },
      {
        title: 'Vaults',
        description: 'Vaults are planned organization tools for separating funds by purpose inside approved products.',
        icon: 'V',
      },
      {
        title: 'Autosavings',
        description: 'Round-up and scheduled savings ideas are shown as non-functional product concepts.',
        icon: 'A',
      },
      {
        title: 'APY disclosure',
        description: 'APY, compounding, limits, and eligibility must be approved before any public savings offer.',
        icon: '%',
      },
      {
        title: 'Regulatory note',
        description: 'Deposit program terms, partner disclosures, and funds availability need legal review.',
        icon: 'R',
      },
    ],
    stats: [
      { value: 'APY', label: 'Placeholder only' },
      { value: '5', label: 'Mock goal categories' },
      { value: '0', label: 'Real savings products offered now' },
    ],
    disclosures: [
      'No savings product or APY is currently offered by AltoFi.',
      'Any future deposit product would require approved disclosures, partner bank agreements, and eligibility rules.',
    ],
    readiness: [
      { label: 'APY disclosure', status: 'Required' },
      { label: 'Savings eligibility', status: 'Draft' },
      { label: 'Deposit ledger', status: 'Not connected' },
    ],
  },
  cards: {
    id: 'cards',
    eyebrow: 'Cards preview',
    title: 'Debit and virtual card controls designed around confidence.',
    description:
      'Preview card surfaces for debit and virtual cards, freeze and unfreeze, spend limits, merchant controls, and wallet placeholders.',
    badge: 'Card program pending',
    heroBullets: ['Freeze and unfreeze concepts', 'Spend and merchant limits', 'Wallet placeholder'],
    audience: 'Individuals and teams assessing card-control UX before issuer and network approvals.',
    outcomes: ['Visible control states', 'Policy-driven spend', 'Issuer caveats'],
    journey: [
      {
        step: '01',
        title: 'Issue concept cards',
        description: 'Review physical and virtual card surfaces without real credentials.',
      },
      {
        step: '02',
        title: 'Tune controls',
        description: 'Inspect freeze, spend limit, merchant, and wallet states as disabled previews.',
      },
      {
        step: '03',
        title: 'Finalize program',
        description: 'Issuer, network, wallet, cardholder, and dispute terms are required.',
      },
    ],
    features: [
      {
        title: 'Debit card',
        description: 'A planned debit card surface for status, controls, and support paths.',
        icon: 'D',
      },
      {
        title: 'Virtual card',
        description: 'Virtual card concepts for subscriptions, trials, teams, and merchant-specific limits.',
        icon: 'V',
      },
      {
        title: 'Freeze controls',
        description: 'Freeze and unfreeze states are UI previews and do not affect a real payment instrument.',
        icon: 'F',
      },
      {
        title: 'Spend limits',
        description: 'Daily, monthly, category, and team limit concepts pending authorization logic.',
        icon: 'L',
      },
      {
        title: 'Merchant controls',
        description: 'Merchant category and merchant-specific control ideas for higher-confidence spending.',
        icon: 'M',
      },
      {
        title: 'Wallet placeholder',
        description: 'Digital wallet language is a placeholder pending network and issuer approval.',
        icon: 'W',
      },
    ],
    stats: [
      { value: '2', label: 'Card form factors previewed' },
      { value: '0', label: 'Live card credentials' },
      { value: 'Draft', label: 'Issuer terms required' },
    ],
    disclosures: [
      'Card features are not active and require a card issuer, network approvals, and cardholder agreements.',
      'Freeze, unfreeze, spend limit, and wallet UI states are non-functional previews.',
    ],
    readiness: [
      { label: 'Issuer agreement', status: 'Required' },
      { label: 'Cardholder terms', status: 'Draft' },
      { label: 'Authorization engine', status: 'Not connected' },
    ],
  },
  payments: {
    id: 'payments',
    eyebrow: 'Payments preview',
    title: 'Payment concepts for future movement, review, and automation.',
    description:
      'A controlled preview of future ACH, wires, bill pay, P2P, business payments, and API surfaces with no live payment execution.',
    badge: 'No money movement',
    heroBullets: ['ACH and wire concepts', 'Bill pay and P2P previews', 'Future API planning'],
    audience: 'Operators evaluating future movement, approval, and reconciliation patterns.',
    outcomes: ['Payment review discipline', 'Approval visibility', 'API planning'],
    journey: [
      {
        step: '01',
        title: 'Create a request',
        description: 'ACH, wire, bill pay, P2P, and vendor states are represented as static previews.',
      },
      {
        step: '02',
        title: 'Route approval',
        description: 'Review risk, callback, limit, and maker-checker concepts without submission.',
      },
      {
        step: '03',
        title: 'Reconcile safely',
        description: 'Operations, monitoring, returns, and webhooks require approved integrations.',
      },
    ],
    features: [
      {
        title: 'ACH',
        description: 'ACH initiation, limits, and return handling are design placeholders requiring full compliance review.',
        icon: 'A',
      },
      {
        title: 'Wires',
        description: 'Wire request flows are preview-only and would need risk controls, callbacks, and approval workflows.',
        icon: 'W',
      },
      {
        title: 'Bill pay',
        description: 'Bill pay concepts show vendors, dates, and reminders without submitting payments.',
        icon: 'B',
      },
      {
        title: 'P2P',
        description: 'Peer-to-peer payment concepts require eligibility, fraud controls, and partner enablement.',
        icon: 'P',
      },
      {
        title: 'Business payments',
        description: 'Vendor, payroll-adjacent, and approval workflows are modeled for future business use cases.',
        icon: 'V',
      },
      {
        title: 'Future API',
        description: 'API access is a planning placeholder for reconciliations, approvals, and event webhooks.',
        icon: 'I',
      },
    ],
    stats: [
      { value: '$0', label: 'Payments processed by this frontend' },
      { value: '6', label: 'Payment categories previewed' },
      { value: 'Required', label: 'Risk and compliance review' },
    ],
    disclosures: [
      'Payments are not currently available. This site does not submit ACH, wire, card, bill pay, or P2P instructions.',
      'Future payment capabilities would require licensed partners, risk operations, monitoring, and approved agreements.',
    ],
    readiness: [
      { label: 'Risk operations', status: 'Required' },
      { label: 'Payment partner approval', status: 'Required' },
      { label: 'Submission API', status: 'Not connected' },
    ],
  },
}

export const productCards = Object.values(productPages).map((product) => ({
  title: product.title.replace(/\.$/, ''),
  href: `/${product.id}`,
  description: product.description,
  badge: product.badge,
  audience: product.audience,
  outcomes: product.outcomes,
}))
