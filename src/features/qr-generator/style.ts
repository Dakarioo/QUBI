import type { Matrix } from './model'

export const modules = ['Square', 'Rounded', 'Dots', 'Soft Square', 'Modular'] as const
export const eyes = ['Square', 'Rounded', 'Circle', 'Bold Frame'] as const
export type Colors = { ink: string; paper: string; frame: string; center: string; shield: string }
export type Style = {
  colors: Colors
  module: (typeof modules)[number]
  eye: (typeof eyes)[number]
  logo?: string
  logoSize: 'Petit' | 'Moyen' | 'Grand'
}
export const margin = 4

function palette(name: string, ink: string, paper: string, frame: string, center: string) {
  return { name, colors: { ink, paper, frame, center, shield: '#FFFFFF' } }
}
export const palettes = [
  palette('Classic Black', '#000000', '#FFFFFF', '#000000', '#000000'),
  palette('QUBI BOLD', '#111111', '#C7FF3D', '#111111', '#173CBA'),
  palette('Midnight', '#251C54', '#F1EFFF', '#422093', '#7627B0'),
  palette('Electric Blue', '#1243C9', '#EDFAFF', '#091960', '#1451DB'),
  palette('Minimal Ink', '#303A38', '#F5F1E8', '#223631', '#306455'),
  palette('Coral', '#841F35', '#FFF0E8', '#531129', '#BF301D'),
]
function preset(name: string, index: number, module: Style['module'], eye: Style['eye']) {
  const style: Style = { colors: palettes[index].colors, module, eye, logoSize: 'Petit' }
  return { name, style }
}
export const presets = [
  preset('Classic', 0, 'Square', 'Square'),
  preset('QUBI BOLD', 1, 'Modular', 'Bold Frame'),
  preset('Midnight', 2, 'Rounded', 'Rounded'),
  preset('Electric', 3, 'Dots', 'Circle'),
  preset('Soft Minimal', 4, 'Soft Square', 'Rounded'),
  preset('Coral Punch', 5, 'Rounded', 'Bold Frame'),
]
export const classic = presets[0].style
export const sameColors = (a: Colors, b: Colors) =>
  Object.keys(a).every((k) => a[k as keyof Colors] === b[k as keyof Colors])
export function styleName(s: Style) {
  return (
    (!s.logo &&
      presets.find(
        ({ style: p }) => s.module === p.module && s.eye === p.eye && sameColors(s.colors, p.colors),
      )?.name) ||
    'Personnalisé'
  )
}
export const isHex = (s: string) => /^#[0-9A-F]{6}$/i.test(s)

// Conservative candidate windows. Only a successful decode enables download.
export function logoWindows({ size, level, reserved, cells }: Matrix) {
  const limit = Math.floor(size * { L: 0, M: 0.2, Q: 0.23, H: 0.26 }[level])
  const windows = []
  for (let side = 3; side <= limit; side += 2) {
    const start = (size - side) / 2
    let dark = 0
    for (let y = start; y < start + side; y++)
      for (let x = start; x < start + side; x++) {
        const i = y * size + x
        if (reserved[i]) return windows
        dark += cells[i]
      }
    windows.push({ side, start, dark, coverage: (100 * side * side) / (size * size) })
  }
  return windows
}
export function logoChoices(matrix: Matrix) {
  const all = logoWindows(matrix)
  const names: Style['logoSize'][] = ['Petit', 'Moyen', 'Grand']
  const selected =
    all.length > 3
      ? [all[Math.floor(all.length / 3)], all[Math.floor((2 * all.length) / 3)], all[all.length - 1]]
      : all
  return selected.map((w, i) => ({ ...w, name: names[i] }))
}
export function logoWindow(matrix: Matrix, style: Style) {
  return style.logo ? logoChoices(matrix).find((w) => w.name === style.logoSize) : undefined
}
