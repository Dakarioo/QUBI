import { describe, it, expect } from 'vitest'
import { encode } from '../encoders'
import { blank, kinds, type Draft, type Kind } from '../model'
import { validate } from '../validators/fields'
import { generate } from '../services/generate'

describe('formats statiques', () => {
  it('garde le lien exact, sans normaliser son chemin', () => {
    const url = 'https://Exemple.fr:443/café?a=%20&b=2#Section'
    expect(encode({ ...blank('url'), url })).toBe(url)
  })
  it('préserve les espaces et les symboles', () => {
    const text = '  Café ☕\nÉté 🛼 + = ß  '
    expect(encode({ ...blank('text'), text })).toBe(text)
  })
  it('encode les composants mailto, sans injection de paramètres', () => {
    expect(
      encode({ ...blank('email'), email: 'a+b@example.org', subject: 'A & B?', message: '1\n2 #é' }),
    ).toBe('mailto:a%2Bb@example.org?subject=A%20%26%20B%3F&body=1%0D%0A2%20%23%C3%A9')
    expect(encode({ ...blank('email'), email: 'a@example.org' })).toBe('mailto:a@example.org')
  })
  it('conserve les préfixes des numéros', () => {
    expect(encode({ ...blank('phone'), phone: '+33 (6) 12-34-56-78' })).toBe('tel:+33612345678')
    expect(encode({ ...blank('phone'), phone: '00 49 1234567' })).toBe('tel:00491234567')
  })
  it('encode le corps SMS uniquement si présent', () => {
    const data = { ...blank('sms'), phone: '+1 202 555 0119' }
    expect(encode(data)).toBe('sms:+12025550119')
    expect(encode({ ...data, message: 'Ça & toi ?' })).toBe(
      'sms:+12025550119?body=%C3%87a%20%26%20toi%20%3F',
    )
  })
  it('échappe la syntaxe Wi-Fi y compris les barres obliques inverses', () => {
    expect(encode({ ...blank('wifi'), ssid: 'B;ar,:"\\', password: 'e:x;em,ple', hidden: true })).toBe(
      'WIFI:T:WPA;S:B\\;ar\\,\\:\\"\\\\;P:e\\:x\\;em\\,ple;H:true;;',
    )
  })
  it('omet le mot de passe en réseau ouvert et accepte le mode WEP', () => {
    const data = { ...blank('wifi'), ssid: 'Café', password: '12345' }
    expect(encode({ ...data, security: 'nopass' })).toBe('WIFI:T:nopass;S:Café;;')
    expect(encode({ ...data, security: 'WEP' })).toBe('WIFI:T:WEP;S:Café;P:12345;;')
  })
  it('sérialise une fiche vCard 4.0 et neutralise les nouvelles lignes de champ', () => {
    const data = {
      ...blank('contact'),
      firstName: 'Léo',
      lastName: 'Li, Jr',
      organization: 'A;B\\C',
      job: 'Direction\nTEL:123',
      email: 'a@example.org',
      url: 'https://example.org',
      phone: '+1 2025550119',
    }
    expect(encode(data)).toBe(
      [
        'BEGIN:VCARD',
        'VERSION:4.0',
        'FN:Léo Li\\, Jr',
        'N:Li\\, Jr;Léo;;;',
        'ORG:A\\;B\\\\C',
        'TITLE:Direction\\nTEL:123',
        'TEL;VALUE=uri:tel:+12025550119',
        'EMAIL:a@example.org',
        'URL:https://example.org',
        'END:VCARD',
        '',
      ].join('\r\n'),
    )
  })
  it('replie les lignes sans scinder un caractère UTF-8', () => {
    const lastName = 'é🙂'.repeat(50)
    const card = encode({ ...blank('contact'), lastName })
    for (const line of card.split('\r\n'))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(card.replaceAll('\r\n ', '')).toContain('FN:' + lastName + '\r\n')
  })
})
describe('validation avant création', () => {
  it.each(kinds)('refuse le formulaire vide de type %s', (kind) =>
    expect(generate(blank(kind), 'M').ok).toBe(false),
  )
  it.each([
    'javascript:alert(1)',
    'ftp://example.com',
    'https:/example.com',
    'https://',
    'https://a b',
    'https://user:pass@example.org',
    'https:///a',
    'https://a/%RR',
  ])('refuse %s', (url) => expect(validate({ ...blank('url'), url }).url).toBeTruthy())
  it.each(['http://example.fr', 'https://exemple.fr/été?i=1&z=2#ici', 'https://例子.测试'])(
    'accepte %s',
    (url) => expect(validate({ ...blank('url'), url })).toEqual({}),
  )
  const invalid: [Kind, Partial<Draft>][] = [
    ['text', { text: '   ' }],
    ['text', { text: '\uD800' }],
    ['email', { email: 'a..b@host.fr' }],
    ['email', { email: 'a@b.fr', subject: 'hi\ncc:someone' }],
    ['phone', { phone: '01234a56' }],
    ['sms', { phone: '++33647631234' }],
    ['wifi', { ssid: 'É'.repeat(17), security: 'nopass' }],
    ['wifi', { ssid: 'Test', password: 'court' }],
    ['wifi', { ssid: 'Test', security: 'WEP' }],
    ['contact', { firstName: 'A', url: 'ftp://host.fr' }],
    ['contact', { lastName: 'B', email: 'nope' }],
    ['contact', { lastName: 'A', phone: '123' }],
  ]
  it.each(invalid)('rejette les champs incorrects de %s', (kind, fields) => {
    expect(generate({ ...blank(kind), ...fields }, 'M').ok).toBe(false)
  })
  it('accepte le SSID ouvert sans mot de passe', () =>
    expect(generate({ ...blank('wifi'), ssid: 'test', security: 'nopass' }, 'M').ok).toBe(true))
  it('compte le contenu après encodage URI', () => {
    expect(generate({ ...blank('sms'), phone: '+12025550119', message: '🤝'.repeat(200) }, 'M').ok).toBe(
      false,
    )
  })
})
