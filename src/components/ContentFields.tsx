import { useState } from 'react'
import { Eye, EyeOff, Link2, AlertCircle } from 'lucide-react'
import type { Draft, Field, Issues, Security } from '../features/qr-generator/model'

type Props = { data: Draft; issues: Issues; update: (changes: Partial<Draft>) => void }
type TextField = Exclude<Field, 'security' | 'hidden'>

export function ContentFields({ data, issues, update }: Props) {
  const [visible, reveal] = useState(false)
  function field(
    name: TextField,
    label: string,
    placeholder: string,
    options: { type?: string; optional?: boolean; lines?: number; hint?: string } = {},
  ) {
    const id = 'field-' + name
    const error = issues[name]
    const help = error || options.hint
    const attrs = {
      id,
      value: data[name],
      placeholder,
      required: !options.optional,
      'aria-invalid': !!error,
      'aria-describedby': help ? id + '-message' : undefined,
      spellCheck: name === 'text' || name === 'message',
      autoComplete: 'off',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        update({ [name]: e.target.value }),
    }
    return (
      <div className="field" key={name}>
        <label htmlFor={id}>
          {label}
          {options.optional && <span> (facultatif)</span>}
        </label>
        <div className="entry">
          {name === 'url' && <Link2 size={19} className="inside" />}
          {options.lines ? (
            <textarea {...attrs} rows={options.lines} />
          ) : (
            <input {...attrs} type={options.type || 'text'} />
          )}
          {name === 'password' && (
            <button
              type="button"
              className="reveal"
              aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              onClick={() => reveal(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          )}
        </div>
        {help && (
          <p
            role={error ? 'alert' : undefined}
            id={id + '-message'}
            className={error ? 'error' : 'hint'}
          >
            {error && <AlertCircle />}
            {help}
          </p>
        )}
      </div>
    )
  }
  const phone = (optional = false) =>
    field('phone', 'Numéro de téléphone', '+33 6 12 34 56 78', { type: 'tel', optional })
  const email = (optional = false) =>
    field('email', 'Adresse e-mail', 'bonjour@example.com', { type: 'email', optional })
  const message = field('message', 'Message', 'Ton message…', { optional: true, lines: 3 })
  switch (data.kind) {
    case 'url':
      return field('url', 'Adresse URL', 'https://exemple.fr', {
        type: 'url',
        hint: 'Utilise un lien commençant par https:// ou http://.',
      })
    case 'text':
      return field('text', 'Texte', 'Écris ton texte ici…', {
        lines: 4,
        hint: 'Les accents, les symboles et les emoji sont acceptés.',
      })
    case 'phone':
      return (
        <>
          {phone()}
          <p className="hint">Préfère le format international avec l’indicatif du pays.</p>
        </>
      )
    case 'email':
      return (
        <>
          {email()}
          {field('subject', 'Objet', 'Objet de ton e-mail', { optional: true })}
          {message}
        </>
      )
    case 'sms':
      return (
        <>
          {phone()}
          {message}
          <p className="hint">Le préremplissage du message dépend du téléphone utilisé.</p>
        </>
      )
    case 'wifi':
      return (
        <>
          <div className="pair">
            {field('ssid', 'Nom du réseau (SSID)', 'Mon réseau')}
            <div className="field">
              <label htmlFor="field-security">Sécurité</label>
              <select
                id="field-security"
                value={data.security}
                onChange={(e) => {
                  reveal(false)
                  update({ security: e.target.value as Security, password: '' })
                }}
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Réseau ouvert</option>
              </select>
            </div>
          </div>
          {data.security !== 'nopass' &&
            field('password', 'Mot de passe', 'Mot de passe du réseau', {
              type: visible ? 'text' : 'password',
              hint: 'Toute personne ayant accès au QR code pourra lire ce mot de passe.',
            })}
          <label className="check">
            <input
              type="checkbox"
              checked={data.hidden}
              onChange={(e) => update({ hidden: e.target.checked })}
            />
            Réseau masqué
          </label>
        </>
      )
    case 'contact':
      return (
        <>
          <p className="hint">
            Renseigne au moins le nom ou le prénom. Les autres champs sont facultatifs.
          </p>
          <div className="pair">
            {field('firstName', 'Prénom', 'Prénom', { optional: true })}
            {field('lastName', 'Nom', 'Nom', { optional: true })}
            {field('organization', 'Entreprise', 'Entreprise', { optional: true })}
            {field('job', 'Fonction', 'Fonction', { optional: true })}
            {phone(true)}
            {email(true)}
          </div>
          {field('url', 'Site internet', 'https://exemple.fr', { type: 'url', optional: true })}
        </>
      )
  }
}
