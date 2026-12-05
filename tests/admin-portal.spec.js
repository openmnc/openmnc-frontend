import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error })
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const path = new URL(route.request().url()).pathname
    const data = path === '/api/auth/me' ? { email: 'owner@example.com', role: 'admin', is_owner: true } : path.includes('settings') ? {} : []
    return route.fulfill({ json: data })
  })
})
for (const width of [390, 768, 1440]) {
  test(`opening editor fits ${width}px and sends complete fields`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => localStorage.setItem('openmnc_admin_token', 'test-only'))
    await page.goto('/admin/careers')
    await page.getByRole('button', { name: '+ Create opening' }).click()
    await page.getByLabel('Role title *', { exact: true }).fill('Platform internship')
    await page.getByLabel('Department *', { exact: true }).fill('Engineering')
    await page.getByLabel('Location *', { exact: true }).fill('Kolkata')
    await page.getByLabel('Stipend range and payout cycle *').fill('INR 5000 / month')
    await page.getByLabel('description', { exact: true }).fill('Build production platform features.')
    await page.getByLabel('Work timings & timezone').fill('10:00–18:00 IST')
    await page.getByLabel('Leave policy', { exact: true }).fill('One day per month')
    await page.getByLabel('Open for applications').check()
    await page.getByRole('heading', { name: 'Create opening', exact: true }).scrollIntoViewIfNeeded()
    await page.screenshot({ path: `test-results/admin-opening-${width}.png` })
    const request = page.waitForRequest(r => r.url().endsWith('/api/careers') && r.method() === 'POST')
    await page.getByRole('button', { name: 'Save & publish opening' }).click()
    const payload = (await request).postDataJSON()
    expect(payload.work_timings).toBe('10:00–18:00 IST')
    expect(payload.is_active).toBe(true)
    expect(payload.stipend_range).toBe('INR 5000 / month')
    expect(payload.leave_policy).toBe('One day per month')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  })
}
test('public careers and blog show no dummy records when empty', async ({ page }) => {
  await page.goto('/careers')
  await expect(page.getByText('No open roles at the moment. Please check back soon.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Apply Now/ })).toHaveCount(0)
  await page.goto('/blog')
  await expect(page.getByText('How Visionary Founders Turn App Ideas into Scalable Realities')).toHaveCount(0)
})
test('tracker requires a private code before fetching', async ({ page }) => {
  await page.goto('/careers/track')
  await expect(page.getByLabel('Private tracking code', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Private tracking code', { exact: true })).toHaveAttribute('required', '')
})
