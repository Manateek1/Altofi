import { expect, test } from '@playwright/test'

for (const path of ['/', '/dashboard-preview']) {
  test(`financial actions remain disabled in both previews on ${path}`, async ({ page }) => {
    await page.goto(path)

    for (const name of ['Compact dashboard preview', 'Full dashboard preview']) {
      const preview = page.getByRole('region', { name })
      for (const action of ['Transfer', 'Pay bill', 'Freeze card']) {
        await expect(preview.getByRole('button', { name: action, exact: true })).toBeDisabled()
      }
    }
  })
}
