import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error })
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()) })
  await page.route(url => url.pathname.startsWith('/api/'), route => route.fulfill({ json: route.request().url().includes('settings') ? {} : [] }))
  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Main Navigation', exact: true })).toBeVisible()
})

for (const width of [390, 768, 1024, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`navigation ${width}px ${theme}: fits, exposes all services, and dismisses`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.locator('.premium-site').evaluate((el, mode) => el.classList.toggle('dark', mode === 'dark'), theme)
      if (width < 1024) await page.getByRole('button', { name: 'Open menu', exact: true }).click()
      const nav = page.getByRole('navigation', { name: width < 1024 ? 'Mobile Navigation' : 'Main Navigation', exact: true })
      const servicesBtn = nav.getByRole('button', { name: 'Services', exact: true })
      if (width >= 1024) {
        await servicesBtn.click()
        await expect(page.locator('#services-menu')).toHaveCSS('opacity', '1')
      }
      await expect(nav.getByRole('link', { name: /Custom Web & App Engineering/ })).toBeVisible()
      await expect(nav.getByRole('link', { name: /Restaurant Automation/ })).toBeVisible()
      await expect(nav.getByRole('link', { name: /Social Media Growth/ })).toBeVisible()
      expect(await page.locator('.site-header').evaluate(el => [...el.querySelectorAll('a,button')].filter(e => e.getClientRects().length).every(e => {
        const r = e.getBoundingClientRect()
        return r.left >= 0 && r.right <= innerWidth + 1 && r.height >= 38
      }))).toBe(true)
      await page.screenshot({ path: `test-results/navigation-${width}-${theme}.png` })
      await page.keyboard.press('Escape')
      if (width >= 1024) {
        await expect(servicesBtn).toHaveAttribute('aria-expanded', 'false')
      } else {
        await expect(page.getByRole('button', { name: 'Open menu', exact: true })).toBeFocused()
        await expect(page.locator('main')).not.toHaveAttribute('inert', '')
      }
    })
  }
}

test('desktop keyboard disclosure, outside dismissal, scroll dismissal, and skip link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const services = page.getByRole('button', { name: 'Services', exact: true })
  await services.focus()
  await page.keyboard.press('Enter')
  await expect(services).toHaveAttribute('aria-expanded', 'true')
  await expect(services).toHaveAttribute('aria-controls', 'services-menu')
  await page.keyboard.press('Tab')
  await expect(page.locator('#services-menu').getByRole('link', { name: /Custom Web & App Engineering/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(services).toBeFocused()
  await expect(services).toHaveAttribute('aria-expanded', 'false')

  // Pointerdown outside closes dropdown
  await services.click()
  await expect(services).toHaveAttribute('aria-expanded', 'true')
  await page.locator('main').click({ position: { x: 20, y: 600 } })
  await expect(services).toHaveAttribute('aria-expanded', 'false')

  // Scroll dismisses dropdown
  await services.click()
  await expect(services).toHaveAttribute('aria-expanded', 'true')
  await page.evaluate(() => window.scrollTo(0, 240))
  await expect(services).toHaveAttribute('aria-expanded', 'false')
})

test('mobile focus stays in navigation; route changes and resizing release scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open menu', exact: true }).click()
  await page.getByRole('navigation', { name: 'Mobile Navigation', exact: true }).getByRole('link', { name: 'Book Discovery Call' }).focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'OpenMNC home', exact: true })).toBeFocused()
  await page.getByRole('navigation', { name: 'Mobile Navigation', exact: true }).getByRole('link', { name: 'Blog' }).click()
  await expect(page).toHaveURL(/\/blog$/)
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  await page.getByRole('button', { name: 'Open menu', exact: true }).click()
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
})

test('reduced motion and token palette text contrast', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  for (const dark of [false, true]) {
    const ratios = await page.locator('.site-header').evaluate((el, isDark) => {
      const root = document.querySelector('.premium-site')
      root?.classList.toggle('dark', isDark)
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
