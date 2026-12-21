import type { Kind, Matrix } from '../model'
import { compose, raster, serialize } from '../services/render'
import { classic, type Style } from '../style'
import { pdf } from './pdf'

export const sizes = [512, 1024, 2048] as const
export type Resolution = (typeof sizes)[number]
export type Output = { format: 'svg' } | { format: 'pdf' } | { format: 'png'; pixels: Resolution }

export async function exportFile(
  matrix: Matrix,
  kind: Kind,
  output: Output,
  style: Style = classic,
  verified?: HTMLCanvasElement,
) {
  const scene = compose(matrix, style)
  const name = 'qubi-' + kind + '-' + matrix.level.toLowerCase()
  if (output.format === 'pdf') return { name: name + '.pdf', blob: await pdf(scene) }
  if (output.format === 'svg')
    return {
      name: name + '.svg',
      blob: new Blob([serialize(scene)], { type: 'image/svg+xml;charset=utf-8' }),
    }
  const canvas =
    verified ?? (await raster(matrix, serialize(scene), output.pixels, style.colors.paper)).canvas
  if (canvas.width !== output.pixels) throw Error('Résolution incorrecte')
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG indisponible'))), 'image/png'),
  )
  return { name: name + '-' + output.pixels + 'px.png', blob }
}

export function download(file: { blob: Blob; name: string }) {
  const url = URL.createObjectURL(file.blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
