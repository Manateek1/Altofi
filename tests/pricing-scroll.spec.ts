import { expect, test } from '@playwright/test'

test('keyboard users can scroll the pricing comparison on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto('/pricing')

  await page.getByRole('main').getByRole('link', { name: 'Join the Waitlist' }).focus()
  await page.keyboard.press('Tab')
  const comparison = page.getByRole('region', { name: 'Pricing comparison' })
  await expect(comparison).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => comparison.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
})
