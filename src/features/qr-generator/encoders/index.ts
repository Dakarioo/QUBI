import type { Draft } from '../model'
import { compactPhone } from '../validators/fields'
import { vcard } from './vcard'

function component(value: string) {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => '%' + char.charCodeAt(0).toString(16).toUpperCase(),
  )
}

function mailto({ email, subject, message }: Draft) {
  const [local, domain] = email.trim().split('@')
  const query = []
  if (subject) query.push('subject=' + component(subject))
  if (message) query.push('body=' + component(message.replace(/\r\n?|\n/g, '\r\n')))
  return 'mailto:' + component(local) + '@' + domain + (query.length ? '?' + query.join('&') : '')
}

function wifi({ ssid, security, password, hidden }: Draft) {
  const escape = (s: string) => s.replace(/[\\;,:"]/g, '\\$&')
  const parts = ['T:' + security, 'S:' + escape(ssid)]
  if (security !== 'nopass') parts.push('P:' + escape(password))
  if (hidden) parts.push('H:true')
  return 'WIFI:' + parts.join(';') + ';;'
}

// Call only after field validation. No redirects, remote calls or tracking values.
export function encode(data: Draft): string {
  switch (data.kind) {
    case 'url':
      return data.url.trim()
    case 'text':
      return data.text
    case 'email':
      return mailto(data)
    case 'phone':
      return 'tel:' + compactPhone(data.phone)
    case 'sms':
      return 'sms:' + compactPhone(data.phone) + (data.message ? '?body=' + component(data.message) : '')
    case 'wifi':
      return wifi(data)
    case 'contact':
      return vcard(data)
  }
}
