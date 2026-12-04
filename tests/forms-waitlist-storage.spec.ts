import { expect, test, type Page } from '@playwright/test'

async function fillWaitlist(page: Page) {
  await page.goto('/waitlist')
  await page.getByLabel('First name').fill('Alto')
  await page.getByLabel('Last name').fill('Tester')
  await page.getByLabel('Email', { exact: true }).fill('alto@example.com')
  await page.getByLabel('Interest').selectOption('personal')
}

for (const operation of ['getItem', 'setItem'] as const) {
  test(`waitlist keeps the form available when storage ${operation} fails`, async ({ page }) => {
    await fillWaitlist(page)
    await page.evaluate((method) => {
      const original = Storage.prototype[method]
      Object.defineProperty(Storage.prototype, method, {
        configurable: true,
        writable: true,
        value() {
          Storage.prototype[method] = original
          throw new DOMException('Storage unavailable', 'QuotaExceededError')
        },
      })
    }, operation)

    await page.getByRole('button', { name: 'Join the Waitlist' }).click()
    await expect(page.getByRole('alert')).toContainText('could not save')
    await expect(page.getByLabel('First name')).toHaveValue('Alto')
    await page.getByRole('button', { name: 'Join the Waitlist' }).click()
    await expect(page.getByRole('button', { name: 'Add another person' })).toBeVisible()
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('altofi.waitlist')!).length)).toBe(1)
  })
}

for (const stored of ['{', '{}', '']) {
  test(`waitlist preserves unreadable stored data (${JSON.stringify(stored)})`, async ({ page }) => {
    await fillWaitlist(page)
    await page.evaluate((value) => localStorage.setItem('altofi.waitlist', value), stored)
    await page.getByRole('button', { name: 'Join the Waitlist' }).click()

    await expect(page.getByRole('alert')).toContainText('could not be read')
    expect(await page.evaluate(() => localStorage.getItem('altofi.waitlist'))).toBe(stored)

    await page.evaluate(() => localStorage.setItem('altofi.waitlist', '[{"id":"existing"}]'))
    await page.getByRole('button', { name: 'Join the Waitlist' }).click()
    await expect(page.getByRole('button', { name: 'Add another person' })).toBeVisible()
    const entries = await page.evaluate(() => JSON.parse(localStorage.getItem('altofi.waitlist')!))
    expect(entries).toHaveLength(2)
    expect(entries[0]).toEqual({ id: 'existing' })
  })
}

test('undo removes only the current waitlist entry', async ({ page }) => {
  await fillWaitlist(page)
  await page.evaluate(() => {
    localStorage.setItem('altofi.waitlist', '[{"id":"earlier"}]')
    localStorage.setItem('unrelated', 'keep')
  })
  await page.getByRole('button', { name: 'Join the Waitlist' }).click()
  await expect(page.getByRole('button', { name: 'Remove my entry' })).toBeVisible()
  // A different tab can have appended another entry after this confirmation opened.
  await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('altofi.waitlist')!)
    localStorage.setItem('altofi.waitlist', JSON.stringify([...stored, { id: 'later' }]))
  })
  await page.getByRole('button', { name: 'Remove my entry' }).click()
  await expect(page.getByRole('status')).toContainText('Entry removed')
  const values = await page.evaluate(() => ({
    waitlist: JSON.parse(localStorage.getItem('altofi.waitlist')!),
    unrelated: localStorage.getItem('unrelated'),
  }))
  expect(values).toEqual({ waitlist: [{ id: 'earlier' }, { id: 'later' }], unrelated: 'keep' })
})

test('failed undo retains the entry and can be retried', async ({ page }) => {
  await fillWaitlist(page)
  await page.getByRole('button', { name: 'Join the Waitlist' }).click()
  const remove = page.getByRole('button', { name: 'Remove my entry' })
  await expect(remove).toBeVisible()
  const original = await page.evaluate(() => {
    const value = localStorage.getItem('altofi.waitlist')!
    localStorage.setItem('altofi.waitlist', 'invalid')
    return value
  })
  await remove.click()
  await expect(page.getByRole('alert')).toContainText('could not be read')
  expect(await page.evaluate(() => localStorage.getItem('altofi.waitlist'))).toBe('invalid')
  await page.evaluate((value) => localStorage.setItem('altofi.waitlist', value), original)
  await remove.click()
  await expect(page.getByRole('status')).toContainText('Entry removed')
  expect(await page.evaluate(() => localStorage.getItem('altofi.waitlist'))).toBeNull()
  await page.getByRole('button', { name: 'Add another person' }).click()
  await expect(page.getByLabel('Email', { exact: true })).toHaveValue('')
})
