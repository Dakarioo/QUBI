import type { Kind, Matrix } from '../model'
import { darkRuns, rasterLayout, svgSource } from '../services/render'

export const sizes = [512, 1024, 2048] as const
export type Resolution = (typeof sizes)[number]
export type Output = { format: 'svg' } | { format: 'png'; pixels: Resolution }

export function pngBlob(matrix: Matrix, pixels: Resolution): Promise<Blob> {
  const { scale, offset } = rasterLayout(matrix, pixels)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pixels
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas indisponible')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, pixels, pixels)
  ctx.fillStyle = '#000'
  darkRuns(matrix, (x, y, width) =>
    ctx.fillRect(offset + x * scale, offset + y * scale, width * scale, scale),
  )
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(Error('PNG indisponible'))), 'image/png'),
  )
}

export async function exportFile(matrix: Matrix, kind: Kind, output: Output) {
  const svg = output.format === 'svg'
  const blob = svg
    ? new Blob([svgSource(matrix)], { type: 'image/svg+xml;charset=utf-8' })
    : await pngBlob(matrix, output.pixels)
  return {
    blob,
    name:
      'qubi-' +
      kind +
      '-' +
      matrix.level.toLowerCase() +
      (svg ? '.svg' : '-' + output.pixels + 'px.png'),
  }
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
