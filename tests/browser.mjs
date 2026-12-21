import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium } from 'playwright-core'

const server = await preview({ preview: { host: '127.0.0.1', port: 4192, strictPort: true } })
const url = server.resolvedUrls.local[0]
let browser

const longLink = 'https://example.org/articles/' + 'test-'.repeat(130) + '?q=1&b=2#fin'
const sampleContact = {
  lastName: 'Dupré',
  firstName: 'Ana',
  organization: 'A;B',
  job: 'Design',
  phone: '+33 6 12 34 56 78',
  email: 'ana@example.org',
  url: 'https://example.org',
}
const examples = [
  ['url', { url: 'https://exemple.fr' }, 'https://exemple.fr'],
  ['url', { url: longLink }, longLink],
  ['text', { text: 'Été, île & façade\nà bientôt !' }, 'Été, île & façade\nà bientôt !'],
  ['text', { text: '👋 🌍 你好' }, '👋 🌍 你好'],
  [
    'email',
    { email: 'test@example.org', subject: 'A & B', message: 'Été\n2026' },
    'mailto:test@example.org?subject=A%20%26%20B&body=%C3%89t%C3%A9%0D%0A2026',
  ],
  ['phone', { phone: '+33 6 12 34 56 78' }, 'tel:+33612345678'],
  [
    'sms',
    { phone: '+33 6 12 34 56 78', message: 'Tu viens ?' },
    'sms:+33612345678?body=Tu%20viens%20%3F',
  ],
  [
    'wifi',
    { ssid: 'Été;5G,:"', password: 'test;123,456\\', hidden: true },
    'WIFI:T:WPA;S:Été\\;5G\\,\\:\\";P:test\\;123\\,456\\\\;H:true;;',
  ],
  ['wifi', { security: 'nopass', ssid: 'Libre', hidden: false }, 'WIFI:T:nopass;S:Libre;;'],
  [
    'contact',
    sampleContact,
    [
      'BEGIN:VCARD',
      'VERSION:4.0',
      'FN:Ana Dupré',
      'N:Dupré;Ana;;;',
      'ORG:A\\;B',
      'TITLE:Design',
      'TEL;VALUE=uri:tel:+33612345678',
      'EMAIL:ana@example.org',
      'URL:https://example.org',
      'END:VCARD',
      '',
    ].join('\r\n'),
  ],
]

async function choose(page, kind) {
  await page.locator('input[name=kind][value=' + kind + ']').check()
}
async function submit(page) {
  await page.locator('.primary').click()
  await page.locator('button.primary:enabled').waitFor()
}
async function decode(page, src) {
  return page.evaluate(async (uri) => {
    const image = new Image()
    image.src = uri
    await image.decode()
    const canvas = document.createElement('canvas')
    const width = (canvas.width = image.naturalWidth)
    const height = (canvas.height = image.naturalHeight)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const data = ctx.getImageData(0, 0, width, height).data
    const code = window.jsQR(data, width, height, { inversionAttempts: 'dontInvert' })
    const modules = code ? 17 + 4 * code.version : 0
    const moduleWidth = Math.floor(width / (modules + 8))
    const border = 4 * moduleWidth
    let clean = true
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = 4 * (y * width + x)
        const isEdge = x < border || x >= width - border || y < border || y >= height - border
        if (data[i + 3] !== 255 || (isEdge && data[i] !== 255)) clean = false
      }
    return { payload: code?.data, width, height, clean }
  }, src)
}
async function exportData(page, format, filename) {
  const wait = page.waitForEvent('download')
  await page.getByRole('button', { name: format, exact: true }).click()
  const file = await wait
  assert.equal(file.suggestedFilename(), filename)
  const buffer = await readFile(await file.path())
  await file.delete()
  return buffer
}
try {
  browser = await chromium.launch({ channel: process.env.QUBI_BROWSER || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' })
  // Separate jsQR instance to verify the downloaded files.
  await page.addInitScript({ path: 'node_modules/jsqr/dist/jsQR.js' })
  const issues = []
  page.setDefaultTimeout(6000)
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (e) => {
    if (e.type() === 'error') issues.push(e.text())
  })
  page.on('requestfailed', (req) =>
    console.error('Requête échouée', new URL(req.url()).pathname.slice(0, 70)),
  )
  page.on('request', (req) => {
    if (
      !req.url().startsWith('data:') &&
      !req.url().startsWith('blob:') &&
      (!req.url().startsWith(url) || req.method() !== 'GET' || new URL(req.url()).search)
    )
      issues.push('Unexpected request')
  })
  await page.goto(url + 'studio/', { waitUntil: 'networkidle' })
  for (const w of [320, 375, 390, 768, 920, 1024, 1366, 1440]) {
    await page.setViewportSize({ width: w, height: 850 })
    for (const kind of new Set(examples.map((row) => row[0]))) {
      await choose(page, kind)
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        w,
        'overflow ' + kind + ' ' + w,
      )
      assert.equal(await page.locator('.formats button:disabled').count(), 3)
    }
  }
  await page.locator('.help').click()
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('dialog').count(), 0)
  await choose(page, 'url')
  await page.evaluate(() => {
    window.previewStates = []
    const badge = document.querySelector('[data-state]')
    new MutationObserver(() => window.previewStates.push(badge.dataset.state)).observe(badge, {
      attributes: true,
      attributeFilter: ['data-state'],
    })
  })
  await page.fill('#field-url', 'ftp://example.org')
  await submit(page)
  await page.locator('.error').waitFor()
  assert.deepEqual(await page.evaluate(() => window.previewStates), ['busy', 'invalid'])
  assert.equal(await page.locator('.code').count(), 0)
  await page.evaluate(() => document.fonts.ready)
  await page.context().setOffline(true)
  for (const [i, [kind, fields, expected]] of examples.entries()) {
    await page.setViewportSize({ width: i % 2 ? 390 : 1440, height: 880 })
    await choose(page, kind)
    for (const [name, value] of Object.entries(fields)) {
      if (name === 'hidden') await page.locator('.check input').setChecked(value)
      else if (name === 'security') await page.selectOption('#field-security', value)
      else await page.fill('#field-' + name, value)
    }
    assert.equal(await page.locator('.formats button:disabled').count(), 3)
    const size = [512, 1024, 2048][i % 3]
    await page.selectOption('.resolution select', String(size))
    await page.getByText('PNG · ' + size + ' px sélectionnés.').waitFor()
    await submit(page)
    await page.locator('.code').waitFor()
    await page.locator('[data-state=ready]').waitFor()
    const source = await page.locator('.code').getAttribute('src')
    const svg = await exportData(page, 'SVG', 'qubi-' + kind + '-m.svg')
    await page.getByText('Téléchargement SVG demandé au navigateur.').waitFor()
    assert.equal(svg.toString(), decodeURIComponent(source.split(',')[1]))
    const png = await exportData(page, 'PNG', 'qubi-' + kind + '-m-' + size + 'px.png')
    await page.getByText('Téléchargement PNG demandé au navigateur.').waitFor()
    for (const [format, uri] of [
      ['preview', source],
      ['svg', 'data:image/svg+xml;base64,' + svg.toString('base64')],
      ['png', 'data:image/png;base64,' + png.toString('base64')],
    ]) {
      const check = await decode(page, uri)
      assert.equal(check.payload, expected, kind + ' ' + format)
      assert.equal(check.width, check.height)
      if (format === 'png') assert.equal(check.width, size)
      assert.ok(check.clean)
    }
    console.log(kind, size, 'PNG, SVG, aperçu OK')
  }
  await choose(page, 'text')
  await page.fill('#field-text', 'é'.repeat(700))
  await page.locator('input[value=H]').check()
  await page.locator('.summary').waitFor()
  await submit(page)
  await page.locator('.summary').waitFor()
  assert.equal(await page.locator('.code').count(), 0)
  await page.locator('input[value=Q]').check()
  await submit(page)
  await page.locator('.code').waitFor()
  await page.locator('input[value=L]').check()
  await page.locator('[data-state=modified]').waitFor()
  assert.equal(await page.locator('.code').count(), 0)
  assert.equal(await page.locator('.formats button:disabled').count(), 3)
  assert.deepEqual(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]),
    [0, 0, ''],
  )
  assert.deepEqual(issues, [])
  console.log(
    'Chrome',
    browser.version(),
    '· 30 décodages hors ligne, 56 contrôles de largeur, aucun incident console ou réseau observé.',
  )
} finally {
  await browser?.close()
  await server.close()
}
