import 'fake-indexeddb/auto'
import { IDBObjectStore } from 'fake-indexeddb'
import { openDB, deleteDB } from 'idb'
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { blank } from '../qr-generator/model'
import { classic } from '../qr-generator/style'
import { save, saveGroup, list, editItem, removeGroup, errorText, clearAll, change } from './storage'
import { backup, parseBackup, merge } from './backup'
import { empty, named, search, validateCatalog } from './model'

const sample = {
  name: 'Étoile',
  draft: { ...blank('text'), text: 'confidentiel' },
  pixels: 512 as const,
  style: classic,
  level: 'H' as const,
  group: '',
}
beforeEach(async () => {
  await deleteDB('qubi-library')
})
describe('bibliothèque locale', () => {
  it('migre le schéma 1 sans perte', async () => {
    const group = { ...named('Initiale'), description: 'texte' }
    const db = await openDB('qubi-library', 1, {
      upgrade(db) {
        for (const key of ['groups', 'items']) db.createObjectStore(key, { keyPath: 'id' })
      },
    })
    await db.put('groups', group)
    db.close()
    expect((await list()).groups).toEqual([group])
    const current = await openDB('qubi-library')
    expect(current.version).toBe(2)
    expect(current.objectStoreNames.contains('media')).toBe(true)
    current.close()
  })
  it('réouvre, modifie et protège des écrasements concurrents', async () => {
    const item = await save(sample)
    expect((await list()).items).toEqual([item])
    const updated = await save({ ...sample, name: 'Modifiée' }, item)
    expect(updated.created).toBe(item.created)
    expect(updated.updated).toBeGreaterThan(item.updated)
    await expect(save(sample, item)).rejects.toThrow(/changé/)
    expect((await list()).items).toEqual([updated])
  })
  it('duplique, déplace, renomme, supprime et libère le dernier logo', async () => {
    const item = await save({
      ...sample,
      style: { ...classic, logo: 'data:image/png;base64,iVBORw0KGgoA' },
    })
    const [group] = (await saveGroup('Affiches', 'réseau')).groups
    const c = await editItem(item, 'copy', 'Copie', group.id)
    expect(c.media).toHaveLength(1)
    expect(c.items).toHaveLength(2)
    const next = await editItem(item, 'edit', 'Test', group.id)
    expect(next.items.every((i) => i.group === group.id)).toBe(true)
    const renamed = (await saveGroup('Expo', '', group)).groups[0]
    const ungrouped = await removeGroup(renamed, false, next.items)
    expect(ungrouped.items.every((i) => !i.group)).toBe(true)
    for (const i of ungrouped.items) await editItem(i, 'delete', '', '')
    expect(await list()).toEqual(empty())
  })
  it('refuse les doublons de collections et la suppression de membres non vus', async () => {
    const [g] = (await saveGroup('Musée', '')).groups
    await expect(saveGroup('musee', '')).rejects.toThrow(/existe/)
    const i = await save({ ...sample, group: g.id })
    await expect(removeGroup(g, true, [])).rejects.toThrow()
    await removeGroup(g, true, [i])
    expect(await list()).toEqual(empty())
  })
  it('filtre sur métadonnées et combine type et collection', async () => {
    const [g] = (await saveGroup('Print', '')).groups
    await save({ ...sample, group: g.id })
    const c = await list()
    expect(search(c, 'etoile', 'text', g.id, true, {})).toHaveLength(1)
    expect(search(c, 'print', 'text', '*', true, {})).toHaveLength(1)
    expect(search(c, 'confidentiel', '', '*', false, {})).toHaveLength(0)
    expect(search(c, '', 'url', g.id, true, {})).toHaveLength(0)
    expect(search(c, '', 'text', '', true, {})).toHaveLength(0)
  })
  it('exclut la clé Wi-Fi de la base et de la sauvegarde', async () => {
    const d = { ...blank('wifi'), ssid: 'Café', password: 'secret-local-uniquement' }
    await save({ ...sample, draft: d })
    const c = await list()
    expect(c.items[0].draft.password).toBe('')
    expect(await backup(c).blob.text()).not.toContain(d.password)
  })
  it('importe sans écraser et garde les références aux collections', async () => {
    const [g] = (await saveGroup('Projet', '')).groups
    const item = await save({ ...sample, group: g.id })
    const original = await parseBackup(backup(await list()).blob)
    await editItem(item, 'edit', 'Révision', g.id)
    expect(merge(await list(), original).items.map((x) => x.name)).toEqual(['Révision'])
    await clearAll()
    const [newGroup] = (await saveGroup('Projet', '')).groups
    await change((c) => merge(c, original))
    expect((await list()).items[0].group).toBe(newGroup.id)
  })
  it('rejette données altérées et versions inconnues', async () => {
    await save(sample)
    const c = await list()
    c.items[0].style.colors.ink = 'url(https://example.org)'
    expect(() => validateCatalog(c)).toThrow()
    await expect(parseBackup(new Blob(['{}']))).rejects.toThrow()
    await expect(parseBackup(new Blob(['{"version":2}']))).rejects.toThrow(/Version/)
    await expect(parseBackup(new Blob(['corrompu']))).rejects.toThrow()
  })
  it('ne vide pas une base corrompue à la lecture', async () => {
    await list()
    const db = await openDB('qubi-library')
    await db.put('items', { id: 'ancien' })
    await expect(list()).rejects.toThrow()
    expect(await db.count('items')).toBe(1)
    db.close()
    await clearAll()
    expect(await list()).toEqual(empty())
  })
  it('signale un dépassement de quota et annule la transaction', async () => {
    const quota = new DOMException('quota', 'QuotaExceededError')
    const mock = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(() => {
      throw quota
    })
    try {
      await expect(save(sample)).rejects.toBe(quota)
    } finally {
      mock.mockRestore()
    }
    expect(errorText(quota)).toMatch(/Quota/)
    expect(await list()).toEqual(empty())
  })
  it('applique la limite de créations', () => {
    const rows = Array.from({ length: 500 }, () => ({ ...sample, ...named('Fiche'), logoId: '' }))
    validateCatalog({ ...empty(), items: rows })
    expect(() => validateCatalog({ ...empty(), items: [...rows, rows[0]] })).toThrow(/500/)
  })
})
