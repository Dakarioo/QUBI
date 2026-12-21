import { useState, useRef, useLayoutEffect } from 'react'
import { ChevronDown, Download, FileDown, AlertCircle, Check } from 'lucide-react'
import {
  download,
  exportFile,
  sizes,
  type Output,
  type Resolution,
} from '../features/qr-generator/exporters'
import type { Kind, Matrix } from '../features/qr-generator/model'

import type { Style } from '../features/qr-generator/style'
import type { Review } from './useReadability'
export type ExportProps = {
  style: Style
  review: Review | null
  pixels: Resolution
  setPixels: (size: Resolution) => void
  kind: Kind
  result: Matrix | null
}
export function ExportPanel({ pixels, setPixels, kind, result, style, review }: ExportProps) {
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const version = useRef(0)
  useLayoutEffect(() => {
    setSaving(false)
    setFailed(false)
    if (result) setNotice('')
    return () => {
      version.current++
    }
  }, [result, style, pixels])
  const disabled = !review?.canvas || saving
  async function save(output: Output) {
    if (!result || disabled) return
    const active = version.current
    setSaving(true)
    setFailed(false)
    setNotice('Préparation…')
    try {
      const file = await exportFile(result, kind, output, style, review.canvas)
      if (active === version.current) {
        download(file)
        setNotice('Téléchargement ' + output.format.toUpperCase() + ' demandé au navigateur.')
      }
    } catch {
      if (active === version.current) {
        setNotice('')
        setFailed(true)
      }
    } finally {
      if (active === version.current) setSaving(false)
    }
  }

  return (
    <div className="export">
      <div className="exportHead">
        <h3>Télécharger</h3>
        <label className="resolution">
          <select
            value={pixels}
            aria-label="Résolution PNG"
            disabled={saving}
            onChange={(e) => {
              setPixels(Number(e.target.value) as Resolution)
              setNotice('PNG · ' + e.target.value + ' px sélectionnés.')
            }}
          >
            {sizes.map((n) => (
              <option key={n} value={n}>
                {n} × {n} px
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
      </div>
      <div className="formats">
        <button disabled={disabled} onClick={() => save({ format: 'png', pixels })}>
          <Download />
          PNG
        </button>
        <button disabled={disabled} onClick={() => save({ format: 'svg' })}>
          <FileDown />
          SVG
        </button>
        <button disabled={disabled} onClick={() => save({ format: 'pdf' })}>
          <FileDown />
          PDF
        </button>
      </div>
      <div role="status">
        {notice && (
          <p className="notice" key={notice}>
            {!saving && <Check />}
            {notice}
          </p>
        )}
      </div>
      {failed && (
        <p className="error" role="alert">
          <AlertCircle />
          Export impossible. Réessaie ou choisis un autre format.
        </p>
      )}
    </div>
  )
}
