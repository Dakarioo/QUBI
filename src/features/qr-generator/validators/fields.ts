import { securityModes, type Draft, type Issues } from '../model'

export function isHttpUrl(value: string) {
  if (
    !/^https?:\/\/[^/?#]/i.test(value) ||
    /[\s\\\u0000-\u001f\u007f]/u.test(value) ||
    /%(?![\da-f]{2})/i.test(value)
  )
    return false
  try {
    const url = new URL(value)
    return (
      !!url.hostname &&
      !url.hostname.includes('..') &&
      !url.hostname.startsWith('.') &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

export function compactPhone(phone: string) {
  return phone.replace(/[\s().-]/g, '')
}
function isPhone(phone: string) {
  return /^\+?[\d ().-]+$/.test(phone) && /^(?:\+[1-9]\d{6,14}|\d{6,15})$/.test(compactPhone(phone))
}
function isEmail(value: string) {
  const [local, domain, ...extra] = value.split('@')
  if (!domain || extra.length || value.length > 254 || local.length > 64) return false
  return (
    /^[a-z\d!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z\d!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) &&
    domain.includes('.') &&
    domain.split('.').every((part) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(part))
  )
}

const urlMessage = 'Saisissez une adresse complète commençant par https:// ou http://.'
const phoneMessage = 'Vérifiez le numéro de téléphone et son indicatif, par exemple +33 6 12 34 56 78.'
const emailMessage = 'Saisissez une adresse e-mail valide, par exemple nom@example.com.'

export function validate(data: Draft): Issues {
  const errors: Issues = {}
  // Bound work before escaping, URI conversion or folding long strings.
  for (const value of Object.values(data)) {
    if (typeof value !== 'string') continue
    if (value.length > 2953)
      return { form: 'Contenu trop long. Réduisez la quantité de texte à encoder.' }
    if (/[\uD800-\uDFFF]/u.test(value) || value.includes('\0'))
      return { form: 'Un caractère est illisible. Vérifiez le texte copié.' }
  }
  switch (data.kind) {
    case 'url':
      if (!isHttpUrl(data.url.trim())) errors.url = urlMessage
      break
    case 'text':
      if (!data.text.trim()) errors.text = 'Saisissez du texte avant de générer le code.'
      break
    case 'email':
      if (!isEmail(data.email.trim())) errors.email = emailMessage
      if (/[\r\n]/.test(data.subject)) errors.subject = 'L’objet doit tenir sur une seule ligne.'
      break
    case 'sms':
    case 'phone':
      if (!isPhone(data.phone.trim())) errors.phone = phoneMessage
      break
    case 'wifi': {
      const { ssid, password, security } = data
      if (!ssid.trim() || /[\r\n]/.test(ssid) || new TextEncoder().encode(ssid).length > 32)
        errors.ssid = 'Saisissez un nom de réseau de 1 à 32 octets.'
      if (!securityModes.includes(security)) errors.security = 'Sélectionnez un mode de sécurité.'
      if (security !== 'nopass') {
        if (!password || /[\r\n]/.test(password))
          errors.password = 'Saisissez le mot de passe du réseau.'
        else if (security === 'WPA' && !/^[0-9a-f]{64}$/i.test(password)) {
          const bytes = new TextEncoder().encode(password).length
          if (bytes < 8 || bytes > 63)
            errors.password = 'Utilisez de 8 à 63 octets ou une clé de 64 chiffres hexadécimaux.'
        }
      }
      break
    }
    case 'contact':
      if (!data.lastName.trim() && !data.firstName.trim())
        errors.lastName = 'Indiquez au moins un nom ou un prénom.'
      if (data.email.trim() && !isEmail(data.email.trim())) errors.email = emailMessage
      if (data.phone.trim() && !isPhone(data.phone.trim())) errors.phone = phoneMessage
      if (data.url.trim() && !isHttpUrl(data.url.trim())) errors.url = urlMessage
      break
  }
  return errors
}
