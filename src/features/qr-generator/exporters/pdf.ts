import type { Box, Scene } from '../services/render'

// One square page, 36 pt inset. All coordinates below share the SVG's top-left origin.
const num = (n: number) => Math.round(n * 100000) / 100000
function outline({ x, y, w, h, r }: Box) {
  if (!r) return [x, y, w, h, 're'].join(' ')
  const right = x + w,
    bottom = y + h,
    k = r * (1 - 0.55228475)
  return [
    x + r,
    y,
    'm',
    right - r,
    y,
    'l',
    right - k,
    y,
    right,
    y + k,
    right,
    y + r,
    'c',
    right,
    bottom - r,
    'l',
    right,
    bottom - k,
    right - k,
    bottom,
    right - r,
    bottom,
    'c',
    x + r,
    bottom,
    'l',
    x + k,
    bottom,
    x,
    bottom - k,
    x,
    bottom - r,
    'c',
    x,
    y + r,
    'l',
    x,
    y + k,
    x + k,
    y,
    x + r,
    y,
    'c',
    'h',
  ]
    .map((v) => (typeof v === 'number' ? num(v) : v))
    .join(' ')
}
async function stream(bytes: Uint8Array<ArrayBuffer>, dictionary = '') {
  const compressed = await new Response(
    new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate')),
  ).blob()
  return new Blob([
    '<< ' + dictionary + ' /Length ' + compressed.size + ' /Filter /FlateDecode >>\nstream\n',
    compressed,
    '\nendstream',
  ])
}
async function logo(src: string, paper: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  const canvas = document.createElement('canvas')
  const n = (canvas.width = canvas.height = image.naturalWidth)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas indisponible')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, n, n)
  ctx.drawImage(image, 0, 0)
  const rgba = ctx.getImageData(0, 0, n, n).data
  const rgb = new Uint8Array(3 * n * n)
  for (let i = 0, j = 0; i < rgba.length; i++) if (i % 4 !== 3) rgb[j++] = rgba[i]
  return stream(
    rgb,
    `/Type /XObject /Subtype /Image /Width ${n} /Height ${n} /ColorSpace /DeviceRGB /BitsPerComponent 8`,
  )
}
export async function pdf({ side, layers, image }: Scene) {
  const scale = num(288 / side)
  const commands = [`${scale} 0 0 -${scale} 36 324 cm`]
  for (const { color, boxes } of layers) {
    const rgb = [1, 3, 5].map((i) => num(parseInt(color.slice(i, i + 2), 16) / 255)).join(' ')
    commands.push(rgb + ' rg', boxes.map(outline).join('\n'), 'f')
  }
  if (image) {
    const { width, at } = image
    commands.push(`${width} 0 0 -${width} ${at} ${num(at + width)} cm /Logo Do`)
  }
  const resources = image ? '/XObject << /Logo 5 0 R >>' : ''
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 360 360] /Resources << ${resources} >> /Contents 4 0 R >>`,
    await stream(new TextEncoder().encode(commands.join('\n'))),
  ]
  if (image) objects.push(await logo(image.src, layers[layers.length - 1].color))
  const parts = [new Blob(['%PDF-1.4\n%âãÏÓ\n'])]
  let offset = parts[0].size
  const count = objects.length + 1
  const refs = ['xref', '0 ' + count, '0000000000 65535 f ']
  objects.forEach((body, i) => {
    refs.push(String(offset).padStart(10, '0') + ' 00000 n ')
    const obj = new Blob([i + 1 + ' 0 obj\n', body, '\nendobj\n'])
    parts.push(obj)
    offset += obj.size
  })
  return new Blob(
    [
      ...parts,
      refs.join('\n'),
      `\ntrailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`,
    ],
    { type: 'application/pdf' },
  )
}
