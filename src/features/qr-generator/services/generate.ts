import QRCode from 'qrcode'
import { encode } from '../encoders'
import { validate } from '../validators/fields'
import { levels, type Level, type Draft, type Generation, type Issues } from '../model'

// Version 40, one byte segment. Measure the final payload, not the visible form.
export const capacity = { L: 2953, M: 2331, Q: 1663, H: 1273 } as const
type Prepared = { ok: true; bytes: Uint8Array } | { ok: false; issues: Issues }
export function prepare(data: Draft, level: Level): Prepared {
  const issues = validate(data)
  if (Object.keys(issues).length) return { ok: false, issues }
  if (!levels.includes(level))
    return { ok: false, issues: { form: 'Choisissez un niveau de correction.' } }
  try {
    const bytes = new TextEncoder().encode(encode(data))
    if (bytes.length > capacity[level])
      return {
        ok: false,
        issues: {
          form:
            'Contenu trop long pour le niveau ' +
            level +
            ' (' +
            bytes.length +
            ' octets sur ' +
            capacity[level] +
            '). Raccourcissez le contenu' +
            (level === 'L' ? ' ou retirez des champs.' : ' ou réduisez la correction.'),
        },
      }
    return { ok: true, bytes }
  } catch {
    return {
      ok: false,
      issues: { form: 'Impossible de lire le contenu. Vérifiez les caractères saisis.' },
    }
  }
}

export function generate(data: Draft, level: Level): Generation {
  const result = prepare(data, level)
  if (!result.ok) return result
  try {
    const bytes = result.bytes
    const { modules, version } = QRCode.create([{ mode: 'byte', data: bytes }], {
      errorCorrectionLevel: level,
    })
    return {
      ok: true,
      matrix: {
        size: modules.size,
        cells: modules.data,
        reserved: modules.reservedBit,
        payload: bytes,
        version,
        level,
      },
    }
  } catch {
    return { ok: false, issues: { form: 'Génération impossible. Vérifiez le contenu et réessayez.' } }
  }
}
