import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Download, FileDown, AlertCircle, Check } from 'lucide-react'
import {
  download,
  exportFile,
  sizes,
  type Output,
  type Resolution,
} from '../features/qr-generator/exporters'
import type { Kind, Matrix } from '../features/qr-generator/model'

export type ExportProps = {
  pixels: Resolution
  setPixels: (size: Resolution) => void
  kind: Kind
  result: Matrix | null
}
export function ExportPanel({ pixels, setPixels, kind, result }: ExportProps) {
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  async function save(output: Output) {
    if (!result || saving) return
    setSaving(true)
    setFailed(false)
    setNotice('Préparation…')
    try {
      const file = await exportFile(result, kind, output)
      if (active.current) {
        download(file)
        setNotice('Téléchargement ' + output.format.toUpperCase() + ' demandé au navigateur.')
      }
    } catch {
      if (active.current) {
        setNotice('')
        setFailed(true)
      }
    } finally {
      if (active.current) setSaving(false)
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
        <button disabled={!result || saving} onClick={() => save({ format: 'png', pixels })}>
          <Download />
          PNG
        </button>
        <button disabled={!result || saving} onClick={() => save({ format: 'svg' })}>
          <FileDown />
          SVG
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
          Export impossible. Réessaie ou choisis l’autre format.
        </p>
      )}
    </div>
  )
}
