import type { Matrix } from '../model'
import { classic, margin, isHex, logoWindow, type Style } from '../style'

export { margin }
export const extent = (matrix: Matrix) => matrix.size + 2 * margin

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

export type Box = { x: number; y: number; w: number; h: number; r: number }
type Layer = { color: string; boxes: Box[] }
export type Scene = { side: number; layers: Layer[]; image?: { src: string; at: number; width: number } }
const square = (x: number, y: number, w: number, r = 0) => ({ x, y, w, h: w, r })

export function compose(matrix: Matrix, style: Style = classic): Scene {
  const { size: n, reserved } = matrix
  const { colors: c, eye, module } = style
  if (!Object.values(c).every(isHex)) throw Error('Couleur invalide')
  const side = extent(matrix)
  const data: Box[] = []
  const layers: Layer[] = [
    { color: c.paper, boxes: [square(0, 0, side)] },
    { color: c.ink, boxes: data },
  ]
  // Split the three 7 × 7 finders out of horizontal runs. Their separators stay empty.
  const finder = (x: number, y: number) => (y < 7 && (x < 7 || x >= n - 7)) || (y >= n - 7 && x < 7)
  darkRuns(matrix, (left, top, width) => {
    const y = top - margin
    for (let x = left - margin; x < left - margin + width;) {
      if (finder(x, y)) {
        x++
        continue
      }
      const start = x
      const fixed = () => module === 'Square' || !!reserved[y * n + x]
      if (fixed() || module === 'Modular') {
        const structural = fixed()
        do {
          x++
        } while (x < left - margin + width && !finder(x, y) && fixed() === structural)
        const inset = structural ? 0 : 0.045
        data.push({
          x: start + margin + inset,
          y: top + inset,
          w: x - start - 2 * inset,
          h: 1 - 2 * inset,
          r: structural ? 0 : 0.455,
        })
      } else {
        const r = module === 'Dots' ? 0.5 : module === 'Rounded' ? 0.36 : 0.18
        data.push(square(x + margin, top, 1, r))
        x++
      }
    }
  })
  const radii = {
    Square: [0, 0, 0],
    Rounded: [1.65, 1, 0.75],
    Circle: [3.5, 2.5, 1.5],
    'Bold Frame': [1.2, 0.35, 0.2],
  }[eye]
  const inset = eye === 'Bold Frame' ? 1.16 : 1
  for (const [x, y] of [
    [margin, margin],
    [side - margin - 7, margin],
    [margin, side - margin - 7],
  ]) {
    layers.push(
      { color: c.frame, boxes: [square(x, y, 7, radii[0])] },
      { color: c.paper, boxes: [square(x + inset, y + inset, 7 - 2 * inset, radii[1])] },
      { color: c.center, boxes: [square(x + 2, y + 2, 3, radii[2])] },
    )
  }
  if (!style.logo) return { side, layers }
  const window = logoWindow(matrix, style)
  if (!window || !/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(style.logo))
    throw Error('Logo incompatible')
  const at = window.start + margin
  layers.push({ color: c.shield, boxes: [square(at, at, window.side)] })
  return { side, layers, image: { src: style.logo, at: at + 0.4, width: window.side - 0.8 } }
}

const round = (n: number) => Math.round(n * 10000) / 10000
function path({ x, y, w, h, r }: Box) {
  if (!r) return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z'
  const a = 'a' + r + ' ' + r + ' 0 0 1 '
  const dx = round(w - 2 * r),
    dy = round(h - 2 * r)
  return (
    'M' +
    round(x + r) +
    ' ' +
    y +
    'h' +
    dx +
    a +
    r +
    ' ' +
    r +
    'v' +
    dy +
    a +
    '-' +
    r +
    ' ' +
    r +
    'h' +
    -dx +
    a +
    '-' +
    r +
    ' -' +
    r +
    'v' +
    -dy +
    a +
    r +
    ' -' +
    r +
    'z'
  )
}
export function serialize({ side, layers, image }: Scene) {
  const paths = layers
    .map(
      ({ color, boxes }) =>
        '<path fill="' +
        (color === '#FFFFFF' ? '#fff' : color) +
        '" ' +
        (boxes.some((b) => b.r) ? '' : 'shape-rendering="crispEdges" ') +
        'd="' +
        boxes.map(path).join('') +
        '"/>',
    )
    .join('')
  const logo = image
    ? '<image x="' +
      image.at +
      '" y="' +
      image.at +
      '" width="' +
      image.width +
      '" height="' +
      image.width +
      '" href="' +
      image.src +
      '"/>'
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side * 16}" height="${side * 16}" viewBox="0 0 ${side} ${side}">${paths}${logo}</svg>`
}
export const svgSource = (matrix: Matrix, style: Style = classic) => serialize(compose(matrix, style))
export const svgUri = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

export function rasterLayout(matrix: Matrix, pixels: number) {
  const scale = Math.floor(pixels / extent(matrix))
  if (!Number.isInteger(pixels) || scale < 1) throw Error('Résolution insuffisante')
  return { scale, offset: Math.floor((pixels - scale * extent(matrix)) / 2) }
}

export async function raster(matrix: Matrix, svg: string, pixels: number, paper: string) {
  const { scale, offset } = rasterLayout(matrix, pixels)
  const image = new Image()
  image.src = svgUri(svg)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = pixels
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw Error('Canvas indisponible')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, pixels, pixels)
  const side = scale * extent(matrix)
  ctx.drawImage(image, offset, offset, side, side)
  return ctx
}
