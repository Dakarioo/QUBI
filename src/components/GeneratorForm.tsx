import {
  ArrowRight,
  Link2,
  AlignLeft,
  Mail,
  Phone,
  MessageSquare,
  Wifi,
  ContactRound,
  CircleHelp,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'
import {
  kinds,
  levels,
  type Kind,
  type Draft,
  type Issues,
  type Level,
} from '../features/qr-generator/model'
import { ContentFields } from './ContentFields'

const tabs = {
  url: [Link2, 'URL'],
  text: [AlignLeft, 'Texte'],
  email: [Mail, 'E-mail'],
  phone: [Phone, 'Téléphone'],
  sms: [MessageSquare, 'SMS'],
  wifi: [Wifi, 'Wi-Fi'],
  contact: [ContactRound, 'Contact'],
} as const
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
            const [Icon, label] = tabs[k]
            return (
              <label className="choice" key={k}>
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
        <p className="hint">Plus le niveau est élevé, mieux le code résiste aux dommages.</p>
      </fieldset>
      {issues.form && (
        <p className="error summary" role="alert" tabIndex={-1}>
          <AlertCircle />
          {issues.form}
        </p>
      )}
      <button type="submit" className="primary" disabled={busy}>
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
