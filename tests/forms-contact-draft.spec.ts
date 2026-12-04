import { expect, test } from '@playwright/test'

test('contact draft can be reviewed, edited, and prepared again', async ({ page }) => {
  await page.goto('/contact')
  await page.getByLabel('Name', { exact: true }).fill('Alto Tester')
  await page.getByLabel('Email', { exact: true }).fill('alto@example.com')
  await page.getByLabel('Topic').selectOption('business')
  await page.getByLabel('Message (').fill('First line\nSecond line')
  await page.getByRole('button', { name: 'Prepare Message' }).click()

  const draft = page.getByRole('textbox', { name: 'Prepared message' })
  await expect(draft).toHaveValue('Name: Alto Tester\nEmail: alto@example.com\nTopic: Business\n\nFirst line\nSecond line')
  await page.getByRole('button', { name: 'Edit message' }).click()
  await expect(page.getByLabel('Topic')).toHaveValue('business')
  await expect(page.getByLabel('Message (')).toHaveValue('First line\nSecond line')
  await page.getByLabel('Message (').fill('Revised')
  await page.getByRole('button', { name: 'Prepare Message' }).click()
  await expect(draft).toHaveValue(/Revised$/)
})
