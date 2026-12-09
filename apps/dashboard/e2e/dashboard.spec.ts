import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 1440, height: 900 } })

test('visitor sees the whole dashboard on one screen', async ({ page }) => {
  await page.goto('./')

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    '$304 billion',
  )
  await expect(page.getByText('Live (simulated)')).toBeVisible()
  const scrolls = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  )
  expect(scrolls).toBe(false)
})

test('visitor zooms into a sector and selects a company', async ({ page }) => {
  await page.goto('./')

  await page
    .getByRole('list', { name: /9 gics sectors/i })
    .getByRole('button', { name: /^financials/i })
    .click()
  await expect(page).toHaveURL(/sector=financials/)

  await page
    .getByRole('list', { name: /financials: 7 companies/i })
    .getByRole('button', { name: /bank of america/i })
    .click()
  await expect(page).toHaveURL(/company=BAC/)
  await expect(
    page.getByRole('heading', { level: 2, name: 'Bank of America' }),
  ).toBeVisible()
})

test('dashboard has no detectable accessibility violations', async ({
  page,
}) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  const { violations } = await new AxeBuilder({ page }).analyze()

  expect(violations).toEqual([])
})
