import { expect, test } from '@playwright/test'

test('a failed route download leaves a working reload control', async ({ page }) => {
  const module = '**/src/pages/Waitlist.tsx*'
  await page.route(module, (route) => route.abort())
  await page.goto('/waitlist')
  await expect(page.getByRole('alert')).toContainText('could not be loaded')
  await page.unroute(module)
  await page.getByRole('button', { name: 'Reload page' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/waitlist/i)
})
