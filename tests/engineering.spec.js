import { test, expect } from '@playwright/test'

test('custom web & app engineering page structure, interactive 3D FAQ, and JSON-LD sync', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))

  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/services/custom-web-app-engineering')

  // Strictly one H1
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText('Custom Web & App Engineering')

  // All required section headings
  for (const heading of [
    '01. Requirement Discovery & Architecture',
    '02. Agile Engineering & Delivery Pipeline',
    '03. Transparent Payment Terms & 100% Handover',
    '04. Ongoing Maintenance & Support',
    'Interactive Engineering FAQ',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible()
  }

  // Interactive FAQ switches state & orb category telemetry
  const telemetry = page.locator('.eng-orb-telemetry')
  await expect(telemetry).toContainText('Code Ownership')
  await page.getByRole('button', { name: /How do milestone payments and change requests work/ }).click()
  await expect(telemetry).toContainText('Payments')
  await expect(page.locator('#faq-panel-payments')).toBeVisible()

  await page.getByRole('button', { name: /What happens after launch if we need new features/ }).click()
  await expect(telemetry).toContainText('Maintenance')

  // JSON-LD sync: Service, BreadcrumbList, FAQPage
  const ldJsonTexts = await page.locator('script[type="application/ld+json"]').allTextContents()
  const parsed = ldJsonTexts.map(txt => JSON.parse(txt))
  expect(parsed.some(s => s['@type'] === 'Service' && s.name === 'Custom Web & App Engineering')).toBe(true)
  expect(parsed.some(s => s['@type'] === 'BreadcrumbList')).toBe(true)
  const faqSchema = parsed.find(s => s['@type'] === 'FAQPage')
  expect(faqSchema).toBeTruthy()
  expect(faqSchema.mainEntity.length).toBe(4)

  // No horizontal overflow
  const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(noOverflow).toBe(true)

  await page.screenshot({ path: 'test-results/engineering-desktop.png', fullPage: true })
  expect(errors).toEqual([])
})

test('custom web & app engineering mobile fallback & layout', async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/services/custom-web-app-engineering')
  await expect(page.locator('h1')).toHaveText('Custom Web & App Engineering')
  await expect(page.locator('.eng-svg-fallback').first()).toBeVisible()
  const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(noOverflow).toBe(true)
})
