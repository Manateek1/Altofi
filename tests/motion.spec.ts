import { expect, test } from '@playwright/test'

test('reduced motion disables smooth scrolling and product card movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = page.locator('.product-card').first()
  await card.hover()
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  await expect(card).toHaveCSS('transition-duration', '0s')
  await expect(card).toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth')
})
