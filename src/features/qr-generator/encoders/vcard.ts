import type { Draft } from '../model'
import { compactPhone } from '../validators/fields'

function escapeText(s: string) {
  return s
    .trim()
    .replace(/[\\,;]/g, '\\$&')
    .replace(/\r\n?|\n/g, '\\n')
}

// RFC 6350 counts UTF-8 bytes, including the leading space on continuation lines.
function fold(line: string) {
  const encoder = new TextEncoder()
  let bytes = 0,
    result = ''
  for (const char of line) {
    const length = encoder.encode(char).length
    if (bytes + length > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += char
    bytes += length
  }
  return result
}

export function vcard(data: Draft) {
  const first = escapeText(data.firstName),
    last = escapeText(data.lastName)
  const lines = [
    'BEGIN:VCARD',
    'VERSION:4.0',
    'FN:' + [first, last].filter(Boolean).join(' '),
    'N:' + last + ';' + first + ';;;',
  ]
  if (data.organization.trim()) lines.push('ORG:' + escapeText(data.organization))
  if (data.job.trim()) lines.push('TITLE:' + escapeText(data.job))
  if (data.phone.trim()) lines.push('TEL;VALUE=uri:tel:' + compactPhone(data.phone))
  if (data.email.trim()) lines.push('EMAIL:' + data.email.trim())
  if (data.url.trim()) lines.push('URL:' + data.url.trim())
  lines.push('END:VCARD')
  return lines.map(fold).join('\r\n') + '\r\n'
}
