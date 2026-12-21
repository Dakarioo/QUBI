import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright-core'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import jsQR from 'jsqr'

const server = await preview({ preview: { host: '127.0.0.1', port: 4194, strictPort: true } })
const url = process.env.QUBI_TEST_URL || server.resolvedUrls.local[0]
const failures = []
let checks = 0,
  maxError = 0
async function download(page, name) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name, exact: true }).click(),
  ])
  const bytes = await readFile(await file.path())
  await file.delete()
  return bytes
}
const read = (ctx, n) => ctx.getImageData(0, 0, n, n).data
function decode(data, n, expected, label) {
  assert.equal(jsQR(data, n, n, { inversionAttempts: 'dontInvert' })?.data, expected, label)
}
async function inspect(page, expected, pixels, logo = false) {
  const svg = await download(page, 'SVG')
  const src = await page.locator('.code').getAttribute('src')
  assert.equal(svg.toString(), decodeURIComponent(src.split(',')[1]))
  assert.equal(svg.includes('<image'), logo)
  assert.doesNotMatch(svg.toString(), /href="(?!data:image\/png;base64,)|script|foreignObject/)
  const png = await loadImage(await download(page, 'PNG'))
  assert.equal(png.width, pixels)
  const raster = createCanvas(pixels, pixels).getContext('2d')
  raster.drawImage(png, 0, 0)
  decode(read(raster, pixels), pixels, expected, 'PNG')
  const side = Number(/viewBox="0 0 (\d+)/.exec(svg)[1])
  const n = side * 8
  const doc = await getDocument({
    data: new Uint8Array(await download(page, 'PDF')),
    isEvalSupported: false,
  }).promise
  const pdf = await doc.getPage(1)
  const viewport = pdf.getViewport({ scale: n / 288 })
  const canvas = createCanvas(viewport.width, viewport.height)
  await pdf.render({ canvas, viewport, canvasContext: canvas.getContext('2d') }).promise
  const printed = canvas.getContext('2d').getImageData(side, side, n, n).data
  await doc.destroy()
  decode(printed, n, expected, 'PDF')
  const reference = await page.evaluate(
    async ({ src, n }) => {
      const image = new Image()
      image.src = src
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = n
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image, 0, 0, n, n)
      return canvas.toDataURL()
    },
    { src: 'data:image/svg+xml;base64,' + svg.toString('base64'), n },
  )
  const ctx = createCanvas(n, n).getContext('2d')
  ctx.drawImage(await loadImage(reference), 0, 0)
  const source = read(ctx, n)
  decode(source, n, expected, 'SVG')
  const scale = Math.floor(pixels / side)
  const digital = raster.getImageData(
    Math.floor((pixels - scale * side) / 2),
    Math.floor((pixels - scale * side) / 2),
    side * scale,
    side * scale,
  ).data
  // Sample all module centres, including the margin and logo, at the same logical coordinates.
  for (const [data, step] of [
    [digital, scale],
    [printed, 8],
  ]) {
    let diff = 0
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const a = ((8 * y + 4) * n + 8 * x + 4) * 4
        const b = (Math.floor((y + 0.5) * step) * side * step + Math.floor((x + 0.5) * step)) * 4
        for (let c = 0; c < 3; c++) diff += Math.abs(source[a + c] - data[b + c])
      }
    const error = diff / (3 * side ** 2)
    assert.ok(error < 3, 'RGB delta ' + error)
    maxError = Math.max(error, maxError)
  }
  if (logo)
    for (const data of [source, printed, digital]) {
      const mid = Math.floor(Math.sqrt(data.length / 4) / 2)
      const i = 4 * (mid * 2 * mid + mid)
      assert.ok(data[i] > 220 && data[i + 1] < 60 && data[i + 2] < 60, 'missing red logo')
    }
  checks++
  return side - 8
}
const designs = ['Classic', 'QUBI BOLD', 'Midnight', 'Electric', 'Soft Minimal', 'Coral Punch']
async function suite(browser, engine) {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  p.setDefaultTimeout(8000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (req) => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith(url)) errors.push('external request')
  })
  await p.goto(url + 'studio/?type=text', { waitUntil: 'networkidle' })
  await p.context().setOffline(true)
  const button = (name) => p.getByRole('button', { name, exact: true })
  const panel = (name) => p.locator('summary').filter({ hasText: name })
  async function verdict() {
    const v = p.locator('[data-review]:not([data-review=pending])')
    await v.waitFor()
    return v.getAttribute('data-review')
  }
  async function start(text, level) {
    await button('Contenu').click()
    await p.fill('#field-text', text)
    await p.locator('input[value=' + level + ']').check()
    await p.click('.primary')
    await p.locator('.code').waitFor()
    await p.focus('#designButton')
    await p.keyboard.press('Enter')
    await p.locator('.gallery').waitFor()
  }
  const full = engine === 'chrome'
  for (const [i, level] of (full ? ['L', 'H', 'Q', 'M'] : ['H']).entries()) {
    const text = i % 2 ? 'QUBI – création locale 🚀 / '.repeat(11) : 'Studio QR'
    await start(text, level)
    for (const [j, name] of designs.entries()) {
      const size = [512, 1024, 2048][(j + i) % 3]
      await p.selectOption('.resolution select', String(size))
      await p.locator('.gallery button').nth(j).click()
      const label = [engine, name, level, size, text.length].join(' ')
      try {
        assert.equal(await verdict(), 'verified')
        assert.equal(await p.locator('.previewText strong').innerText(), name)
        if (full || j === 3) console.log(label, await inspect(p, text, size), 'modules')
      } catch (e) {
        failures.push([label, e.message])
        console.error(label, e.message)
      }
    }
  }
  const text = 'https://example.org/studio'
  await start(text, 'H')
  await p.selectOption('.resolution select', '1024')
  await p.locator('.gallery button').nth(2).click()
  await panel('Logo central').focus()
  await p.keyboard.press('Enter')
  const upload = p.locator('input[type=file]')
  await upload.setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from('<svg/>') })
  await p.locator('.logoTools [role=alert]').waitFor()
  const image = createCanvas(90, 90)
  const paint = image.getContext('2d')
  paint.fillStyle = '#ff0000'
  paint.fillRect(0, 0, 90, 90)
  paint.fillStyle = 'blue'
  paint.fillRect(0, 0, 90, 16)
  for (const format of ['jpeg', 'webp', 'png']) {
    await upload.setInputFiles({
      name: 'logo.' + format,
      mimeType: 'image/' + format,
      buffer: image.toBuffer('image/' + format),
    })
    await p.locator('.uploadLine img').waitFor()
    await p.getByText('Remplacer', { exact: true }).waitFor()
    assert.equal(await verdict(), 'verified')
  }
  for (const size of ['Petit', 'Moyen']) {
    await p.locator('.sizes button').filter({ hasText: size }).click()
    assert.equal(await verdict(), 'verified')
    console.log(engine, 'logo', size, await inspect(p, text, 1024, true))
  }
  for (const width of [320, 375, 390, 768, 920, 1024, 1440]) {
    await p.setViewportSize({ width, height: 844 })
    for (const section of ['Couleurs', 'Modules et repères', 'Logo central']) {
      await panel(section).click()
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        engine + ' ' + section,
      )
    }
  }
  await button('Retirer le logo').click()
  await upload.setInputFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  })
  await p.locator('.logoTools [role=alert]').waitFor()
  await button('Réinitialiser').click()
  await panel('Modules et repères').click()
  await button('Dots').click()
  await button('Rounded').last().click()
  assert.equal(await verdict(), 'verified')
  await panel('Couleurs').click()
  await p.locator('.paletteList button').nth(1).click()
  assert.equal(await verdict(), 'verified')
  await button('Couleurs par défaut').click()
  assert.equal(await p.getByLabel('Centres · HEX').inputValue(), '#000000')
  if (full) {
    await p.getByLabel('Centres · HEX').fill('#787878')
    assert.equal(await verdict(), 'failed')
    assert.equal(await p.locator('.formats button:disabled').count(), 3)
  }
  await p.getByLabel('Centres · HEX').fill('#FF0000')
  assert.equal(await verdict(), 'risk')
  assert.equal(await p.locator('.formats button:enabled').count(), 3)
  await p.getByLabel('Modules · HEX').fill('#FFFFFF')
  assert.equal(await verdict(), 'failed')
  assert.equal(await p.locator('.formats button:disabled').count(), 3)
  await button('Appliquer Classic').click()
  assert.equal(await verdict(), 'verified')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('.gallery button').nth(1).click()
  await p.locator('.mini').click()
  await p.locator('#preview:focus').waitFor()
  assert.equal(await verdict(), 'verified')
  await p.evaluate(() => {
    window.Worker = undefined
  })
  await p.selectOption('.resolution select', '512')
  assert.equal(await verdict(), 'unavailable')
  assert.equal(await p.locator('.formats button:disabled').count(), 3)
  assert.deepEqual(errors, [])
  console.log(engine, 'controls OK')
}
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['chrome', 'firefox', 'webkit']) {
    const browser = await { chrome: chromium, firefox, webkit }[name].launch(
      name === 'chrome' ? { channel: process.env.QUBI_BROWSER || 'chrome' } : {},
    )
    try {
      await suite(browser, name)
    } finally {
      await browser.close()
    }
  }
  console.log(checks, 'triplets decoded, maximum mean RGB error', maxError)
  assert.deepEqual(failures, [])
} finally {
  await server.close()
}
