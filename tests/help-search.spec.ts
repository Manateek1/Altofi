import { expect, test } from '@playwright/test'

test('queries match category text and FAQ answers, and clearing restores both lists', async ({ page }) => {
  await page.goto('/help')
  const search = page.getByRole('searchbox', { name: 'Search help topics' })
  const questions = page.locator('.faq-item')
  const noResults = page.getByText('No matching help topics.', { exact: false })
  const securityCategory = page.getByRole('heading', { name: 'Security', exact: true })
  await expect(questions.first()).toBeVisible()
  const initialCount = await questions.count()

  await search.fill('  MOCK BALANCES  ')
  await expect(questions).toHaveCount(1)
  await questions.locator('summary').click()
  await expect(questions.getByText(/It uses mock balances/)).toBeVisible()
  await expect(noResults).toHaveCount(0)

  await search.fill('device controls')
  await expect(securityCategory).toBeVisible()
  await expect(questions).toHaveCount(0)
  await expect(noResults).toHaveCount(0)

  await search.fill('zzzzzz')
  await expect(noResults).toBeVisible()
  await search.clear()
  await expect(noResults).toHaveCount(0)
  await expect(securityCategory).toBeVisible()
  await expect(questions).toHaveCount(initialCount)
})

test('help search retains its name and displays a keyboard focus ring', async ({ page }) => {
  await page.goto('/help')
  await page.keyboard.press('Tab')
  const search = page.getByRole('searchbox', { name: 'Search help topics' })
  await search.focus()
  await expect(search).toBeFocused()
  await expect(search).toHaveCSS('outline-style', 'solid')
  await search.fill('card')
  await expect(search).toHaveAccessibleName('Search help topics')
})
