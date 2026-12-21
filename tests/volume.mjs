import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'fflate'
import assert from 'node:assert/strict'
const server = await preview({ preview: { host: '127.0.0.1', port: 4197, strictPort: true } })
const browser = await chromium.launch({
  channel: process.env.QUBI_BROWSER || 'chrome',
  args: ['--enable-precise-memory-info'],
})
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  const url = server.resolvedUrls.local[0]
  await p.goto(url + 'batch/', { waitUntil: 'networkidle' })
  const csv =
    'name,type,content\n' +
    Array.from({ length: 250 }, (_, i) => 'affiche,url,https://example.org/' + i).join('\n')
  await p
    .locator('.drop4 input')
    .setInputFiles({ name: 'mesure.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) })
  await p.locator('.gallery button').nth(1).click()
  await p.evaluate(() => {
    window.heap = [performance.memory.usedJSHeapSize]
    window.measure = setInterval(() => window.heap.push(performance.memory.usedJSHeapSize), 150)
  })
  const start = performance.now()
  await p.getByRole('button', { name: 'Générer le lot' }).click()
  const button = p.getByRole('button', { name: 'Télécharger le ZIP' })
  await button.waitFor({ timeout: 180000 })
  const elapsed = performance.now() - start
  const heap = await p.evaluate(() => {
    clearInterval(window.measure)
    return window.heap
  })
  const [file] = await Promise.all([p.waitForEvent('download'), button.click()])
  const bytes = await readFile(await file.path())
  const files = unzipSync(bytes)
  const manifest = JSON.parse(strFromU8(files['manifest.json']))
  console.log({
    elapsed,
    heapBefore: heap[0],
    heapPeak: Math.max(...heap),
    heapSamples: heap.length,
    size: bytes.length,
    success: manifest.entries.length,
  })
  assert.equal(manifest.entries.length, 250)
  await file.delete()
  await p.goto(url + 'studio/?type=text')
  await p.fill('#field-text', 'Exemple')
  await p.click('.primary')
  await p.click('.save4 button')
  await p.locator('.task input[maxlength]').fill('Collection test')
  await p.locator('.task input[type=checkbox]').check()
  await p.locator('.task').getByRole('button', { name: 'Enregistrer' }).click()
  await p.locator('.saved4').waitFor()
  await p.goto(url + 'library/')
  await p.locator('.backup summary').click()
  const data = await p.evaluate(async () => {
    const item = await new Promise((resolve, reject) => {
      const request = indexedDB.open('qubi-library')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const items = request.result.transaction('items').objectStore('items').getAll()
        items.onsuccess = () => {
          request.result.close()
          resolve(items.result[0])
        }
      }
    })
    const items = Array.from({ length: 499 }, (_, i) => ({
      ...item,
      id: crypto.randomUUID(),
      name: 'Essai ' + i,
    }))
    return JSON.stringify({ version: 1, catalog: { groups: [], items, media: [] } })
  })
  await p
    .locator('.backup input')
    .setInputFiles({ name: 'mesure.json', mimeType: 'application/json', buffer: Buffer.from(data) })
  await p.locator('.task input[type=checkbox]').check()
  const tick = performance.now()
  await p.locator('.task').getByRole('button', { name: 'Importer' }).click()
  await p.getByText('Sauvegarde fusionnée.').waitFor()
  console.log('499 restored in ms', performance.now() - tick)
  assert.equal(await p.locator('.card4').count(), 8)
  const reload = performance.now()
  await p.reload()
  await p.locator('.thumb4 img').first().waitFor()
  console.log('reload to first thumbnail ms', performance.now() - reload)
  assert.equal(await p.locator('.card4').count(), 8)
  await p.locator('input[type=search]').fill('Essai 498')
  await p.getByText('Essai 498', { exact: true }).waitFor()
  assert.equal(await p.locator('.card4').count(), 1)
  console.log('500 creations, pagination and search OK')
} finally {
  await browser.close()
  await server.close()
}
