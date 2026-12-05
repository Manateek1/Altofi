import { expect, test } from '@playwright/test'

test('a fresh legal deep link renders from the static build and links back to the site root', async ({ page }) => {
  const response = await page.goto('legal/funds-availability/')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/funds availability/i)
  const home = page.getByRole('banner').getByRole('link', { name: 'AltoFi home' })
  await expect(home).toHaveAttribute('href', '/Altofi/')
  await home.click()
  await expect(page).toHaveURL(/\/Altofi\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/finance/i)
})

test('unknown routes have no static entry and the Pages error document loads the app', async ({ page, request }) => {
  expect((await request.get('missing-page/')).status()).toBe(404)
  const response = await page.goto('404.html')
  expect(response?.status()).toBe(200)
  await expect(page).toHaveTitle(/not found/i)
})
