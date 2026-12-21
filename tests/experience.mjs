import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright-core'

const engines = { chrome: chromium, firefox, webkit }
const widths = [320, 375, 390, 768, 1024, 1366, 1440]
const repo = 'https://github.com/Dakarioo/QUBI'
const server = await preview({
  preview: { host: '127.0.0.1', port: Number(process.env.QUBI_TEST_PORT || 4193), strictPort: true },
})
const url = process.env.QUBI_TEST_URL || server.resolvedUrls.local[0]

async function demo(page, src) {
  const data = await page.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const canvas = document.createElement('canvas')
    const w = (canvas.width = img.naturalWidth),
      h = (canvas.height = img.naturalHeight)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    return window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h)?.data
  }, src)
  assert.equal(data, repo, 'Démo ' + page.viewportSize().width)
}
async function check(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(6000)
  await page.addInitScript({ path: 'node_modules/jsqr/dist/jsQR.js' })
  const issues = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && (!req.url().startsWith(url) || req.method() !== 'GET'))
      issues.push(req.url())
  })
  async function go(path = '') {
    await page.goto(url + path)
    await page.locator('h1').waitFor()
    await page.evaluate(() => document.fonts.ready)
  }
  async function size(width) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  }
  for (const path of ['', 'studio/', 'faq/', 'privacy/']) {
    await go(path)
    assert.equal(await page.locator('h1').count(), 1)
    assert.match(await page.title(), /QUBI/)
    if (!path) {
      const scripts = await page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((name) => name.endsWith('.js')),
      )
      assert.ok(scripts.some((name) => name.includes('/Home-')))
      assert.ok(!scripts.some((name) => name.includes('/Studio-')))
      await demo(page, url + 'art/demo.svg')
      assert.equal(await page.locator('.demoTicket').getAttribute('href'), repo)
    }
    for (const w of widths) {
      await size(w)
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        w,
        'overflow /' + path + ' ' + w,
      )
      if (!path) {
        const capture = await page.locator('.demoTicket').screenshot({ animations: 'disabled' })
        await demo(page, 'data:image/png;base64,' + capture.toString('base64'))
      }
    }
  }
  console.log('28 contrôles de largeur · 8 lectures de la démo')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await size(390)
  await go()
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
  // Windows WebKit skips anchors with its default keyboard settings.
  if (browser.browserType().name() === 'webkit') await page.locator('.skip').focus()
  else await page.keyboard.press('Tab')
  await page.locator('.skip:focus-visible').waitFor()
  await page.keyboard.press('Enter')
  await page.locator('#main:focus').waitFor()
  const menu = page.locator('.menuTrigger')
  await menu.focus()
  await page.keyboard.press('Enter')
  await page.locator('dialog[open]').waitFor()
  await page.keyboard.press('Tab')
  assert.ok(await page.locator('dialog :focus-visible').count())
  await page.keyboard.press('Escape')
  await page.locator('.menuTrigger:focus').waitFor()
  await menu.click()
  await page.locator('.mobileMenu a[href$="/faq/"]').click()
  await page.waitForURL(/\/faq\/?$/)
  const first = page.locator('summary').first()
  await first.focus()
  assert.equal(await page.locator('summary').count(), 8)
  await page.keyboard.press('Enter')
  await page.locator('details[open]').waitFor()
  await page.keyboard.press('Space')
  await page.locator('details[open]').waitFor({ state: 'detached' })
  await page.locator('footer a[href$="/privacy/"]').click()
  await page.locator('.privacyPage').waitFor()
  await page.locator('footer a[href$="/#fonctionnalites"]').click()
  await page.locator('#fonctionnalites:focus').waitFor()
  await page.locator('.heroActions a[href$="/studio/"]').click()
  await page.locator('[data-state=empty]').waitFor()
  const radio = page.locator('input[name=kind]:checked')
  assert.equal(await radio.inputValue(), 'url')
  await radio.focus()
  await page.keyboard.press('ArrowRight')
  await page.locator('#field-text').waitFor()
  await page.keyboard.press('ArrowLeft')
  await page.fill('#field-url', 'ftp://example.org')
  await page.locator('.primary').click()
  await page.locator('[data-state=invalid]').waitFor()
  await page.locator('#field-url[aria-invalid=true]:focus').waitFor()
  await page.fill('#field-url', 'https://example.org')
  await page.locator('.primary').click()
  await page.locator('#preview:focus [data-state=ready]').waitFor()
  await size(320)
  const matrix = await page.locator('.code').boundingBox()
  const panel = await page.locator('.canvas').boundingBox()
  assert.ok(matrix.x >= panel.x && matrix.x + matrix.width <= panel.x + panel.width)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await page.locator('.returnToForm').click()
  await page.locator('#field-url:focus').waitFor()
  await page.fill('#field-url', 'https://example.org/test')
  await page.locator('[data-state=modified]').waitFor()
  assert.equal(await page.locator('.code').count(), 0)
  const fields = {
    url: 'url',
    text: 'text',
    email: 'email',
    phone: 'phone',
    sms: 'phone',
    wifi: 'ssid',
    contact: 'firstName',
  }
  await size(1366)
  for (const [type, id] of Object.entries(fields)) {
    await page.locator('header .brand').first().click()
    await page.locator('.formatList a[href$="/studio/?type=' + type + '"]').click()
    await page.locator('#field-' + id).waitFor()
    assert.equal(await radio.inputValue(), type)
    if (type === 'wifi') {
      await page.fill('#field-password', 'Exemple local')
      await page.locator('input[value=url]').check()
      await page.locator('input[value=wifi]').check()
      assert.equal(await page.inputValue('#field-password'), '')
    }
  }
  await go('studio/?type=unknown')
  assert.equal(await radio.inputValue(), 'url')
  assert.deepEqual(issues, [])
  console.log('Navigation, menu, clavier, FAQ, mouvement réduit, états et 7 présélections OK')
}

try {
  const names = process.argv.slice(2)
  for (const name of names.length ? names : ['chrome']) {
    const browser = await engines[name].launch(
      name === 'chrome' ? { channel: process.env.QUBI_BROWSER || 'chrome' } : {},
    )
    try {
      console.log(name, browser.version())
      await check(browser)
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
