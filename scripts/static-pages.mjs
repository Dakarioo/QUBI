import { mkdir, readFile, writeFile } from 'node:fs/promises'
import pkg from '../package.json' with { type: 'json' }

const { homepage } = pkg

const pages = [
  [
    '',
    'QUBI — Générateur de QR codes gratuit et personnalisable',
    'Crée des QR codes statiques sans inscription. Personnalise le design et télécharge tes fichiers PNG, SVG ou PDF directement dans ton navigateur.',
  ],
  [
    'studio/',
    'QR Studio — Créer et personnaliser un QR code | QUBI',
    'Choisis parmi sept formats, ajoute ton logo, règle les couleurs et vérifie la lisibilité de ton QR code avant de l’exporter.',
  ],
  [
    'library/',
    'Ma bibliothèque QR | QUBI',
    'Classe et retrouve les créations enregistrées dans ce navigateur. Transfère tes collections avec une sauvegarde JSON.',
  ],
  [
    'batch/',
    'Génération de QR codes en masse | QUBI',
    'Importe un CSV de 250 lignes maximum, vérifie les données et télécharge tes QR codes PNG ou SVG dans une archive ZIP.',
  ],
  [
    'faq/',
    'Questions fréquentes sur les QR codes statiques | QUBI',
    'Découvre comment créer, imprimer, partager et tester tes QR codes statiques avec QUBI.',
  ],
  [
    'privacy/',
    'Confidentialité et données locales | QUBI',
    'Comprends ce que contient un QR code, où sont conservées tes créations et comment sauvegarder ou supprimer tes données.',
  ],
  ['404.html', 'Page introuvable | QUBI', 'Retrouve l’accueil de QUBI et le QR Studio.'],
]
const shell = await readFile('dist/index.html', 'utf8')
const image = homepage + 'qubi-bold.png'
const csp =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'"
const entries = []
for (const [path, title, description] of pages) {
  const missing = path === '404.html'
  const indexable = !missing && path !== 'library/'
  const url = homepage + path
  const head = [
    '<title>' + title + '</title>',
    '<meta name="description" content="' + description + '">',
    !indexable && '<meta name="robots" content="noindex,follow">',
    !missing && '<link rel="canonical" href="' + url + '">',
    !missing && '<meta property="og:url" content="' + url + '">',
    '<meta property="og:locale" content="fr_FR">',
    '<meta property="og:site_name" content="QUBI">',
    '<meta property="og:type" content="website">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries({
      title,
      description,
      image,
      'image:alt': 'QUBI — Make it. Scan it. Keep it.',
    }).flatMap(([key, value]) => [
      '<meta property="og:' + key + '" content="' + value + '">',
      '<meta name="twitter:' + key + '" content="' + value + '">',
    ]),
  ]
    .filter(Boolean)
    .join('\n    ')
  const html = shell
    .replace(/<title>.*?<\/title>/, '')
    .replace(/<meta\s+name="description"[^>]+>/, head)
    .replace(
      '<meta charset="UTF-8" />',
      '<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="' + csp + '">',
    )
  if (!missing) await mkdir('dist/' + path, { recursive: true })
  await writeFile('dist/' + path + (missing ? '' : 'index.html'), html)
  if (indexable) entries.push('  <url><loc>' + url + '</loc></url>')
}
await writeFile(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') +
    '\n</urlset>\n',
)
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + homepage + 'sitemap.xml\n')
