import hello from '../assets/hello.svg?inline'
import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Download, Check, FileDown, AlertCircle } from 'lucide-react'
import { svgSource } from '../features/qr-generator/services/render'
import {
  download,
  exportFile,
  sizes,
  type Output,
  type Resolution,
} from '../features/qr-generator/exporters'
import type { Matrix, Kind } from '../features/qr-generator/model'

type Props = {
  pixels: Resolution
  setPixels: (size: Resolution) => void
  result: Matrix | null
  kind: Kind
  busy: boolean
  invalid: boolean
}
export function Preview({ result, kind, busy, invalid, pixels, setPixels }: Props) {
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
    try {
      const file = await exportFile(result, kind, output)
      if (active.current) download(file)
    } catch {
      if (active.current) setFailed(true)
    } finally {
      if (active.current) setSaving(false)
    }
  }
  return (
    <section className="panel preview" aria-label="Résultat" id="preview" tabIndex={-1}>
      <div className={'canvas' + (result ? ' ready' : '')}>
        <div className="previewHead">
          <h2>Aperçu</h2>
          <span className="status" role="status">
            {result ? (
              <>
                <Check />
                Prêt
              </>
            ) : (
              <>
                <i />
                {busy ? 'Génération…' : invalid ? 'À corriger' : 'En attente'}
              </>
            )}
          </span>
        </div>
        <div className="display">
          {result ? (
            <img
              className="code"
              alt="QR code statique généré"
              src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgSource(result))}
            />
          ) : (
            <img className="mascot" alt="" src={hello} />
          )}
        </div>
        <p className="previewText">
          {result
            ? 'Statique  ·  ' + result.size + ' × ' + result.size + ' modules  ·  Niveau ' + result.level
            : busy
              ? 'Création de votre code…'
              : 'Votre QR code apparaîtra ici.'}
        </p>
      </div>
      <div className="export">
        <div className="exportHead">
          <h3>Télécharger</h3>
          <label className="resolution">
            <select
              value={pixels}
              aria-label="Résolution PNG"
              onChange={(e) => setPixels(Number(e.target.value) as Resolution)}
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
        {failed && (
          <p className="error" role="alert">
            <AlertCircle />
            Export impossible. Réessayez ou choisissez l’autre format.
          </p>
        )}
      </div>
    </section>
  )
}
