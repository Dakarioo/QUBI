import Reader from './reader.worker?worker&inline'
import { extent, raster, rasterLayout, margin } from './render'
import type { Matrix } from '../model'
import { logoWindow, type Style } from '../style'

function luminance(hex: string) {
  const linear = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}
export function risks(matrix: Matrix, s: Style, pixels: number) {
  const { ink, paper, frame, center } = s.colors
  const bg = luminance(paper)
  const max = Math.max(...[ink, frame, center].map(luminance))
  const messages = []
  if (max >= bg) messages.push('Utilise un fond plus clair que les modules et les repères.')
  else if ((bg + 0.05) / (max + 0.05) < 4.5)
    messages.push('Contraste faible. Assombris les modules ou les repères.')
  if (rasterLayout(matrix, pixels).scale < 4) messages.push('Code dense. Augmente la résolution PNG.')
  if (margin < 4) messages.push('Marge insuffisante.')
  if (s.logo && !logoWindow(matrix, s)) messages.push('Logo incompatible avec cette matrice.')
  return messages
}

export async function check(
  matrix: Matrix,
  style: Style,
  svg: string,
  pixels: number,
  signal: AbortSignal,
) {
  const images: ImageData[] = []
  let canvas: HTMLCanvasElement | undefined
  for (const n of new Set([extent(matrix) * 8, pixels])) {
    signal.throwIfAborted()
    const ctx = await raster(matrix, svg, n, style.colors.paper)
    signal.throwIfAborted()
    images.push(ctx.getImageData(0, 0, n, n))
    canvas = ctx.canvas
  }
  const worker = new Reader()
  try {
    const passed = await new Promise<boolean>((resolve, reject) => {
      const timer = setTimeout(cancel, 15000)
      function finish(value?: boolean) {
        clearTimeout(timer)
        signal.removeEventListener('abort', cancel)
        if (typeof value === 'boolean') resolve(value)
        else reject(Error('Lecteur indisponible'))
      }
      function cancel() {
        finish()
      }
      signal.addEventListener('abort', cancel, { once: true })
      worker.onmessage = (e) => finish(e.data)
      worker.onerror = cancel
      worker.onmessageerror = cancel
      worker.postMessage(
        { images, payload: matrix.payload },
        images.map((i) => i.data.buffer),
      )
    })
    return passed ? canvas : null
  } finally {
    worker.terminate()
  }
}
