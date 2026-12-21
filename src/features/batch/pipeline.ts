import { strToU8, zipSync, type Zippable } from 'fflate'
import type { Level } from '../qr-generator/model'
import type { Style } from '../qr-generator/style'
import { logoWindow } from '../qr-generator/style'
import { generate } from '../qr-generator/services/generate'
import { svgSource } from '../qr-generator/services/render'
import { check, risks } from '../qr-generator/services/readability'
import { exportFile } from '../qr-generator/exporters'
import { fileStem, type Row } from './csv'

export type Options = { format: 'png' | 'svg'; level: Level; style: Style; pixels: 512 | 1024 }
export type Outcome = { number: number; file?: string; error?: string; warning?: string }
export const maxOutput = 32 * 1024 * 1024
export function errorCSV(results: Outcome[]) {
  const lines = results.flatMap((r) =>
    r.error ? [r.number + ';"' + r.error.replaceAll('"', '""') + '"'] : [],
  )
  return '\uFEFFligne;erreur\r\n' + lines.join('\r\n')
}
export function archive(files: Record<string, Uint8Array>, results: Outcome[]) {
  const entries = results.filter((r) => r.file).map((r) => ({ line: r.number, file: r.file }))
  const zip: Zippable = {
    'manifest.json': strToU8(JSON.stringify({ version: 1, entries }, null, 2)),
    'errors.csv': strToU8(errorCSV(results)),
  }
  if (!entries.length || entries.length !== Object.keys(files).length)
    throw Error('Fichiers incohérents')
  for (const { file } of entries) {
    if (
      !file ||
      !files[file] ||
      !/^[-\w]+\.(svg|png)$/.test(file) ||
      Object.hasOwn(zip, 'qr-codes/' + file)
    )
      throw Error('Nom incohérent')
    zip['qr-codes/' + file] = files[file]
  }
  // PNG is compressed already. Store entries to keep compression time and transient memory bounded.
  return new Blob([zipSync(zip, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: 'application/zip' })
}
async function produce(row: Row, options: Options, signal: AbortSignal) {
  const { level, style, pixels, format } = options
  if (!row.draft) return { error: row.error ?? 'Ligne invalide.' }
  const result = generate(row.draft, level)
  if (!result.ok) return { error: Object.values(result.issues).join(' ') }
  const m = result.matrix
  if (style.logo && !logoWindow(m, style))
    return { error: 'Logo incompatible avec la matrice. Réduis-le ou retire-le.' }
  const svg = svgSource(m, style)
  const canvas = await check(m, style, svg, pixels, signal)
  if (!canvas) return { error: 'Échec du décodage. Essaie Classic ou augmente la résolution.' }
  signal.throwIfAborted()
  const output = format === 'png' ? ({ format, pixels } as const) : ({ format } as const)
  const { blob } = await exportFile(m, row.draft.kind, output, style, canvas)
  return { bytes: new Uint8Array(await blob.arrayBuffer()), warning: risks(m, style, pixels).join(' ') }
}
export async function runBatch(
  rows: Row[],
  options: Options,
  signal: AbortSignal,
  progress: (r: Outcome[]) => void,
) {
  const results: Outcome[] = []
  const files: Record<string, Uint8Array> = {}
  const taken = new Set<string>()
  let used = 0
  for (const row of rows) {
    signal.throwIfAborted()
    const outcome: Outcome = { number: row.number }
    try {
      const result = await produce(row, options, signal)
      if (!result.bytes) outcome.error = result.error
      else if (used + result.bytes.byteLength > maxOutput)
        outcome.error = 'Limite de 32 Mio atteinte. Divise le lot.'
      else {
        outcome.file = fileStem(row.name, row.number, taken) + '.' + options.format
        files[outcome.file] = result.bytes
        used += result.bytes.byteLength
        outcome.warning = result.warning
      }
    } catch {
      outcome.error = 'Contrôle ou export indisponible. Réessaie dans un navigateur compatible.'
    }
    signal.throwIfAborted()
    results.push(outcome)
    progress([...results])
    if (results.length % 5 === 0) await new Promise((resolve) => setTimeout(resolve, 0))
  }
  signal.throwIfAborted()
  return used ? archive(files, results) : null
}
