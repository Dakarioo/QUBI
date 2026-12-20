import { mkdir, readFile, writeFile } from 'node:fs/promises'

// The same application shell works with directory indexes and no URL rewrite.
const shell = await readFile('dist/index.html', 'utf8')
for (const [page, title] of Object.entries({
  studio: 'QR Studio',
  faq: 'Questions fréquentes',
  privacy: 'Confidentialité',
})) {
  await mkdir('dist/' + page, { recursive: true })
  await writeFile(
    'dist/' + page + '/index.html',
    shell.replace(/<title>.*?<\/title>/, '<title>' + title + ' — QUBI</title>'),
  )
}
