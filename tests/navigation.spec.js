import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error })
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()) })
  // Navigation checks are deterministic and never call the production backend.
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))
  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Main navigation', exact: true })).toBeVisible()
})

for (const width of [390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`navigation ${width}px ${theme}: fits, exposes all services, and dismisses`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.locator('.site-header').evaluate((el, mode) => el.classList.toggle('dark', mode === 'dark'), theme)
      if (width < 1024) await page.getByRole('button', { name: 'Open menu', exact: true }).click()
      const nav = page.getByRole('navigation', { name: width < 1024 ? 'Mobile navigation' : 'Main navigation', exact: true })
      await nav.getByRole('button', { name: 'Solutions', exact: true }).click()
      await expect(nav.getByRole('link', { name: /App Maintenance & Support/ })).toBeVisible()
      await expect(page.locator(width < 1024 ? '#mobile-menu' : '#desktop-solutions')).toHaveCSS('opacity', '1')
      expect(await page.locator('.site-header').evaluate(el => [...el.querySelectorAll('a,button')].filter(e => e.getClientRects().length).every(e => {
        const r = e.getBoundingClientRect()
        return r.left >= 0 && r.right <= innerWidth + 1 && r.height >= 44
      }))).toBe(true)
      await page.screenshot({ path: `test-results/navigation-${width}-${theme}.png` })
      await page.keyboard.press('Escape')
      await expect(nav.getByRole('button', { name: 'Solutions', exact: true })).toHaveAttribute('aria-expanded', 'false')
      if (width < 1024) {
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Open menu', exact: true })).toBeFocused()
        await expect(page.locator('main')).not.toHaveAttribute('inert', '')
      }
    })
  }
}

test('desktop keyboard disclosure, outside dismissal and skip link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const solutions = page.getByRole('button', { name: 'Solutions', exact: true })
  await solutions.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /Web & App Growth Systems/ }).first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(solutions).toBeFocused()
  await solutions.click()
  await page.locator('main').click({ position: { x: 20, y: 600 } })
  await expect(solutions).toHaveAttribute('aria-expanded', 'false')
})

test('mobile focus stays in navigation; route changes and resizing release scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open menu', exact: true }).click()
  await page.getByRole('button', { name: 'Review OpenMNC on Google', exact: true }).last().focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'OpenMNC home', exact: true })).toBeFocused()
  await page.getByRole('navigation', { name: 'Mobile navigation', exact: true }).getByRole('link', { name: 'About', exact: true }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  await page.getByRole('button', { name: 'Open menu', exact: true }).click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
})

test('reduced motion and new palette text contrast', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  for (const dark of [false, true]) {
    const ratios = await page.locator('.site-header').evaluate((el, dark) => {
      el.classList.toggle('dark', dark)
      const style = getComputedStyle(el)
      function luminance(name) {
        const hex = style.getPropertyValue(name).trim().slice(1)
        const values = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
      }
      return [['--text', '--ui-surface'], ['--ui-muted', '--ui-surface'], ['--ui-link', '--ui-surface'], ['--ui-on-primary', '--primary'], ['--ui-link', '--secondary'], ['--ui-muted', '--secondary']].map(pair => {
        const values = pair.map(luminance).sort((a, b) => b - a)
        return (values[0] + 0.05) / (values[1] + 0.05)
      })
    }, dark)
    ratios.forEach(ratio => expect(ratio).toBeGreaterThanOrEqual(4.5))
  }
})
