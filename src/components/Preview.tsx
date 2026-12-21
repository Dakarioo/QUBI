import hello from '../assets/hello.svg?inline'
import {
  Check,
  AlertCircle,
  LoaderCircle,
  PenLine,
  ArrowUp,
  Palette,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import { styleName } from '../features/qr-generator/style'
import { labels } from './useReadability'
import type { Level } from '../features/qr-generator/model'
import { ExportPanel, type ExportProps } from './ExportPanel'
import { formats } from './formats'

const states = {
  ready: [Check, 'Généré', ''],
  busy: [LoaderCircle, 'Génération…', 'Création de ton code…'],
  invalid: [AlertCircle, 'À corriger', 'Vérifie les champs signalés.'],
  modified: [PenLine, 'Modifié', 'Génère à nouveau ton code.'],
  empty: [null, 'En attente', 'Crée ton premier QR code.'],
} as const

type Props = ExportProps & {
  children?: import('react').ReactNode
  reset: () => void
  retry: () => void
  edit: (d: boolean) => void
  design: boolean
  level: Level
  busy: boolean
  invalid: boolean
  modified: boolean
}
export function Preview({
  level,
  busy,
  invalid,
  modified,
  reset,
  retry,
  edit,
  design,
  children,
  ...props
}: Props) {
  const { result, kind, review, style } = props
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
            <img className="code" alt="QR code statique généré" src={review?.src} />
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
          {result && <strong>{review?.fallback ? 'Aperçu Classic' : styleName(style)}</strong>}
          {!design && result && (
            <button className="customize" onClick={() => edit(true)}>
              <Palette />
              Personnaliser
            </button>
          )}
        </div>
      </div>
      {review && (
        <div className="diagnostic" data-review={review.state}>
          <div role="status">
            <b>
              {review.state === 'verified' ? (
                <ShieldCheck />
              ) : review.state === 'pending' ? (
                <LoaderCircle />
              ) : (
                <TriangleAlert />
              )}
              {labels[review.state]}
            </b>
            <p>{review.message}</p>
          </div>
          {review.state === 'unavailable' && (
            <button className="subtle" onClick={retry}>
              Réessayer
            </button>
          )}
          {(review.fallback || (review.state === 'risk' && styleName(style) !== 'Classic')) && (
            <button className="subtle" onClick={reset}>
              Appliquer Classic
            </button>
          )}
        </div>
      )}
      <ExportPanel key={result ? 'generated' : 'empty'} {...props} />
      {children}
      {result && (
        <button className="returnToForm" onClick={() => edit(false)}>
          <ArrowUp />
          Modifier le contenu
        </button>
      )}
    </section>
  )
}
