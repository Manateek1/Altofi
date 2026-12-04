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

for (const { path, submit } of forms) {
  test(`${path} rejects malformed domains and accepts plus addresses with subdomains`, async ({ page }) => {
    await page.goto(path)
    if (path === '/contact') {
      await page.getByLabel('Name', { exact: true }).fill('Alto Tester')
      await page.getByLabel('Topic').selectOption('general')
      await page.getByLabel('Message (').fill('A local test draft')
    } else {
      await page.getByLabel('First name').fill('Alto')
      await page.getByLabel('Last name').fill('Tester')
      await page.getByLabel('Interest').selectOption('personal')
    }
    const email = page.getByLabel('Email', { exact: true })
    for (const address of ['test@example..com', 'test@example.-com', 'test@localhost']) {
      await email.fill(address)
      await page.getByRole('button', { name: submit }).click()
      await expect(email).toHaveAccessibleDescription('Enter a valid email address.')
    }
    await email.fill('alto+test@sub.example.com')
    await page.getByRole('button', { name: submit }).click()
    await expect(page.getByRole('button', { name: path === '/contact' ? 'Edit message' : 'Add another person' })).toBeVisible()
  })
}
