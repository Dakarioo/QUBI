import { it, expect, describe } from 'vitest'
import { unzipSync, strFromU8 } from 'fflate'
import { fileStem, mapRow, parseCSV, readCSV, mappingError, maxFile } from './csv'
import { archive, errorCSV, runBatch } from './pipeline'
import { classic } from '../qr-generator/style'
import { encode } from '../qr-generator/encoders'
describe('CSV et archives', () => {
  it('reconnaît BOM, virgules, guillemets doublés, multilignes et blancs', () => {
    const sheet = parseCSV('\uFEFFname,type,content\r\n\r\nA,text,"a, ""b""\r\nc"\r\n')
    expect(sheet.rows).toHaveLength(1)
    expect(mapRow(sheet.rows[0], sheet, 'M').draft?.text).toBe('a, "b"\r\nc')
  })
  it('traite les sept types et conserve les erreurs par ligne', () => {
    const sheet = parseCSV(
      [
        'nom;type;contenu;message;security;password',
        'a;text;"a;b";;;',
        'b;url;https://example.org;;;',
        'c;email;a@example.org;;;',
        'd;phone;+33612345678;;;',
        'e;sms;+33612345678;Merci;;',
        'f;contact;Dupont;;;',
        'g;wifi;Réseau;;WPA;exemple-123',
        'h;url;invalide;;;',
        'i;autre;texte;;;',
        'incomplet;text',
      ].join('\n'),
    )
    const mapped = sheet.rows.map((r) => mapRow(r, sheet, 'M'))
    expect(mapped.filter((r) => r.error)).toHaveLength(3)
    expect(encode(mapped[6].draft!)).toContain('WIFI:T:WPA;')
    expect(encode(mapped[4].draft!)).toContain('?body=Merci')
  })
  it('demande une association sans ambiguïté', () => {
    const s = parseCSV('A,B,C\n1,text,x')
    expect(mappingError(s.mapping)).toBeTruthy()
    Object.assign(s.mapping, { name: 0, type: 1, content: 1 })
    expect(mappingError(s.mapping)).toMatch(/fois/)
    s.mapping.content = 2
    expect(mapRow(s.rows[0], s, 'H').draft?.text).toBe('x')
  })
  it('refuse des fichiers mal formés, trop lourds ou mal encodés', async () => {
    for (const value of ['a,b\na,b', 'a,b,b\na,b,c', 'a,b,c\na,b,"c'])
      expect(() => parseCSV(value)).toThrow()
    await expect(readCSV(new Blob([new Uint8Array([255])]))).rejects.toThrow(/UTF/)
    await expect(readCSV(new Blob(['x'.repeat(maxFile + 1)]))).rejects.toThrow(/Mio/)
  })
  it('contrôle le volume et la capacité effective', () => {
    const csv = 'name,type,content\n' + 'a,text,ok\n'.repeat(250)
    expect(parseCSV(csv).rows).toHaveLength(250)
    expect(() => parseCSV(csv + 'a,text,un')).toThrow(/250/)
    const s = parseCSV('name,type,content\na,text,' + 'é'.repeat(700))
    expect(mapRow(s.rows[0], s, 'H').error).toMatch(/long/)
    expect(mapRow(s.rows[0], s, 'L').error).toBeUndefined()
  })
  it('nettoie les noms, collisions et chemins', () => {
    const taken = new Set<string>()
    const names = ['../../Étoile.svg', 'ETOILE', 'CON', '..', '/', 'a'.repeat(1000), '=B2'].map((v, i) =>
      fileStem(v, i, taken),
    )
    expect(names.slice(0, 4)).toEqual(['Etoile', 'ETOILE-2', 'qr-CON', 'qr-003'])
    expect(names.every((n) => /^[-a-zA-Z0-9_]{1,64}$/.test(n))).toBe(true)
  })
  it('recoupe fichiers, lignes et manifeste', () => {
    const results = [
      { number: 2, file: 'ok.svg' },
      { number: 3, error: 'Invalide' },
    ]
    expect(() => archive({}, results)).toThrow()
    expect(() =>
      archive({ '../bad.svg': new Uint8Array() }, [{ number: 1, file: '../bad.svg' }]),
    ).toThrow()
    expect(errorCSV(results)).not.toContain('ok.svg')
  })
  it('relit les octets du ZIP', async () => {
    const zip = archive({ 'test.png': new Uint8Array([8, 2]) }, [{ number: 6, file: 'test.png' }])
    const raw = unzipSync(new Uint8Array(await zip.arrayBuffer()))
    expect(raw['qr-codes/test.png']).toEqual(new Uint8Array([8, 2]))
    expect(JSON.parse(strFromU8(raw['manifest.json'])).entries).toEqual([{ line: 6, file: 'test.png' }])
  })
  it('interrompt la planification avant la ligne suivante', async () => {
    const controller = new AbortController()
    let count = 0
    const rows = Array.from({ length: 250 }, (_, i) => ({ number: i, name: '', error: 'Invalide' }))
    await expect(
      runBatch(
        rows,
        { format: 'png', level: 'H', pixels: 512, style: classic },
        controller.signal,
        (r) => {
          count = r.length
          controller.abort()
        },
      ),
    ).rejects.toThrow()
    expect(count).toBe(1)
  })
})
