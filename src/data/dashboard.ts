const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const deposits = [
  { name: 'Operating checking', cents: 1_243_018, detail: 'Mock available balance', trend: '+4.2%' },
  { name: 'Reserve savings', cents: 3_185_024, detail: 'APY placeholder', trend: '+1.8%' },
]
const cardSpend = { name: 'Team card spend', cents: 398_000, detail: 'Month-to-date preview', trend: '-8.0%' }
const totalDepositCents = deposits.reduce((total, account) => total + account.cents, 0)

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
  cashflow: [
    { label: 'Income', value: '$6.2k', percent: 78 },
    { label: 'Bills', value: '$2.8k', percent: 46 },
    { label: 'Savings', value: '$500', percent: 32 },
  ],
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
