import { expect, test } from '@playwright/test'

test('a product URL still opens after reload', async ({ page }) => {
  await page.goto('/savings')
  await expect(page).toHaveTitle(/savings/i)
  const heading = await page.getByRole('heading', { level: 1 }).innerText()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
})

test('an unknown URL offers a way home and preserves browser history', async ({ page }) => {
  await page.goto('/unlisted-page')
  await expect(page).toHaveTitle(/not found/i)
  await page.getByRole('main').getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page).toHaveURL('/')
  await page.goBack()
  await expect(page).toHaveTitle(/not found/i)
})
