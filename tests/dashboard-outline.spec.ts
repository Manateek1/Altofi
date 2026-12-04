import { expect, test } from '@playwright/test'

for (const path of ['/', '/dashboard-preview']) {
  test(`dashboard landmarks and panel headings on ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('region', { name: 'Compact dashboard preview' })).toBeVisible()
    const fullPreview = page.getByRole('region', { name: 'Full dashboard preview' })
    await expect(fullPreview.getByRole('heading', { level: 3 })).toHaveText([
      'Cash-flow preview', 'Security alerts', 'Recent activity', 'Transfers and insights',
    ])
  })
}
