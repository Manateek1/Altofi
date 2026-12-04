import { expect, test } from '@playwright/test'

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
