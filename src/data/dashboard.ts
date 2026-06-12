export const dashboardData = {
  balance: '$48,260.42',
  checking: '$12,430.18',
  savings: '$31,850.24',
  cardSpend: '$3,980.00',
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
