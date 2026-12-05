import { test, expect } from '@playwright/test'
for (const route of ['/services/custom-web-app-engineering','/services/restaurant-automation','/solutions/custom-web-app-development']) {
 test(`sand morph ${route}`, async ({page}) => {
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error' && /shader|WebGLProgram/.test(m.text()))errors.push(m.text())})
  await page.setViewportSize({width:1440,height:960})
  await page.route(url=>url.pathname.startsWith('/api/'),r=>r.fulfill({json:{}}))
  await page.goto(route)
  const canvas=page.locator('.eng-canvas-host canvas').first()
  await expect(canvas).toBeVisible()
  await canvas.hover({position:{x:200,y:180}})
  await page.waitForTimeout(900)
  await page.mouse.move(1000,340,{steps:15})
  await page.screenshot({path:`test-results/sand-${route.split('/').pop()}-hover.png`})
  await page.mouse.move(80,850)
  await page.waitForTimeout(2000)
  await page.screenshot({path:`test-results/sand-${route.split('/').pop()}-restored.png`})
  expect(errors).toEqual([])
 })
}
