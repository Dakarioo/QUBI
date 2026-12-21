import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import pkg from '../package.json' with { type: 'json' }

const hosted = process.env.QUBI_TEST_URL
const server = hosted ? null : await preview({ preview: { port: 4198, strictPort: true } })
const url = hosted || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: process.env.QUBI_BROWSER || 'chrome' })
try {
  if (hosted) assert.equal(hosted, pkg.homepage)
  assert.equal(new URL(url).pathname, '/QUBI/')
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  ctx.setDefaultTimeout(15000)
  const issues = []
  const missing = url + 'page-inconnue/'
  ctx.on('request', (req) => {
    if (!/^https?:/.test(req.url())) return
    const target = new URL(req.url())
    if (
      req.method() !== 'GET' ||
      !req.url().startsWith(url) ||
      (target.search && req.url() !== url + 'studio/?type=wifi')
    )
      issues.push('Requête imprévue')
  })
  ctx.on('response', (res) => {
    if (res.status() >= 400 && res.url() !== missing) issues.push(res.url())
  })
  ctx.on('weberror', (err) => issues.push(err.error().message))
  const p = await ctx.newPage()
  const paths = ['', 'studio/', 'library/', 'batch/', 'faq/', 'privacy/']
  for (const path of paths) {
    const res = await p.goto(url + path)
    assert.equal(res.status(), 200)
    assert.ok((await res.text()).includes('rel="canonical" href="' + pkg.homepage + path + '"'))
    await p.locator('h1').waitFor()
    const info = await p.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode()))
      const logo = document.querySelector('header .brand img')
      return {
        ready: Math.round(performance.now()),
        logo: logo.src,
        fonts: [...document.fonts].filter((f) => f.status === 'loaded').length,
        links: [...document.querySelectorAll('footer nav a')].map((a) => a.href),
      }
    })
    assert.equal(info.logo, url + 'logos/horizontal.svg')
    assert.ok(info.fonts >= 2)
    for (const dir of paths) assert.ok(info.links.includes(url + dir))
    console.log(path || '/', info.ready + ' ms', info.fonts + ' polices')
  }
  await p.goto(url)
  const wifi = url + 'studio/?type=wifi'
  const link = p.locator('.formatList a[href$="?type=wifi"]')
  await link.click()
  await p.locator('#field-ssid').waitFor()
  assert.equal(p.url(), wifi)
  await p.goBack()
  await link.waitFor()
  await p.goForward()
  await p.reload()
  await p.locator('#field-ssid').waitFor()
  const tab = await ctx.newPage()
  await tab.goto(wifi)
  await tab.fill('#field-ssid', 'Atelier fictif')
  await tab.fill('#field-password', 'Exemple local 05')
  const start = performance.now()
  await tab.click('.primary')
  await tab.locator('[data-review=verified]').waitFor()
  console.log('Génération et relecture', Math.round(performance.now() - start), 'ms')
  for (const name of ['PNG', 'SVG', 'PDF']) {
    const [download] = await Promise.all([
      tab.waitForEvent('download'),
      tab.getByRole('button', { name, exact: true }).click(),
    ])
    assert.equal(await download.failure(), null)
    assert.ok(download.suggestedFilename().endsWith('.' + name.toLowerCase()))
    await download.delete()
  }
  const absent = await p.goto(hosted ? missing : url + '404.html')
  if (hosted) assert.equal(absent.status(), 404)
  await p.getByText('Retour à l’accueil', { exact: true }).click()
  await link.waitFor()
  assert.equal(p.url(), url)
  assert.deepEqual(issues, [])
  console.log('Routes, historique, nouvel onglet, Wi-Fi, PNG, SVG, PDF et 404 OK', url)
} finally {
  await browser.close()
  await server?.close()
}
