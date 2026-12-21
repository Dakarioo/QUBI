export const repo = 'https://github.com/Dakarioo/QUBI'
export const links = [
  ['/', 'Accueil'],
  ['/studio', 'QR Studio'],
  ['/library', 'Bibliothèque'],
  ['/batch', 'Génération en masse'],
  ['/#fonctionnalites', 'Fonctionnalités'],
  ['/faq', 'FAQ'],
] as const
export const pages = ['/', '/studio', '/library', '/batch', '/faq', '/privacy'] as const
export type Page = (typeof pages)[number]
export function currentPage(path: string): Page | undefined {
  const slug = path.replace(/\/(index\.html)?$/, '') || '/'
  return pages.find((p) => p === slug)
}
