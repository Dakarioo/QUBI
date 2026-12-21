import assert from 'node:assert/strict'
import { readFile, mkdir, mkdtemp, realpath, rm } from 'node:fs/promises'
import { dirname, basename } from 'node:path'
import { crc32 } from 'node:zlib'
import { preview } from 'vite'
import { chromium, firefox, webkit } from 'playwright-core'
import { unzipSync, strFromU8 } from 'fflate'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import jsQR from 'jsqr'

const server = await preview({ preview: { host: '127.0.0.1', port: 4196, strictPort: true } })
const url = process.env.QUBI_TEST_URL || server.resolvedUrls.local[0]
const widths = [320, 375, 390, 768, 1024, 1366, 1440]
const root = '.test-output/phase4'
await mkdir(root, { recursive: true })
const chrome = { channel: process.env.QUBI_BROWSER || 'chrome' }
const engines = { chrome: chromium, firefox, webkit }

async function download(page, button) {
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()])
  const bytes = await readFile(await file.path())
  await file.delete()
  return bytes
}
function extract(buffer) {
  const files = unzipSync(buffer)
  const end = buffer.lastIndexOf(Buffer.from([80, 75, 5, 6]))
  assert.ok(end >= 0)
  let cursor = buffer.readUInt32LE(end + 16)
  const count = buffer.readUInt16LE(end + 10)
  assert.equal(count, Object.keys(files).length)
  for (let i = 0; i < count; i++) {
    assert.equal(buffer.readUInt32LE(cursor), 0x02014b50)
    const length = buffer.readUInt16LE(cursor + 28)
    const key = buffer.subarray(cursor + 46, cursor + 46 + length).toString()
    assert.equal(buffer.readUInt32LE(cursor + 16), crc32(files[key]))
    cursor += 46 + length + buffer.readUInt16LE(cursor + 30) + buffer.readUInt16LE(cursor + 32)
  }
  return files
}
async function decode(p, bytes, ext) {
  const data = await p.evaluate(
    async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const canvas = document.createElement('canvas')
      const n = (canvas.width = canvas.height = img.naturalWidth)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      return canvas.toDataURL()
    },
    'data:image/' +
      (ext === 'svg' ? 'svg+xml' : 'png') +
      ';base64,' +
      Buffer.from(bytes).toString('base64'),
  )
  const image = await loadImage(data)
  const n = image.width
  const ctx = createCanvas(n, n).getContext('2d')
  ctx.drawImage(image, 0, 0)
  return jsQR(ctx.getImageData(0, 0, n, n).data, n, n)?.data
}
async function suite(engine) {
  const full = engine === 'chrome'
  const dir = full ? await mkdtemp(root + '/profile-') : null
  const browser = full ? null : await engines[engine].launch()
  async function launch() {
    return full
      ? chromium.launchPersistentContext(dir, { ...chrome, headless: true, reducedMotion: 'reduce' })
      : browser.newContext({ reducedMotion: 'reduce' })
  }
  let ctx = await launch()
  const issues = []
  const page = async () => {
    const p = await ctx.newPage()
    if (full) await p.addInitScript({ path: 'node_modules/axe-core/axe.min.js' })
    p.setDefaultTimeout(12000)
    p.on('pageerror', (err) => issues.push(err.message))
    p.on('request', (req) => {
      if (/^https?:/.test(req.url()) && !req.url().startsWith(url)) issues.push('external request')
    })
    return p
  }
  let p = await page()
  const go = async (path) => {
    await p.goto(url + path)
    await p.locator('h1').waitFor()
  }
  const button = (name) => p.getByRole('button', { name, exact: true })
  const label = (name) =>
    ['Collection', 'Type', 'Format'].includes(name)
      ? p.getByRole('combobox', { name, exact: true })
      : p.getByLabel(name, { exact: true })
  const visible = (text) => p.getByText(text, { exact: true }).first().waitFor()
  const submit = async (name, consent = false) => {
    if (consent) await p.locator('.task input[type=checkbox]').check()
    await p.locator('.task').getByRole('button', { name, exact: true }).click()
    await p.locator('.task').waitFor({ state: 'detached' })
  }
  async function audit(name) {
    if (!full) return
    const violations = await p.evaluate(async () =>
      (
        await window.axe.run({
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    )
    console.log('axe', name, JSON.stringify(violations))
    issues.push(...violations)
  }
  async function widthsCheck(name) {
    for (const width of widths) {
      await p.setViewportSize({ width, height: 900 })
      await p.evaluate(() => {
        window.scrollTo(0, 0)
        return document.fonts.ready
      })
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        name + ' ' + width,
      )
      if (full && [390, 1440].includes(width)) {
        await p.screenshot({ path: root + '/' + name + width + '.png', fullPage: true })
        await audit(name + width)
      }
    }
  }
  const csv = async (raw) =>
    p
      .locator('.drop4 input')
      .setInputFiles({ name: 'lot.csv', mimeType: 'text/csv', buffer: Buffer.from(raw) })
  const restore = async (buffer) =>
    p.locator('.backup input').setInputFiles({ name: 'qubi.json', mimeType: 'application/json', buffer })
  const common = 'https://example.org/studio'
  try {
    await go('library/index.html')
    await p.locator('.empty4').waitFor()
    await button('Nouvelle collection').focus()
    await p.keyboard.press('Enter')
    await label('Nom de la collection').fill('Expo')
    await label('Description facultative').fill('Printemps')
    await submit('Créer')
    await go('studio/')
    await p.fill('#field-url', common)
    await p.locator('input[value=H]').check()
    await p.click('.primary')
    await p.click('#designButton')
    await p.locator('.gallery button').nth(2).click()
    await p.locator('.design summary').last().click()
    const image = createCanvas(60, 60)
    const paint = image.getContext('2d')
    paint.fillStyle = '#fe2100'
    paint.fillRect(0, 0, 60, 60)
    await p
      .locator('.upload input')
      .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: image.toBuffer('image/png') })
    await p.locator('.uploadLine img').waitFor()
    await p.click('.save4 button')
    await label('Nom de la création').fill('Affiche')
    await label('Collection').selectOption({ label: 'Expo' })
    await p.keyboard.press('Escape')
    await p.locator('.task').waitFor({ state: 'detached' })
    assert.equal(
      await p.evaluate(
        async () =>
          new Promise((resolve) => {
            const db = indexedDB.open('qubi-library')
            db.onsuccess = () => {
              const r = db.result.transaction('items').objectStore('items').count()
              r.onsuccess = () => {
                resolve(r.result)
                db.result.close()
              }
            }
          }),
      ),
      0,
    )
    await p.click('.save4 button')
    await label('Nom de la création').fill('Affiche')
    await label('Collection').selectOption({ label: 'Expo' })
    await submit('Enregistrer', true)
    await visible('Enregistrement effectué.')
    if (full) {
      await ctx.close()
      ctx = await launch()
      p = await page()
    }
    await go('library/')
    await visible('Affiche')
    await p.reload()
    await visible('Affiche')
    await p.locator('.card4 a').click()
    await p.locator('[data-review=verified]').waitFor()
    assert.match(p.url(), /\/studio\/#edit=.+/)
    assert.equal(await p.inputValue('#field-url'), common)
    assert.equal(await p.locator('input[value=H]').isChecked(), true)
    const svg = await download(p, button('SVG'))
    assert.ok(svg.includes('<image'))
    assert.equal(await decode(p, svg, 'svg'), common)
    await p.fill('#field-url', common + '/edit')
    await p.click('.primary')
    await p.click('.save4 button')
    await submit('Mettre à jour', true)
    await go('library/')
    await button('Dupliquer').click()
    await label('Nom de la création').fill('Copie')
    await submit('Dupliquer', true)
    await visible('Copie')
    await p
      .locator('.card4')
      .filter({ hasText: 'Copie' })
      .getByRole('button', { name: 'Renommer ou déplacer' })
      .click()
    await label('Nom de la création').fill('Billet')
    await p.locator('.task select').selectOption('')
    await submit('Enregistrer')
    await visible('Billet')
    await widthsCheck('library')
    await label('Rechercher').fill('billet')
    assert.equal(await p.locator('.card4').count(), 1)
    await label('Type').selectOption('wifi')
    await visible('Aucun résultat')
    await button('Effacer les filtres').click()
    await p.locator('.folderList button').filter({ hasText: 'Expo' }).click()
    assert.equal(await p.locator('.card4').count(), 1)
    await button('Modifier la collection').click()
    await label('Nom de la collection').fill('Été')
    await submit('Enregistrer')
    await button('Supprimer la collection').click()
    await submit('Supprimer la collection')
    assert.equal(await p.locator('.card4').count(), 2)
    await go('studio/?type=wifi')
    await p.fill('#field-ssid', 'Café')
    const secret = 'wifi-test-1234'
    await p.fill('#field-password', secret)
    await p.click('.primary')
    await p.click('.save4 button')
    await label('Nom de la création').fill('Réseau')
    await submit('Enregistrer', true)
    await go('library/')
    await p.locator('.backup summary').click()
    await button('Exporter en JSON').click()
    await p.locator('.task input[type=checkbox]').check()
    const json = await download(p, button('Télécharger la sauvegarde'))
    assert.equal(json.includes(secret), false)
    const { catalog } = JSON.parse(json)
    assert.equal(catalog.items.length, 3)
    assert.equal(catalog.media.length, 1)
    assert.equal(catalog.items.find((i) => i.name === 'Affiche').draft.url, common + '/edit')
    await button('Effacer la bibliothèque').click()
    await submit('Tout effacer', true)
    await p.locator('.empty4').waitFor()
    await restore(Buffer.from('{}'))
    await p.locator('[role=alert]').waitFor()
    await restore(json)
    await submit('Importer', true)
    await visible('Réseau')
    await restore(json)
    await p.getByText(/3 conflit/).waitFor()
    await submit('Importer', true)
    assert.equal(await p.locator('.card4').count(), 3)
    await p.locator('.card4').filter({ hasText: 'Réseau' }).locator('a').click()
    assert.equal(await p.inputValue('#field-password'), '')
    assert.equal(await p.locator('.code').count(), 0)
    console.log(engine, 'library OK')
    await go('batch/index.html')
    const sample = await download(p, button('Exemple CSV'))
    await ctx.setOffline(true)
    await csv(sample)
    await visible('7 valide(s) · 0 invalide(s)')
    await widthsCheck('batch')
    await csv('nom;type;contenu\na;text;"cassé')
    await p.locator('[role=alert]').waitFor()
    const mixed =
      '\uFEFFnom;type;valeur\r\n../Affiche;url;https://example.org\r\nAffiche;text;"Bonjour ;\r\nété"\r\n;phone;raté\r\nprivé;url;ne-pas-divulguer'
    await csv(mixed)
    await p.locator('.setup .map4 select').nth(2).selectOption('2')
    await visible('2 valide(s) · 2 invalide(s)')
    await button('Modifier la ligne 4').click()
    await p.getByRole('textbox', { name: 'valeur' }).fill('+33612345678')
    await submit('Appliquer')
    await visible('3 valide(s) · 1 invalide(s)')
    await p.locator('.gallery button').nth(1).click()
    await p.locator('.consent input').check()
    for (const ext of ['svg', 'png']) {
      await label('Format').selectOption(ext)
      await button('Générer le lot').click()
      await visible('Terminé · 4 / 4')
      await visible('3 succès · 1 échecs ou exclusions')
      const zip = extract(await download(p, button('Télécharger le ZIP')))
      const manifest = strFromU8(zip['manifest.json'])
      const errors = strFromU8(zip['errors.csv'])
      assert.equal(Object.keys(zip).length, 5)
      assert.doesNotMatch(manifest + errors, /divulguer|example.org|33612345678|Bonjour/)
      assert.match(errors, /5;/)
      assert.deepEqual(
        JSON.parse(manifest).entries.map((e) => e.line),
        [2, 3, 4],
      )
      const entries = [
        ['Affiche', 'https://example.org'],
        ['Affiche-2', 'Bonjour ;\r\nété'],
        ['qr-004', 'tel:+33612345678'],
      ]
      for (const [stem, value] of entries) {
        const bytes = zip['qr-codes/' + stem + '.' + ext]
        assert.ok(bytes)
        if (ext === 'svg') assert.match(strFromU8(bytes), /#C7FF3D/)
        assert.equal(await decode(p, bytes, ext), value)
      }
    }
    await csv('nom,type,contenu\n' + 'qr,text,Bonjour\n'.repeat(250))
    await visible('250 valide(s) · 0 invalide(s)')
    await button('Générer le lot').click()
    await p.waitForFunction(() => document.querySelector('progress').value >= 2)
    await button('Annuler le lot').click()
    await p.getByText(/Lot annulé/).waitFor()
    assert.ok(await p.locator('progress').evaluate((el) => el.value < 250))
    assert.equal(await button('Télécharger le ZIP').count(), 0)
    if (full) {
      await label('Format').selectOption('svg')
      await csv('nom,type,contenu\npetit,text,Studio\ndense,text,' + 'a'.repeat(110))
      await visible('2 valide(s) · 0 invalide(s)')
      await p.locator('.design summary').last().click()
      await p
        .locator('.upload input')
        .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: image.toBuffer('image/png') })
      await p.locator('.uploadLine img').waitFor()
      await button('Afficher le premier QR valide').click()
      await p.locator('.sample4 img').waitFor()
      await button('Générer le lot').click()
      await visible('Terminé · 2 / 2')
      await visible('1 succès · 1 échecs ou exclusions')
      const files = extract(await download(p, button('Télécharger le ZIP')))
      assert.match(strFromU8(files['errors.csv']), /Logo incompatible/)
      assert.equal(await decode(p, files['qr-codes/petit.svg'], 'svg'), 'Studio')
      await button('Réinitialiser').click()
      await p.locator('.design summary').first().click()
      await label('Modules · HEX').fill('#FFFFFF')
      await button('Générer le lot').click()
      await visible('Terminé · 2 / 2')
      await visible('0 succès · 2 échecs ou exclusions')
      assert.equal(await button('Télécharger le ZIP').count(), 0)
      const report = await download(p, button('Rapport d’erreurs CSV'))
      assert.match(report.toString(), /décodage/)
    }
    await ctx.setOffline(false)
    await go('library/')
    await p.locator('.card4').first().waitFor()
    assert.equal(await p.locator('.card4').count(), 3)
    await p.locator('.card4').first().getByRole('button', { name: 'Supprimer', exact: true }).click()
    await submit('Supprimer')
    assert.equal(await p.locator('.card4').count(), 2)
    console.log(engine, 'batch, ZIP, cancellation OK')
    assert.deepEqual(issues, [])
  } catch (e) {
    console.log(issues, (await p.locator('body').innerText()).slice(-950))
    throw e
  } finally {
    await ctx.close()
    await browser?.close()
    if (dir) {
      const target = await realpath(dir)
      assert.equal(dirname(target), await realpath(root))
      assert.match(basename(target), /^profile-[a-zA-Z0-9]{6}$/)
      await rm(target, { recursive: true, maxRetries: 3 })
    }
  }
}
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(engines))
    await suite(name)
} finally {
  await server.close()
}
