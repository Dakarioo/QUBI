import Papa from 'papaparse'
import { blank, kinds, securityModes, type Draft, type Kind, type Level } from '../qr-generator/model'
import { prepare } from '../qr-generator/services/generate'

export const maxRows = 250,
  maxFile = 1024 * 1024
export const columns = {
  name: ['Nom de fichier', 'filename', 'nom', 'name', 'fichier'],
  type: ['Type de QR', 'type', 'kind'],
  content: ['Contenu', 'content', 'contenu', 'data', 'texte', 'text', 'url'],
  subject: ['Objet', 'subject'],
  message: ['Message', 'body'],
  security: ['Sécurité', 'security'],
  password: ['Mot de passe', 'password', 'cle'],
  hidden: ['Réseau masqué', 'hidden', 'masque'],
  firstName: ['Prénom', 'firstname'],
  organization: ['Entreprise', 'organization'],
  job: ['Poste', 'job'],
  email: ['E-mail du contact', 'email'],
  phone: ['Téléphone du contact', 'phone'],
  url: ['Site du contact', 'website'],
}
export type Column = keyof typeof columns
export const fields = Object.keys(columns) as Column[]
export type Mapping = Record<Column, number>
export type Source = { number: number; cells: string[] }
export type Sheet = { headers: string[]; rows: Source[]; mapping: Mapping; delimiter: string }
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}|[-_ ]/gu, '')
    .trim()
export async function readCSV(file: Blob) {
  if (file.size > maxFile) throw Error('Fichier trop lourd. Limite de 1 Mio.')
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
  } catch {
    throw Error('Enregistre le CSV en UTF-8.')
  }
  return parseCSV(text)
}
export function parseCSV(text: string): Sheet {
  if (new TextEncoder().encode(text).length > maxFile) throw Error('CSV supérieur à 1 Mio.')
  const options = { skipEmptyLines: true, delimitersToGuess: [',', ';'] }
  const parsed = Papa.parse<string[]>(text.replace(/^\uFEFF/, ''), { ...options, preview: maxRows + 2 })
  if (parsed.errors.length)
    throw Error(
      'CSV illisible. Vérifie les guillemets, les colonnes et le séparateur virgule ou point-virgule.',
    )
  const [headers, ...data] = parsed.data
  if (
    !headers ||
    headers.length < 3 ||
    headers.length > 32 ||
    headers.some((h) => !h.trim() || h.length > 80) ||
    new Set(headers.map(norm)).size !== headers.length
  )
    throw Error('Prévois 3 à 32 en-têtes distincts de 1 à 80 caractères.')
  if (!data.length) throw Error('Ajoute au moins une ligne de données.')
  if (data.length > maxRows || parsed.meta.truncated)
    throw Error('Limite de 250 lignes de données par lot.')
  if (data.some((r) => r.length > 32)) throw Error('Limite de 32 colonnes.')
  const mapping = {} as Mapping
  for (const key of fields) {
    const aliases = columns[key].map(norm)
    mapping[key] = headers.findIndex((h) => aliases.includes(norm(h)))
  }
  return {
    headers,
    rows: data.map((cells, i) => ({ cells, number: i + 2 })),
    mapping,
    delimiter: parsed.meta.delimiter,
  }
}
export function mappingError(m: Mapping) {
  if ([m.name, m.type, m.content].some((v) => v < 0))
    return 'Associe le nom de fichier, le type et le contenu.'
  const assigned = Object.values(m).filter((v) => v >= 0)
  return new Set(assigned).size !== assigned.length ? 'Chaque colonne ne peut servir qu’une fois.' : ''
}
const aliases: Record<string, Kind> = {
  texte: 'text',
  telephone: 'phone',
  tel: 'phone',
  vcard: 'contact',
  mail: 'email',
}
export type Row = { number: number; name: string; draft?: Draft; error?: string }
export function mapRow(row: Source, sheet: Sheet, level: Level): Row {
  const get = (k: Column) => row.cells[sheet.mapping[k]] ?? ''
  const base = { number: row.number, name: get('name').slice(0, 256) }
  const error = mappingError(sheet.mapping)
  if (error) return { ...base, error }
  if (row.cells.length !== sheet.headers.length)
    return { ...base, error: 'Nombre de champs différent des en-têtes.' }
  const raw = norm(get('type'))
  const kind = kinds.find((k) => k === raw) ?? (Object.hasOwn(aliases, raw) ? aliases[raw] : undefined)
  if (!kind)
    return { ...base, error: 'Type inconnu. Choisis url, text, email, phone, sms, wifi ou contact.' }
  const draft = blank(kind)
  const value = get('content')
  switch (kind) {
    case 'text':
      draft.text = value
      break
    case 'url':
      draft.url = value
      break
    case 'email':
      draft.email = value
      draft.subject = get('subject')
      draft.message = get('message')
      break
    case 'phone':
    case 'sms':
      draft.phone = value
      if (kind === 'sms') draft.message = get('message')
      break
    case 'wifi': {
      draft.ssid = value
      const mode = securityModes.find((k) => norm(k) === norm(get('security')))
      if (!mode) return { ...base, error: 'Indique la sécurité Wi-Fi (WPA, WEP ou nopass).' }
      draft.security = mode
      draft.password = get('password')
      if (mode === 'nopass' && draft.password)
        return { ...base, error: 'Retire la clé du réseau ouvert.' }
      const hidden = norm(get('hidden'))
      if (!['', 'oui', 'non', '1', '0', 'true', 'false'].includes(hidden))
        return { ...base, error: 'Réseau masqué attend oui ou non.' }
      draft.hidden = ['1', 'true', 'oui'].includes(hidden)
      break
    }
    case 'contact':
      draft.lastName = value
      for (const k of ['firstName', 'organization', 'job', 'phone', 'email', 'url'] as const)
        draft[k] = get(k)
  }
  const prepared = prepare(draft, level)
  return prepared.ok ? { ...base, draft } : { ...base, error: Object.values(prepared.issues).join(' ') }
}
export function fileStem(raw: string, index: number, taken: Set<string>) {
  let stem = raw
    .slice(0, 256)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/\.(png|svg|pdf)$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 64)
  if (!stem) stem = 'qr-' + String(index).padStart(3, '0')
  if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(stem)) stem = 'qr-' + stem
  let name = stem
  for (let n = 2; taken.has(name.toLowerCase()); n++) name = stem + '-' + n
  taken.add(name.toLowerCase())
  return name
}
