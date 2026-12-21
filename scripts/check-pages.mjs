import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import pkg from '../package.json' with { type: 'json' }

const { homepage } = pkg

const base = new URL(homepage).pathname
assert.equal(base, '/QUBI/')
const read = (path) => readFile('dist/' + path, 'utf8')
async function resource(path) {
  assert.ok(path.startsWith(base), path)
  assert.ok((await stat('dist/' + path.slice(base.length))).size, path)
}
const titles = new Set()
const sitemap = await read('sitemap.xml')
for (const dir of ['', 'studio/', 'faq/', 'privacy/', 'library/', 'batch/', '404.html']) {
  const missing = dir === '404.html'
  const html = await read(dir + (missing ? '' : 'index.html'))
  assert.match(html, /Content-Security-Policy/)
  assert.match(html, /name="twitter:card"/)
  assert.ok(html.includes('property="og:image" content="' + homepage + 'qubi-bold.png"'))
  assert.equal(html.match(/<title>/g)?.length, 1)
  titles.add(html.match(/<title>(.+)<\/title>/)[1])
  if (!missing) assert.ok(html.includes('rel="canonical" href="' + homepage + dir + '"'))
  const hidden = missing || dir === 'library/'
  assert.equal(html.includes('noindex'), hidden)
  assert.equal(sitemap.includes('<loc>' + homepage + dir + '</loc>'), !hidden)
  for (const [, path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!path.startsWith(homepage)) await resource(path)
  }
}
assert.equal(titles.size, 7)
assert.ok((await read('robots.txt')).includes(homepage + 'sitemap.xml'))
for (const path of [
  'qubi-bold.png',
  'art/bold.svg',
  'art/demo.svg',
  'art/burst.svg',
  'logos/symbol.svg',
  'logos/horizontal.svg',
  'logos/favicon.svg',
])
  await resource(base + path)
for (const ext of ['css', 'js']) {
  let raw = 0,
    gzip = 0
  for (const file of await readdir('dist/assets')) {
    if (!file.endsWith('.' + ext)) continue
    const code = await read('assets/' + file)
    raw += Buffer.byteLength(code)
    gzip += gzipSync(code).length
    if (ext === 'css')
      for (const [, path] of code.matchAll(/url\(["']?([^"')]+)["']?\)/g))
        if (!path.startsWith('data:')) await resource(path)
  }
  assert.ok(raw > 0)
  console.log(ext, { raw, gzip })
}
console.log('6 index, 404, SEO et ressources vérifiés sous ' + base)
