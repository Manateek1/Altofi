import { expect, test } from '@playwright/test'

test('the mobile menu scrolls to its last link without moving the page or its toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 568 })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Toggle menu' })
  await toggle.click()
  const menu = page.getByRole('navigation', { name: 'Mobile navigation' })
  const lastLink = menu.getByRole('link', { name: 'Join the Waitlist' })
  await lastLink.scrollIntoViewIfNeeded()
  await expect(lastLink).toBeInViewport()
  await expect(toggle).toBeInViewport()
  expect(await menu.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('the primary navigation marks only the exact legal page as current', async ({ page }) => {
  for (const [path, name] of [['/legal/privacy', 'Privacy'], ['/legal', 'Legal Center']]) {
    await page.goto(path)
    const nav = page.getByRole('navigation', { name: 'Primary navigation' })
    await nav.getByRole('button', { name: 'Legal' }).click()
    const current = nav.locator('a[aria-current="page"]')
    await expect(current).toHaveCount(1)
    await expect(current).toHaveAccessibleName(new RegExp('^' + name))
  }
})
