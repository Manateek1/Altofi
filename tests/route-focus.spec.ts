import { expect, test } from '@playwright/test'

test('a footer link moves focus and scroll to the new page', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'Personal' })
  await link.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await link.focus()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await link.press('Enter')
  await expect(page).toHaveURL('/personal')
  await expect(page.getByRole('main')).toBeFocused({ timeout: 1500 })
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('initial page load leaves focus available for the skip link', async ({ page }) => {
  await page.goto('/personal')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})
