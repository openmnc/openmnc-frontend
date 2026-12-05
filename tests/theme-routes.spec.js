import { test, expect } from '@playwright/test'

const publicRoutes = ['/services', '/services/custom-web-app-engineering', '/solutions/custom-web-app-development', '/about', '/blog', '/careers', '/career-guidance', '/contact', '/careers/track']
const adminRoutes = ['/admin/dashboard', '/admin/services', '/admin/blogs', '/admin/careers', '/admin/applications', '/admin/contacts', '/admin/team', '/admin/settings']
for (const route of [...publicRoutes, ...adminRoutes]) {
  test(`shared theme ${route}`, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width: 1440, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    if (route.startsWith('/admin/')) await page.addInitScript(() => localStorage.setItem('openmnc_admin_token', 'local-ui-test-only'))
    await page.route(url => url.pathname.startsWith('/api/'), request => {
      const path = new URL(request.request().url()).pathname
      return request.fulfill({ json: path.includes('/auth/me') ? { email: 'preview@example.test', role: 'admin' } : path.includes('/auth/team') ? { members: [], invitations: [] } : path.includes('settings') ? {} : [] })
    })
    await page.goto(route)
    await expect(page.locator(route.startsWith('/admin/') ? '.premium-admin' : '.premium-site')).toBeVisible()
    await expect(page.locator('h1').first()).toBeVisible()
    await page.screenshot({ path: `test-results/route-${route.replaceAll('/', '-')}.png` })
    expect(errors).toEqual([])
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('h1').first()).toBeVisible()
    await page.screenshot({ path: `test-results/mobile-${route.replaceAll('/', '-')}.png` })
  })
}
