import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: process.env.QUBI_BROWSER || 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await p.goto(pathToFileURL('index.html').href)
  await p.setContent(`<!doctype html><html lang="fr"><meta charset="utf-8">
<link rel="stylesheet" href="src/styles/tokens.css">
<style>@font-face{font-family:Space Grotesk;src:url(public/fonts/space-grotesk.woff2);font-weight:300 700}@font-face{font-family:IBM Plex Mono;src:url(public/fonts/ibm-plex-mono.woff2);font-weight:500}</style>
<style>
body{margin:0;background:var(--bone);color:var(--ink);font:700 72px/1.26 var(--heading);letter-spacing:-.06em}
main{position:absolute;inset:0;padding:72px;background:linear-gradient(90deg,transparent 58%,#111 58%)}
.brand{width:505px;display:block;margin-bottom:58px}
aside{position:absolute;top:104px;right:80px;text-align:center;background:white;border:4px solid var(--ink);box-shadow:14px 14px var(--lime);transform:rotate(7deg);padding:10px 10px 24px;font:500 20px/1 var(--mono);letter-spacing:.04em}
aside img{display:block;width:360px;margin-bottom:6px}
b{font-weight:700;background:var(--lime);padding:0 12px 4px;margin-left:-12px}
footer{position:absolute;bottom:62px;font:500 22px/1 var(--mono);letter-spacing:.01em}
</style>
<main><img class="brand" src="public/logos/horizontal.svg">Make it. Scan it.<br><b>Keep it.</b>
<footer>QR STUDIO &nbsp; / &nbsp; PNG · SVG · PDF</footer></main>
<aside><img src="public/art/demo.svg">GITHUB.COM/DAKARIOO/QUBI</aside></html>`)
  await p.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode()))
    await document.fonts.ready
  })
  await p.screenshot({ path: 'public/qubi-bold.png' })
} finally {
  await browser.close()
}
