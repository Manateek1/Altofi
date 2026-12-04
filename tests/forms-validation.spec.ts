import { expect, test } from '@playwright/test'

const forms = [
  { path: '/contact', submit: 'Prepare Message', ids: ['contact-name', 'contact-email', 'contact-topic', 'contact-message'] },
  { path: '/waitlist', submit: 'Join the Waitlist', ids: ['waitlist-first-name', 'waitlist-last-name', 'waitlist-email', 'waitlist-interest'] },
]

for (const { path, submit, ids } of forms) {
  test(`${path} exposes field errors and puts keyboard focus on the first one`, async ({ page }) => {
    await page.goto(path)
    await page.getByRole('button', { name: submit }).click()
    await expect(page.locator(`#${ids[0]}`)).toBeFocused()
    for (const id of ids) {
      const field = page.locator(`#${id}`)
      await expect(field).toHaveAttribute('required', '')
      await expect(field).toHaveAttribute('aria-invalid', 'true')
      await expect(field).toHaveAccessibleDescription(/.+/)
    }
    await page.locator(`#${ids[0]}`).fill('Alto')
    await expect(page.locator(`#${ids[0]}`)).not.toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator(`#${ids[0]}`)).toHaveAccessibleDescription('')
    await page.getByRole('button', { name: submit }).click()
    await expect(page.locator(`#${ids[1]}`)).toBeFocused()
    await expect(page.locator('form [required]')).toHaveCount(ids.length)
  })
}
