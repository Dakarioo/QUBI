export const repo = 'https://github.com/Dakarioo/QUBI'
export const links = [
  ['/', 'Accueil'],
  ['/studio', 'QR Studio'],
  ['/library', 'Bibliothèque'],
  ['/batch', 'Génération en masse'],
  ['/', 'Fonctionnalités', '#fonctionnalites'],
  ['/faq', 'FAQ'],
] as const
export const pages = ['/', '/studio', '/library', '/batch', '/faq', '/privacy'] as const
export type Page = (typeof pages)[number]
const base = import.meta.env.BASE_URL
export function route(page: Page, suffix = '') {
  return base + (page === '/' ? '' : page.slice(1) + '/') + suffix
}
export function asset(path: string) {
  return base + path
}
export function currentPage(path: string): Page | undefined {
  if (!path.startsWith(base)) return undefined
  const slug = path.slice(base.length - 1).replace(/\/(index\.html)?$/, '') || '/'
  return pages.find((p) => p === slug)
}
