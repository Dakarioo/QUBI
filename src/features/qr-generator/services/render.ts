import type { Matrix } from '../model'

export const margin = 4
export const extent = (matrix: Matrix) => matrix.size + 2 * margin

// Both formats use the same runs, with coordinates in modules.
export function darkRuns({ size, cells }: Matrix, paint: (x: number, y: number, width: number) => void) {
  for (let y = 0; y < size; y++) {
    let x = 0
    while (x < size) {
      if (!cells[y * size + x]) {
        x++
        continue
      }
      const start = x
      while (x < size && cells[y * size + x]) x++
      paint(start + margin, y + margin, x - start)
    }
  }
}

export function svgSource(matrix: Matrix) {
  const side = extent(matrix)
  let path = ''
  darkRuns(matrix, (x, y, width) => {
    path += 'M' + x + ' ' + y + 'h' + width + 'v1h-' + width + 'z'
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side * 16}" height="${side * 16}" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#fff"/><path fill="#000" d="${path}"/></svg>`
}

export function rasterLayout(matrix: Matrix, pixels: number) {
  const scale = Math.floor(pixels / extent(matrix))
  if (!Number.isInteger(pixels) || scale < 1) throw Error('Résolution insuffisante')
  return { scale, offset: Math.floor((pixels - scale * extent(matrix)) / 2) }
}
