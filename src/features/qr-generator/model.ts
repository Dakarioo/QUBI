export const kinds = ['url', 'text', 'email', 'phone', 'sms', 'wifi', 'contact'] as const
export type Kind = (typeof kinds)[number]
export const levels = ['L', 'M', 'Q', 'H'] as const
export type Level = (typeof levels)[number]
export const securityModes = ['WPA', 'WEP', 'nopass'] as const
export type Security = (typeof securityModes)[number]

export function blank(kind: Kind) {
  return {
    kind,
    url: '',
    text: '',
    email: '',
    subject: '',
    message: '',
    phone: '',
    ssid: '',
    security: 'WPA' as Security,
    password: '',
    hidden: false,
    lastName: '',
    firstName: '',
    organization: '',
    job: '',
  }
}
export type Draft = ReturnType<typeof blank>
export type Field = Exclude<keyof Draft, 'kind'>
export type Issues = Partial<Record<Field | 'form', string>>
export type Matrix = Readonly<{
  size: number
  version: number
  level: Level
  cells: Uint8Array
  reserved: Uint8Array
  payload: Uint8Array
}>
export type Generation = { ok: true; matrix: Matrix } | { ok: false; issues: Issues }
