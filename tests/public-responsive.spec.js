import { test, expect } from '@playwright/test'

const job = {
  id: 'job-1', title: 'Software Engineer Intern', type: 'full-time', department: 'Engineering',
  location: 'Remote', description: 'Build real software with the team.\nOwn delivery from design to launch.',
  responsibilities: ['Build and review features', 'Work with product and clients'],
  requirements: ['Experience with React', 'Clear communication'],
  benefits: ['Flexible schedule'], working_days: 'Monday to Friday',
}

test.beforeEach(async ({ page }) => {
  await page.route(url => url.pathname.startsWith('/api/'), route => {
    const url = new URL(route.request().url())
    if (url.pathname === '/api/careers/job-1') return route.fulfill({ json: job })
    if (url.pathname === '/api/careers') return route.fulfill({ json: [job] })
    return route.fulfill({ json: url.pathname.includes('settings') ? {} : [] })
  })
})

for (const width of [375, 768, 1280]) {
  test(`public routes fit ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/', '/services', '/services/custom-web-app-engineering', '/services/social-media-growth-systems', '/services/app-transfer-and-database-migration', '/services/vibe-coded-app-audit-and-fixing', '/services/app-maintenance-and-support', '/career-guidance', '/careers/job-1', '/contact', '/blog']) {
      await page.goto(route)
      await expect(page.locator('.site-header')).toBeVisible()
      const sizes = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }))
      expect(sizes.document, `${route}: document overflow at ${width}px`).toBeLessThanOrEqual(width + 1)
      expect(sizes.body, `${route}: body overflow at ${width}px`).toBeLessThanOrEqual(width + 1)
    }
    await page.goto('/careers/job-1')
    await expect(page.locator('.job-type-badge')).toHaveText('internship')
    await expect(page.getByRole('heading', { name: 'Role Overview' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Responsibilities' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Requirements' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Copy Link' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Apply Now/ }).first()).toBeVisible()
    await page.goto('/contact')
    await expect(page.getByText('What do you want to discuss?', { exact: false }).first()).toBeVisible()
    await expect(page.getByText('Add more context (optional)')).toBeVisible()
    const form = page.locator('.contact-form')
    const bounds = await form.evaluate(el => { const r = el.getBoundingClientRect(); return { left:r.left,right:r.right,width:innerWidth } })
    expect(bounds.left).toBeGreaterThanOrEqual(15)
    expect(bounds.right).toBeLessThanOrEqual(width - 15)
    await expect(form.getByRole('textbox', { name: /Full Name/ })).toBeVisible()
    await expect(form.getByRole('textbox', { name: /Email Address/ })).toBeVisible()
    await expect(form.getByRole('textbox', { name: /Phone \/ WhatsApp/ })).toBeVisible()
    await expect(form.getByRole('combobox', { name: /What do you want to discuss/ })).toBeVisible()
    await expect(form.getByRole('textbox', { name: /Short Message \/ Requirements/ })).toBeVisible()
    await form.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    const top = await page.evaluate(() => ({ form: document.querySelector('.contact-form').getBoundingClientRect().top, nav: document.querySelector('.nav-shell').getBoundingClientRect().bottom }))
    expect(top.form).toBeGreaterThanOrEqual(top.nav)
  })
}

test('contact form requires five fields and sends the selected topic', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await page.goto('/contact')
  const form = page.locator('.contact-form form')
  await form.getByRole('textbox', { name: /Full Name/ }).fill('Example Person')
  await form.getByRole('textbox', { name: /Email Address/ }).fill('example@example.com')
  await form.getByRole('combobox', { name: /What do you want to discuss/ }).selectOption('app-transfer-and-database-migration')
  await form.getByRole('textbox', { name: /Short Message \/ Requirements/ }).fill('I need help moving my app and database.')
  await form.getByRole('button', { name: /Submit B2B Project Inquiry/ }).click()
  await expect(form.getByText('Phone or WhatsApp number is required')).toBeVisible()
  await form.getByRole('textbox', { name: /Phone \/ WhatsApp/ }).fill('+919876543210')
  const submitted = page.waitForRequest(request => request.url().endsWith('/api/contact') && request.method() === 'POST')
  await form.getByRole('button', { name: /Submit B2B Project Inquiry/ }).click()
  const payload = (await submitted).postDataJSON()
  expect(payload).toMatchObject({ name: 'Example Person', email: 'example@example.com', phone: '+919876543210', service_interest: 'app-transfer-and-database-migration', message: 'I need help moving my app and database.' })
})

test('app transfer route renders only app transfer content', async ({ page }) => {
  await page.goto('/services/app-transfer-and-database-migration')
  await expect(page.locator('main article')).toHaveCount(1)
  await expect(page.locator('main article')).toContainText('App Ownership Transfer, Full Database & Infrastructure Migration')
  await expect(page.locator('main article')).not.toContainText('Vibe-Coded & AI-Built App Audit, Security Fix & Production Launch')
  await expect(page.locator('main article')).not.toContainText('Aggregator Commission Leak vs. Direct Ordering System')
})

test('careers cards stay concise and expose three direct actions', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 })
  await page.goto('/careers')
  const card = page.locator('.job-summary-card')
  await expect(card).toHaveCount(1)
  await expect(card.locator('.job-type-badge')).toHaveText('internship')
  await expect(card.getByRole('link', { name: 'View Full Details' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Apply Now' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Copy Link' })).toBeVisible()
  await expect(card.locator('details')).toHaveCount(0)
})

test('service menus close on selection and outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const services = page.getByRole('navigation', { name: 'Main Navigation' }).getByRole('button', { name: 'Services' })
  await services.click()
  await page.locator('main').click({ position: { x: 20, y: 500 } })
  await expect(services).toHaveAttribute('aria-expanded', 'false')
  await services.click()
  await page.locator('#services-menu').getByRole('link', { name: /Custom Web & App Engineering/ }).click()
  await expect(services).toHaveAttribute('aria-expanded', 'false')
  await page.setViewportSize({ width: 375, height: 900 })
  await page.getByRole('button', { name: 'Open menu' }).click()
  const mobileServices = page.getByRole('navigation', { name: 'Mobile Navigation' }).getByRole('button', { name: 'Services' })
  if (await mobileServices.getAttribute('aria-expanded') === 'false') await mobileServices.click()
  await page.getByRole('navigation', { name: 'Mobile Navigation' }).getByRole('link', { name: /Social Media Growth/ }).click()
  await expect(page.getByRole('navigation', { name: 'Mobile Navigation' })).toHaveCount(0)
})
