import { expect, test } from '@playwright/test'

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
