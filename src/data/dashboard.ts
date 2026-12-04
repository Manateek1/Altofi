const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const deposits = [
  { name: 'Operating checking', cents: 1_243_018, detail: 'Mock available balance', trend: '+4.2%' },
  { name: 'Reserve savings', cents: 3_185_024, detail: 'APY placeholder', trend: '+1.8%' },
]
const cardSpend = { name: 'Team card spend', cents: 398_000, detail: 'Month-to-date preview', trend: '-8.0%' }
const totalDepositCents = deposits.reduce((total, account) => total + account.cents, 0)
const cashflow = [
  { label: 'Income', dollars: 6200 },
  { label: 'Bills', dollars: 2800 },
  { label: 'Savings', dollars: 500 },
]
const largestFlow = Math.max(0, ...cashflow.map((item) => item.dollars))

export const dashboardData = {
  balance: usd.format(totalDepositCents / 100),
  accountHealth: [
    { label: 'Cash runway', value: '8.4 mo', status: 'Healthy' },
    { label: 'Bills due', value: '$2,840', status: 'Review' },
    { label: 'Card policy', value: '6 rules', status: 'Draft' },
  ],
  accounts: [...deposits, cardSpend].map(({ cents, ...account }) => ({
    ...account,
    balance: usd.format(cents / 100),
  })),
  cashflow: cashflow.map(({ label, dollars }) => ({
    label,
    value: usd.format(dollars),
    percent: largestFlow > 0 ? (dollars / largestFlow) * 100 : 0,
  })),
  disabledActions: ['Transfer', 'Pay bill', 'Freeze card'],
  transactions: [
    { name: 'Payroll preview', detail: 'Mock direct deposit', amount: '+$6,250.00' },
    { name: 'Studio lease', detail: 'Scheduled bill preview', amount: '-$2,100.00' },
    { name: 'Card spend', detail: 'Team software category', amount: '-$318.42' },
  ],
  transfers: [
    { name: 'Savings goal', detail: 'Planned recurring transfer', amount: '$500.00' },
    { name: 'Vendor payment', detail: 'Approval required preview', amount: '$1,240.00' },
  ],
  insights: [
    'Subscription spend is 8% above the mock baseline.',
    'Payroll buffer remains above the preview target.',
    'Two devices would require re-authentication in a production build.',
  ],
  securityAlerts: [
    { name: 'MFA status', detail: 'Required before launch', status: 'Planned' },
    { name: 'New device alert', detail: 'Mock alert only', status: 'Preview' },
    { name: 'Card freeze', detail: 'Disabled non-functional control', status: 'Concept' },
  ],
}
