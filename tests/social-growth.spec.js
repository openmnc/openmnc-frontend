import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const route = '/services/social-media-growth-systems'
test.beforeEach(async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), request => request.fulfill({ json: request.request().url().includes('settings') ? {} : [] }))
})

test('growth content, structured data, interactions and enquiry handoff', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(route)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toHaveText('Social MediaGrowth Systems')
  await expect(page.locator('.sg-section')).toHaveCount(5)
  await expect(page.locator('.sg-plan')).toHaveCount(3)
  await expect(page.locator('link[rel="canonical"][data-rh="true"]')).toHaveAttribute('href', `https://openmnc.com${route}`)
  const schemas = await page.locator('script[type="application/ld+json"][data-rh="true"]').evaluateAll(nodes => nodes.map(node => JSON.parse(node.textContent)))
  expect(schemas.map(schema => schema['@type'])).toEqual(['Service', 'OfferCatalog', 'BreadcrumbList', 'FAQPage'])
  const faq = schemas.find(schema => schema['@type'] === 'FAQPage')
  expect(faq.mainEntity.length).toBe(9)
  for (const item of faq.mainEntity) {
    const button = page.getByRole('button', { name: item.name, exact: true })
    if (await button.getAttribute('aria-expanded') !== 'true') await button.click()
    await expect(page.locator(`#${await button.getAttribute('aria-controls')}`)).toHaveText(item.acceptedAnswer.text)
  }
  await page.getByRole('button', { name: /Engagement & retention/ }).click()
  await expect(page.locator('#growth-step-1')).toBeVisible()
  await expect(page.locator('#growth-step-0')).toBeHidden()
  await page.getByRole('link', { name: 'View Growth Plans' }).click()
  await expect(page).toHaveURL(/#plans$/)
  await page.getByRole('link', { name: 'Start Scaling' }).click()
  await expect(page).toHaveURL(/service=social-media-management&plan=authority-scale/)
  await expect(page.locator('select[name="service_interest"]')).toHaveValue('social-media-management')
  await expect(page.locator('textarea[name="message"]')).toHaveValue(/Authority Scale/)
  expect(errors).toEqual([])
})

for (const width of [1440, 768, 390]) {
  for (const theme of ['dark', 'light']) {
    test(`growth layout and text contrast at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 960 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(route)
      await expect(page.locator('.sg-page')).toBeVisible()
      if (theme === 'light') await page.locator('.premium-site').evaluate(node => node.classList.remove('dark'))
      await expect(page.locator('.sg-static-art').first()).toBeVisible()
      await expect(page.locator('.sg-page canvas')).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      const colors = await page.locator('.sg-page').evaluate(node => {
        const style = getComputedStyle(node)
        return Object.fromEntries(['--text','--bg','--ui-muted','--ui-surface','--ui-link'].map(key => [key,style.getPropertyValue(key).trim()]))
      })
      const luminance = hex => {
        const rgb = hex.replace('#','').match(/../g).map(part => parseInt(part,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
        return rgb[0]*.2126 + rgb[1]*.7152 + rgb[2]*.0722
      }
      for (const foreground of ['--text','--ui-muted','--ui-link']) for (const background of ['--bg','--ui-surface']) {
        const a = luminance(colors[foreground]), b = luminance(colors[background])
        expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5)
      }
      await page.screenshot({ path: `test-results/growth-${width}-${theme}.png`, fullPage: true })
    })
  }
}

test('legacy URLs resolve to growth page', async ({ page }) => {
  for (const legacy of ['/services/social-media-management','/social-media-management']) {
    await page.goto(legacy)
    await expect(page).toHaveURL(new RegExp(`${route}$`))
    await expect(page.locator('.sg-page')).toBeVisible()
  }
})

test('desktop particle scene renders and survives hover and release', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error' && /THREE|shader|WebGL/.test(message.text())) errors.push(message.text()) })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(route)
  const hero = page.locator('.sg-visual-play')
  await expect(hero.locator('canvas')).toBeVisible()
  await expect(hero.locator('canvas')).toHaveAttribute('data-scene-ready', 'true')
  await hero.hover()
  await expect(hero.locator('canvas')).toHaveAttribute('data-motion-phase', 'disperse')
  await expect.poll(async () => Number(await hero.locator('canvas').getAttribute('data-dispersion'))).toBeGreaterThan(.8)
  await page.screenshot({ path: 'test-results/growth-animated-desktop.png' })
  await page.locator('h1').hover()
  await expect(hero.locator('canvas')).toHaveAttribute('data-motion-phase', 'settle')
  await expect(hero.locator('canvas')).toHaveAttribute('data-motion-phase', 'reform')
  await expect(hero.locator('canvas')).toHaveAttribute('data-motion-phase', 'idle')
  await expect(hero.locator('canvas')).toBeVisible()
  const idleFrame = await hero.screenshot()
  // Observe ongoing idle movement over real animation frames, rather than a static canvas.
  await page.evaluate(() => new Promise(resolve => { let count = 0; function frame() { if (++count === 30) resolve(); else requestAnimationFrame(frame) } requestAnimationFrame(frame) }))
  expect((await hero.screenshot()).equals(idleFrame)).toBe(false)
  for (const variant of ['signal', 'funnel', 'broadcast', 'orb']) {
    const scene = page.locator(`.sg-visual-${variant}`)
    await scene.scrollIntoViewIfNeeded()
    await expect(scene.locator('canvas')).toHaveAttribute('data-scene-ready', 'true')
    await scene.hover()
    await expect.poll(async () => Number(await scene.locator('canvas').getAttribute('data-dispersion'))).toBeGreaterThan(.8)
    await scene.screenshot({ path: `test-results/growth-motion-${variant}.png` })
  }
  expect(errors).toEqual([])
})

test('production HTML exposes the content and metadata without JavaScript', async ({ browser }) => {
  const html = await readFile('dist/services/social-media-growth-systems/index.html', 'utf8')
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.route('**/*', route => route.abort())
  await page.setContent(html)
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('h1')).toContainText('Social Media')
  await expect(page.locator('table tbody tr')).toHaveCount(14)
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://openmnc.com${route}`)
  await expect(page.locator('meta[name="description"]')).toHaveCount(1)
  expect(html).toContain('Who owns the accounts and content?')
  expect(html).toContain('FAQPage')
  expect(html).toMatch(/(?:SocialMediaGrowth|social-growth)[^" ]+\.css/)
  await context.close()
})
