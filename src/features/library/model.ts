import { blank, kinds, levels, securityModes, type Draft, type Level } from '../qr-generator/model'
import { classic, eyes, isHex, modules, type Style } from '../qr-generator/style'
import { prepare } from '../qr-generator/services/generate'
import type { Resolution } from '../qr-generator/exporters'

export type Named = { id: string; name: string; created: number; updated: number; version: 1 }
export type Group = Named & { description: string }
export type Item = Named & {
  draft: Draft
  style: Omit<Style, 'logo'>
  level: Level
  pixels: Resolution
  group: string
  logoId: string
}
export type Media = { id: string; src: string }
export type Catalog = { items: Item[]; groups: Group[]; media: Media[] }
export const empty = (): Catalog => ({ items: [], groups: [], media: [] })
export const maxBytes = 16 * 1024 * 1024
export const limits = { items: 500, groups: 60, media: 500 }
export const needsKey = (d: Draft) => d.kind === 'wifi' && d.security !== 'nopass'
export class LibraryError extends Error {}
export function requireValid(
  condition: unknown,
  message = 'Données incompatibles ou endommagées. Aucune modification effectuée.',
): asserts condition {
  if (!condition) throw new LibraryError(message)
}
export function named(name: string, previous?: Named): Named {
  const now = Math.max(Date.now(), (previous?.updated ?? 0) + 1)
  return {
    id: previous?.id ?? crypto.randomUUID(),
    name: name.trim(),
    created: previous?.created ?? now,
    updated: now,
    version: 1,
  }
}
export const styleOf = (item: Item, catalog: Catalog): Style => ({
  ...item.style,
  logo: catalog.media.find((m) => m.id === item.logoId)?.src,
})
export function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
function shape(value: object, fields: string[]) {
  requireValid(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === fields.length &&
      fields.every((k) => Object.hasOwn(value, k)),
  )
}
const common = ['id', 'name', 'created', 'updated', 'version']
function checkName(n: Named) {
  requireValid(
    n.version === 1 &&
      typeof n.id === 'string' &&
      uuid.test(n.id) &&
      typeof n.name === 'string' &&
      n.name.trim() &&
      n.name.length <= 80,
  )
  requireValid(
    Number.isSafeInteger(n.created) &&
      Number.isSafeInteger(n.updated) &&
      n.created > 0 &&
      n.updated >= n.created &&
      n.updated < 8640000000000000,
  )
}
function checkItem(i: Item) {
  shape(i, [...common, 'draft', 'style', 'level', 'group', 'logoId', 'pixels'])
  checkName(i)
  const { draft: d, style: s } = i
  shape(d, Object.keys(blank('text')))
  requireValid(
    kinds.includes(d.kind) && levels.includes(i.level) && [512, 1024, 2048].includes(i.pixels),
  )
  requireValid(
    typeof d.hidden === 'boolean' &&
      securityModes.includes(d.security) &&
      d.password === '' &&
      Object.entries(d).every(([k, v]) => k === 'hidden' || typeof v === 'string'),
  )
  const checked = prepare(d, i.level)
  if (needsKey(d))
    requireValid(!checked.ok && checked.issues.password && Object.keys(checked.issues).length === 1)
  else requireValid(checked.ok)
  shape(s, ['module', 'eye', 'logoSize', 'colors'])
  shape(s.colors, Object.keys(classic.colors))
  requireValid(
    modules.includes(s.module) &&
      eyes.includes(s.eye) &&
      ['Petit', 'Moyen', 'Grand'].includes(s.logoSize) &&
      Object.values(s.colors).every((c) => typeof c === 'string' && isHex(c)),
  )
}

export function validateCatalog(c: Catalog) {
  shape(c, ['groups', 'items', 'media'])
  for (const k of ['items', 'groups', 'media'] as const) {
    const rows = c[k]
    requireValid(
      Array.isArray(rows) && rows.length <= limits[k],
      'Bibliothèque invalide ou limite dépassée (500 créations, 60 collections).',
    )
    requireValid(
      rows.every((r) => r && typeof r === 'object') &&
        new Set(rows.map((r) => r.id)).size === rows.length,
    )
  }
  for (const g of c.groups) {
    shape(g, [...common, 'description'])
    checkName(g)
    requireValid(typeof g.description === 'string' && g.description.length <= 300)
  }
  requireValid(
    new Set(c.groups.map((g) => normalize(g.name))).size === c.groups.length,
    'Ce nom de collection existe déjà.',
  )
  for (const m of c.media) {
    shape(m, ['id', 'src'])
    requireValid(
      typeof m.id === 'string' &&
        /^[a-f0-9]{64}$/.test(m.id) &&
        typeof m.src === 'string' &&
        m.src.length <= 4000000 &&
        /^data:image\/png;base64,iVBORw0KGgo[a-zA-Z0-9+/]+=*$/.test(m.src),
    )
    requireValid(c.items.some((i) => i.logoId === m.id))
  }
  for (const i of c.items) {
    checkItem(i)
    requireValid(
      i.group === '' || c.groups.some((g) => g.id === i.group),
      'Collection introuvable. Actualise la page.',
    )
    requireValid(i.logoId === '' || c.media.some((m) => m.id === i.logoId))
  }
  requireValid(
    new Blob([JSON.stringify({ version: 1, catalog: c })]).size <= maxBytes,
    'Limite locale de 16 Mio atteinte. Réduis le poids des logos ou libère de la place.',
  )
}
export function search(
  c: Catalog,
  query: string,
  kind: string,
  group: string,
  alpha: boolean,
  labels: Record<string, string>,
) {
  const q = normalize(query)
  return c.items
    .filter((i) => {
      const name = c.groups.find((g) => g.id === i.group)?.name ?? 'Sans collection'
      return (
        (!kind || i.draft.kind === kind) &&
        (group === '*' || group === i.group) &&
        normalize([i.name, i.draft.kind, labels[i.draft.kind], name].join(' ')).includes(q)
      )
    })
    .sort((a, b) => (alpha ? a.name.localeCompare(b.name, 'fr') : b.updated - a.updated))
}
