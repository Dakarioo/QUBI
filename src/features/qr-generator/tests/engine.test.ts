import { describe, it, expect } from 'vitest'
import jsQR from 'jsqr'
import { blank, levels, type Level } from '../model'
import { generate, capacity } from '../services/generate'
import { darkRuns, extent, margin, rasterLayout, svgSource } from '../services/render'
import { exportFile, sizes } from '../exporters'

function matrix(text: string, level: Level = 'M') {
  const result = generate({ ...blank('text'), text }, level)
  if (!result.ok) throw Error(JSON.stringify(result.issues))
  return result.matrix
}

describe('matrice et capacité', () => {
  it.each(levels)('vérifie la capacité exacte en mode octet au niveau %s', (level) => {
    const text = 'x'.repeat(capacity[level])
    expect(matrix(text, level).version).toBe(40)
    expect(generate({ ...blank('text'), text: text + 'x' }, level).ok).toBe(false)
  })
  it('applique le niveau choisi à la même saisie', () => {
    const data = { ...blank('text'), text: 'é'.repeat(700) }
    expect(generate(data, 'H').ok).toBe(false)
    expect(generate(data, 'Q').ok).toBe(true)
    expect(matrix('x'.repeat(100), 'H').size).toBeGreaterThan(matrix('x'.repeat(100), 'L').size)
  })
  it.each(levels)('décode une matrice %s avec un lecteur indépendant', (level) => {
    const text = 'QUBI — test éà 🚀 / ' + level
    const qr = matrix(text, level),
      side = extent(qr) * 8
    expect(qr.level).toBe(level)
    expect(qr.cells.length).toBe(qr.size ** 2)
    expect(qr.size).toBe(17 + 4 * qr.version)
    const rgba = new Uint8ClampedArray(side * side * 4).fill(255)
    darkRuns(qr, (x, y, width) => {
      for (let j = 8 * y; j < 8 * (y + 1); j++)
        for (let i = 8 * x; i < 8 * (x + width); i++)
          rgba.fill(0, 4 * (side * j + i), 4 * (side * j + i) + 3)
    })
    expect(jsQR(rgba, side, side)?.data).toBe(text)
  })
  it.each(sizes)('garantit les modules entiers et la zone blanche à %i pixels', (pixels) => {
    const qr = matrix('🚀'.repeat(300), 'H')
    const { scale, offset } = rasterLayout(qr, pixels)
    expect(Number.isInteger(scale)).toBe(true)
    expect(offset).toBeGreaterThanOrEqual(0)
    expect(margin).toBe(4)
    let min: number = pixels,
      max = 0
    darkRuns(qr, (x, y, w) => {
      min = Math.min(min, x, y)
      max = Math.max(max, x + w, y + 1)
    })
    expect(min).toBe(4)
    expect(pixels - (max * scale + offset)).toBeGreaterThanOrEqual(4 * scale)
  })
  it('le SVG téléchargé est identique à la source de l’aperçu et ne contient aucun texte utilisateur', async () => {
    const qr = matrix('<script>private</script>')
    const file = await exportFile(qr, 'text', { format: 'svg' })
    expect(file.name).toBe('qubi-text-m.svg')
    const svg = await file.blob.text()
    expect(svg).toBe(svgSource(qr))
    expect(svg).toContain('viewBox="0 0 ' + extent(qr) + ' ' + extent(qr) + '"')
    expect(svg).not.toMatch(/script|private|href/)
    expect(svg).toContain('fill="#fff"')
  })
})
