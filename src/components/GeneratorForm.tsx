import { ArrowRight, CircleHelp, AlertCircle, LoaderCircle } from 'lucide-react'
import { formats } from './formats'
import {
  kinds,
  levels,
  type Kind,
  type Draft,
  type Issues,
  type Level,
} from '../features/qr-generator/model'
import { ContentFields } from './ContentFields'

const labels = { L: 'Faible', M: 'Moyenne', Q: 'Élevée', H: 'Maximale' }
type Props = {
  draft: Draft
  issues: Issues
  level: Level
  busy: boolean
  selectKind: (kind: Kind) => void
  selectLevel: (level: Level) => void
  update: (v: Partial<Draft>) => void
  explain: () => void
  submit: () => void
}
export function GeneratorForm({
  draft,
  issues,
  level,
  busy,
  selectKind,
  selectLevel,
  update,
  explain,
  submit,
}: Props) {
  return (
    <form
      autoComplete="off"
      className="panel editor"
      id="creation"
      aria-label="Créer un QR code"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <fieldset>
        <legend>
          <span className="step">1</span>Type de contenu
        </legend>
        <div className="types">
          {kinds.map((k) => {
            const [Icon, label] = formats[k]
            return (
              <label className="choice" key={k} title={formats[k][2]}>
                <input
                  type="radio"
                  name="kind"
                  value={k}
                  checked={k === draft.kind}
                  onChange={() => selectKind(k)}
                />
                <Icon />
                <span>{label}</span>
              </label>
            )
          })}
        </div>
        <div className={'fields ' + draft.kind} key={draft.kind}>
          <ContentFields data={draft} update={update} issues={issues} />
        </div>
      </fieldset>
      <div className="rule" />
      <fieldset>
        <legend>
          <span className="step">2</span>Correction d’erreur
          <button
            type="button"
            className="explain"
            aria-label="Comprendre la correction d’erreur"
            onClick={explain}
          >
            <CircleHelp />
          </button>
        </legend>
        <div className="levels">
          {levels.map((l) => (
            <label key={l} className="choice">
              <input
                type="radio"
                name="level"
                value={l}
                checked={l === level}
                onChange={() => selectLevel(l)}
              />
              <b>{l}</b>
              {labels[l]}
            </label>
          ))}
        </div>
        <p className="hint">
          Un niveau élevé résiste mieux aux dommages. M convient à la plupart des usages.
        </p>
      </fieldset>
      {issues.form && (
        <p className="error summary" role="alert" tabIndex={-1}>
          <AlertCircle />
          {issues.form}
        </p>
      )}
      <button type="submit" className="primary" aria-busy={busy} disabled={busy}>
        {busy ? (
          <>
            <LoaderCircle />
            Génération…
          </>
        ) : (
          <>
            Générer le QR code <ArrowRight />
          </>
        )}
      </button>
    </form>
  )
}
