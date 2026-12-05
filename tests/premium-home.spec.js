import { test, expect } from '@playwright/test'

for (const width of [390, 768, 1440]) {
  test(`premium homepage at ${width}px`, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width, height: 960 })
    await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))
    await page.goto('/')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('.hero-copy')).toHaveCSS('opacity', '1')
    await expect(page.getByRole('link', { name: 'Build with OpenMNC' })).toBeVisible()
    if (width >= 768) {
      await expect(page.locator('.sculpture-stage canvas')).toBeVisible()
      // Wait for the first rendered GPU frames before saving the visual review.
      await page.waitForTimeout(800)
    } else await expect(page.locator('.sculpture-fallback')).toBeVisible()
    await page.screenshot({ path: `test-results/premium-hero-${width}.png` })
    await page.locator('#our-solutions').scrollIntoViewIfNeeded()
    await expect(page.locator('.premium-solution-grid > div').first()).toHaveCSS('opacity', '1')
    await page.screenshot({ path: `test-results/premium-solutions-${width}.png` })
    expect(await page.locator('.premium-home').evaluate(el => [...el.querySelectorAll('.premium-hero-inner, .hero-copy, .premium-solution-card')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 }))).toBe(true)
    expect(errors).toEqual([])
  })
}
test('reduced motion uses static art and the animation can be paused', async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.sculpture-fallback')).toBeVisible()
  await expect(page.locator('.sculpture-stage canvas')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await page.getByRole('button', { name: 'Pause visual animation' }).click()
  await expect(page.locator('.sculpture-fallback')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play visual animation' })).toBeVisible()
})
