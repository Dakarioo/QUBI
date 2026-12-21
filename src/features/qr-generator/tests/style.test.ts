import { describe, it, expect } from 'vitest'
import { blank, levels, type Level } from '../model'
import { classic, modules, eyes, presets, styleName, logoChoices, logoWindow } from '../style'
import { generate, capacity } from '../services/generate'
import { compose, svgSource, margin } from '../services/render'
import { risks } from '../services/readability'

function make(length: number, level: Level = 'H') {
  const result = generate({ ...blank('text'), text: 'x'.repeat(length) }, level)
  if (!result.ok) throw Error('fixture')
  return result.matrix
}

describe('modèles et sérialisation', () => {
  it.each(presets)('$name reste identifiable après un aller-retour JSON', ({ name, style }) => {
    const copy = JSON.parse(JSON.stringify(style))
    expect(styleName(copy)).toBe(name)
    copy.colors.center = '#123456'
    expect(styleName(copy)).toBe('Personnalisé')
    expect(styleName(classic)).toBe('Classic')
    expect(risks(make(12), style, 1024)).toEqual([])
  })
  it('distingue toutes les formes', () => {
    const m = make(5)
    expect(new Set(modules.map((module) => svgSource(m, { ...classic, module }))).size).toBe(5)
    expect(new Set(eyes.map((eye) => svgSource(m, { ...classic, eye }))).size).toBe(4)
  })
  it('rejette transparence et références actives', () => {
    const m = make(22)
    for (const paper of ['#FFFFFF00', 'transparent', 'url(https://example.org)', '#FFF"'])
      expect(() => compose(m, { ...classic, colors: { ...classic.colors, paper } })).toThrow()
    expect(() => compose(m, { ...classic, logo: 'data:image/svg+xml,<svg/>' })).toThrow()
  })
  it('avertit aussi pour un centre clair, des couleurs inversées ou un PNG dense', () => {
    expect(
      risks(make(5), { ...classic, colors: { ...classic.colors, center: '#888888' } }, 512).join(),
    ).toMatch(/Contraste/)
    expect(
      risks(make(5), { ...classic, colors: { ...classic.colors, paper: '#000000' } }, 512).join(),
    ).toMatch(/clair/)
    expect(risks(make(capacity.H), classic, 512).join()).toMatch(/dense/)
  })
})
describe('géométrie', () => {
  it.each(modules)(
    '%s conserve toutes les cellules techniques hors repères et respecte la marge',
    (module) => {
      for (const m of [make(3), make(95), make(capacity.M, 'M')]) {
        const cells = m.cells.slice()
        const n = m.size
        const { layers, side } = compose(m, { ...classic, module })
        const mapped = new Uint8Array(n * n)
        for (const b of layers[1].boxes) {
          const x = Math.floor(b.x) - margin,
            y = Math.floor(b.y) - margin
          if (x < 0 || y < 0 || b.x + b.w > side - margin + 1e-8 || b.y + b.h > side - margin)
            throw Error('marge')
          for (let j = 0; j < Math.round(b.w); j++) {
            const i = y * n + x + j
            if (m.reserved[i] && (b.r || b.h !== 1)) throw Error('motif déformé')
            mapped[i]++
          }
        }
        for (let i = 0; i < cells.length; i++) {
          const x = i % n,
            y = Math.floor(i / n)
          if ((y < 7 && (x < 7 || x >= n - 7)) || (y >= n - 7 && x < 7)) cells[i] = 0
        }
        expect(mapped).toEqual(cells)
        expect(m.cells).toEqual(make(m.payload.length, m.level).cells)
      }
    },
  )
  it.each(levels)('calcule la surface et les réservations pour %s', (level) => {
    const m = make(26, level)
    const choices = logoChoices(m)
    expect(choices.length > 0).toBe(level !== 'L')
    for (const w of choices) {
      expect(w.coverage).toBeCloseTo(100 * (w.side / m.size) ** 2)
      expect(w.start * 2 + w.side).toBe(m.size)
      let dark = 0
      for (let y = w.start; y < w.start + w.side; y++)
        for (let x = w.start; x < w.start + w.side; x++) {
          expect(m.reserved[y * m.size + x]).toBe(0)
          dark += m.cells[y * m.size + x]
        }
      expect(w.dark).toBe(dark)
      expect(logoWindow(m, { ...classic, logo: 'x', logoSize: w.name })).toEqual(w)
    }
  })
  it('refuse la zone centrale occupée en version 7', () => {
    const m = make(60)
    expect(m.version).toBe(7)
    expect(logoChoices(m)).toEqual([])
  })
})
