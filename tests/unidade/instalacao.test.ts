import { expect, test } from 'vitest'
import { comoInstalar, lerAparelho, mostrarAviso, riscoNoSafari, type Aparelho } from '../../src/dominio/instalacao'
import { adiarInstalacao, lerAdiamento } from '../../src/servicos/instalacao'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
const WINDOWS_FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0'

test.each<[string, string, number, Aparelho]>([
  ['iPhone com Safari', IPHONE, 5, { sistema: 'ios', safari: true }],
  ['iPhone com Chrome', IPHONE_CHROME, 5, { sistema: 'ios', safari: false }],
  ['iPad, que se apresenta como Mac', MAC, 5, { sistema: 'ios', safari: true }],
  ['Mac com Safari', MAC, 0, { sistema: 'mac', safari: true }],
  ['Mac com Chrome', MAC_CHROME, 0, { sistema: 'mac', safari: false }],
  ['Android', ANDROID, 5, { sistema: 'android', safari: false }],
  ['Windows com Firefox', WINDOWS_FIREFOX, 0, { sistema: 'outro', safari: false }],
])('FR-037: reconhece %s', (_, ua, toques, esperado) => expect(lerAparelho(ua, toques)).toEqual(esperado))

const s = (ua: string, parte: { instalado?: boolean; direto?: boolean; toques?: number } = {}) =>
  ({ ...lerAparelho(ua, parte.toques ?? 5), instalado: parte.instalado ?? false, direto: parte.direto ?? false })

test('FR-036 e FR-037: instala direto quando o navegador oferece; senão, mostra o passo a passo no celular', () => {
  expect(comoInstalar(s(ANDROID, { direto: true }))).toBe('direto')
  expect(comoInstalar(s(ANDROID))).toBe('android')
  expect(comoInstalar(s(IPHONE))).toBe('ios')
  expect(comoInstalar(s(IPHONE_CHROME))).toBe('ios')
  expect(comoInstalar(s(MAC, { toques: 0 }))).toBe('mac')
  expect(comoInstalar(s(MAC_CHROME, { toques: 0, direto: true }))).toBe('direto')
  expect(comoInstalar(s(WINDOWS_FIREFOX, { toques: 0 }))).toBeUndefined()
})

test('FR-036: já instalado, não há aviso nem botão', () => {
  for (const ua of [IPHONE, ANDROID, MAC]) expect(comoInstalar(s(ua, { instalado: true, direto: true }))).toBeUndefined()
})

test('FR-036: "Agora não" esconde o aviso por 7 dias', () => {
  expect(mostrarAviso(undefined, '2027-01-10')).toBe(true)
  expect(mostrarAviso('2027-01-10', '2027-01-10')).toBe(false)
  expect(mostrarAviso('2027-01-10', '2027-01-16')).toBe(false)
  expect(mostrarAviso('2027-01-10', '2027-01-17')).toBe(true)
  // Relógio do aparelho atrasado: um adiamento no futuro não pode esconder o aviso para sempre.
  expect(mostrarAviso('2030-01-01', '2027-01-10')).toBe(true)
})

test('FR-046: só quem usa o Safari sem instalar corre o risco de perder as viagens', () => {
  expect(riscoNoSafari(s(IPHONE))).toBe(true)
  expect(riscoNoSafari(s(MAC, { toques: 0 }))).toBe(true)
  expect(riscoNoSafari(s(IPHONE, { instalado: true }))).toBe(false)
  expect(riscoNoSafari(s(ANDROID))).toBe(false)
})

test('FR-042: o adiamento guardado é validado, e o armazenamento bloqueado não quebra nada', () => {
  const dados = new Map<string, string>()
  const abrir = () => ({ getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v) })
  expect(lerAdiamento(abrir)).toBeUndefined()
  adiarInstalacao('2027-01-10', abrir)
  expect(lerAdiamento(abrir)).toBe('2027-01-10')
  for (const k of dados.keys()) dados.set(k, '<script>')
  expect(lerAdiamento(abrir)).toBeUndefined()
  const bloqueado = () => { throw new Error('bloqueado') }
  expect(lerAdiamento(bloqueado)).toBeUndefined()
  expect(() => adiarInstalacao('2027-01-10', bloqueado)).not.toThrow()
})
