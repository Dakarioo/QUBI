import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction } from 'idb'
import {
  empty,
  LibraryError,
  limits,
  named,
  requireValid,
  validateCatalog,
  type Named,
  type Catalog,
  type Group,
  type Item,
  type Media,
} from './model'
import type { Style } from '../qr-generator/style'

interface Schema extends DBSchema {
  items: { key: string; value: Item }
  groups: { key: string; value: Group }
  media: { key: string; value: Media }
}
const stores = ['items', 'groups', 'media'] as const
export function migrate(db: IDBPDatabase<Schema>, previous: number) {
  if (previous < 1) {
    db.createObjectStore('items', { keyPath: 'id' })
    db.createObjectStore('groups', { keyPath: 'id' })
  }
  if (previous < 2) db.createObjectStore('media', { keyPath: 'id' })
}
export function errorText(error: unknown) {
  if (error instanceof LibraryError) return error.message
  if (error instanceof Error && error.name === 'QuotaExceededError')
    return 'Quota du navigateur dépassé. Libère de la place puis réessaie.'
  if (error instanceof Error && error.name === 'VersionError')
    return 'Cette bibliothèque est plus récente. Mets QUBI à jour.'
  return 'Accès au stockage impossible. Vérifie les autorisations du navigateur et la navigation privée.'
}
async function connect() {
  let blocked = false
  let stop: () => void
  const db = await Promise.race([
    new Promise<never>((_, reject) => {
      // A blocked upgrade may eventually resolve after this caller has left.
      stop = () => {
        blocked = true
        reject(new LibraryError('Ferme les autres onglets QUBI puis réessaie.'))
      }
    }),
    openDB<Schema>('qubi-library', 2, { upgrade: migrate, blocked: () => stop() }).then((db) => {
      if (blocked) db.close()
      return db
    }),
  ])
  db.onversionchange = () => db.close()
  return db
}
type Transaction = IDBPTransaction<Schema, typeof stores, 'readonly' | 'readwrite'>
async function read(tx: Transaction) {
  const [items, groups, media] = await Promise.all([
    tx.objectStore('items').getAll(undefined, limits.items + 1),
    tx.objectStore('groups').getAll(undefined, limits.groups + 1),
    tx.objectStore('media').getAll(undefined, limits.media + 1),
  ])
  const catalog = { items, groups, media }
  validateCatalog(catalog)
  return catalog
}
export async function list() {
  const db = await connect()
  try {
    const tx = db.transaction(stores)
    const [catalog] = await Promise.all([read(tx), tx.done])
    return catalog
  } finally {
    db.close()
  }
}
export async function change(update: (current: Catalog) => Catalog) {
  const db = await connect()
  try {
    const tx = db.transaction(stores, 'readwrite')
    try {
      const before = await read(tx)
      const next = update(before)
      const used = new Set(next.items.map((i) => i.logoId))
      next.media = next.media.filter((m) => used.has(m.id))
      validateCatalog(next)
      const writes: Promise<unknown>[] = []
      for (const k of stores) {
        const store = tx.objectStore(k)
        const old = new Map<string, unknown>(before[k].map((r) => [r.id, r]))
        for (const row of next[k]) {
          if (old.get(row.id) !== row) writes.push(store.put(row))
          old.delete(row.id)
        }
        for (const key of old.keys()) writes.push(store.delete(key))
      }
      await Promise.all([...writes, tx.done])
      return next
    } catch (e) {
      try {
        tx.abort()
      } catch {
        /* Already aborted by IndexedDB. */
      }
      await tx.done.catch(() => {})
      throw e
    }
  } finally {
    db.close()
  }
}
export async function clearAll() {
  const db = await connect()
  try {
    const tx = db.transaction(stores, 'readwrite')
    await Promise.all([...stores.map((k) => tx.objectStore(k).clear()), tx.done])
    return empty()
  } finally {
    db.close()
  }
}
export function fresh(rows: Named[], previous: Named) {
  requireValid(
    rows.some((x) => x.id === previous.id && x.updated === previous.updated),
    'Cette fiche a changé ou a été supprimée. Actualise la page ou crée une copie.',
  )
}
export async function logoId(src: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src))
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
}
export async function save(
  input: Pick<Item, 'name' | 'group' | 'draft' | 'level' | 'pixels'> & { style: Style },
  previous?: Item,
) {
  const { logo, ...style } = input.style
  const id = logo ? await logoId(logo) : ''
  const item: Item = {
    ...input,
    ...named(input.name, previous),
    draft: { ...input.draft, password: '' },
    style,
    logoId: id,
  }
  await change((c) => {
    if (previous) fresh(c.items, previous)
    return {
      ...c,
      items: previous ? c.items.map((i) => (i.id === previous.id ? item : i)) : [...c.items, item],
      media: logo && !c.media.some((m) => m.id === id) ? [...c.media, { id, src: logo }] : c.media,
    }
  })
  return item
}
export function editItem(item: Item, action: 'edit' | 'copy' | 'delete', name: string, group: string) {
  return change((c) => {
    fresh(c.items, item)
    const next = { ...item, ...named(name, action === 'copy' ? undefined : item), group }
    const items =
      action === 'delete'
        ? c.items.filter((i) => i.id !== item.id)
        : action === 'copy'
          ? [...c.items, next]
          : c.items.map((i) => (i.id === item.id ? next : i))
    return { ...c, items }
  })
}
export function saveGroup(name: string, description: string, previous?: Group) {
  return change((c) => {
    if (previous) fresh(c.groups, previous)
    const group = { ...named(name, previous), description }
    return {
      ...c,
      groups: previous ? c.groups.map((g) => (g.id === previous.id ? group : g)) : [...c.groups, group],
    }
  })
}
export function removeGroup(group: Group, erase: boolean, shown: Item[]) {
  return change((c) => {
    fresh(c.groups, group)
    if (erase) {
      const members = c.items.filter((i) => i.group === group.id)
      requireValid(members.length === shown.length, 'La collection a changé. Actualise la page.')
      for (const item of shown) fresh(members, item)
    }
    return {
      ...c,
      groups: c.groups.filter((g) => g.id !== group.id),
      items: erase
        ? c.items.filter((i) => i.group !== group.id)
        : c.items.map((i) => (i.group === group.id ? { ...i, ...named(i.name, i), group: '' } : i)),
    }
  })
}
