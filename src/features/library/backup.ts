import { LibraryError, maxBytes, normalize, requireValid, validateCatalog, type Catalog } from './model'
import { logoId } from './storage'

export function backup(catalog: Catalog) {
  validateCatalog(catalog)
  return {
    name: 'qubi-bibliotheque.json',
    blob: new Blob([JSON.stringify({ version: 1, catalog })], { type: 'application/json' }),
  }
}
export async function parseBackup(file: Blob): Promise<Catalog> {
  requireValid(file.size > 0 && file.size <= maxBytes, 'Choisis une sauvegarde JSON de 16 Mio maximum.')
  try {
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()))
    requireValid(
      input?.version === 1 && Object.keys(input).length === 2,
      'Version de sauvegarde inconnue.',
    )
    const c: Catalog = input.catalog
    validateCatalog(c)
    for (const m of c.media) {
      requireValid((await logoId(m.src)) === m.id)
      const bytes = Uint8Array.from(atob(m.src.split(',')[1]), (s) => s.charCodeAt(0))
      const view = new DataView(bytes.buffer)
      const size = view.getUint32(16)
      requireValid(size > 0 && size <= 768 && view.getUint32(20) === size)
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      image.close()
    }
    return c
  } catch (e) {
    if (e instanceof LibraryError) throw e
    throw new LibraryError('Sauvegarde illisible. Vérifie le fichier JSON et ses images.')
  }
}
// Existing items always win. Match collections by identity first, then by normalized name.
export function merge(local: Catalog, incoming: Catalog) {
  const groups = [...local.groups]
  const links = new Map([['', '']])
  for (const group of incoming.groups) {
    const existing =
      groups.find((g) => g.id === group.id) ??
      groups.find((g) => normalize(g.name) === normalize(group.name))
    links.set(group.id, existing?.id ?? group.id)
    if (!existing) groups.push(group)
  }
  const added = incoming.items
    .filter((i) => !local.items.some((x) => x.id === i.id))
    .map((i) => ({ ...i, group: links.get(i.group)! }))
  const media = incoming.media.filter(
    (m) => added.some((i) => i.logoId === m.id) && !local.media.some((x) => x.id === m.id),
  )
  const result = { groups, items: [...local.items, ...added], media: [...local.media, ...media] }
  validateCatalog(result)
  return result
}
