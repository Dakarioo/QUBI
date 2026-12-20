import hello from '../assets/hello.svg?inline'
import { Check, AlertCircle, LoaderCircle, PenLine, ArrowUp } from 'lucide-react'
import { svgSource } from '../features/qr-generator/services/render'
import type { Level } from '../features/qr-generator/model'
import { ExportPanel, type ExportProps } from './ExportPanel'
import { formats } from './formats'

const states = {
  ready: [Check, 'Prêt', ''],
  busy: [LoaderCircle, 'Génération…', 'Création de ton code…'],
  invalid: [AlertCircle, 'À corriger', 'Vérifie les champs signalés.'],
  modified: [PenLine, 'Modifié', 'Génère à nouveau ton code.'],
  empty: [null, 'En attente', 'Crée ton premier QR code.'],
} as const

type Props = ExportProps & { level: Level; busy: boolean; invalid: boolean; modified: boolean }
export function Preview({ level, busy, invalid, modified, ...props }: Props) {
  const { result, kind } = props
  const state = result ? 'ready' : busy ? 'busy' : invalid ? 'invalid' : modified ? 'modified' : 'empty'
  const [Icon, label, message] = states[state]
  return (
    <section className="panel preview" aria-label="Résultat" id="preview" tabIndex={-1}>
      <div className={'canvas' + (result ? ' ready' : '')}>
        <div className="previewHead">
          <h2>Aperçu</h2>
          <span className="status" role="status" data-state={state}>
            {Icon ? <Icon /> : <i />}
            {label}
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
        <div className="previewText">
          {!result && <span>{message}</span>}
          <small>
            {formats[kind][1]} · {result ? result.size + ' × ' + result.size + ' modules' : 'Statique'} ·
            Niveau {level}
          </small>
        </div>
      </div>
      <ExportPanel key={result ? 'generated' : 'empty'} {...props} />
      {result && (
        <button
          className="returnToForm"
          onClick={() => {
            const target = document.querySelector<HTMLElement>('.fields input, .fields textarea')
            target?.focus()
            target?.scrollIntoView({ block: 'center' })
          }}
        >
          <ArrowUp />
          Modifier le contenu
        </button>
      )}
    </section>
  )
}
