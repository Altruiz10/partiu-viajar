import * as fc from 'fast-check'
import { expect, test } from 'vitest'
import { PONTOS_POR_LINK, rotaDoDia } from '../../src/dominio/rota'
import { lugar } from '../apoio/fabrica'

/** Paradas em linha, a `passo` graus uma da outra (0,001 grau é perto de 110 m). */
const paradas = (n: number, passo = 0.1) => Array.from({ length: n }, (_, i) => lugar(`Q${i}`, { lat: -20 - i * passo, lng: -43.5 }))
const pontos = (url: string) => {
  const p = new URL(url).searchParams
  return [p.get('origin')!, ...(p.get('waypoints')?.split('|') ?? []), p.get('destination')!]
}

test('FR-034: dia vazio não tem rota, e uma parada abre a busca do lugar', () => {
  expect(rotaDoDia([])).toEqual([])
  const [url, ...mais] = rotaDoDia(paradas(1))
  expect(mais).toEqual([])
  expect(new URL(url!).pathname).toBe('/maps/search/')
  expect(new URL(url!).searchParams.get('query')).toBe('-20,-43.5')
})

test.each([[2, [2]], [5, [5]], [6, [5, 2]], [8, [5, 4]], [9, [5, 5]], [10, [5, 5, 2]]])('FR-034: %i paradas viram partes com %j pontos, que se emendam', (n, tamanhos) => {
  const partes = rotaDoDia(paradas(n)).map(pontos)
  expect(partes.map((p) => p.length)).toEqual(tamanhos)
  partes.slice(1).forEach((p, i) => expect(p[0]).toBe(partes[i]!.at(-1)))
})

test('FR-034: nenhuma parada se perde nem muda de ordem, seja qual for o tamanho do dia', () => {
  fc.assert(fc.property(fc.integer({ min: 2, max: 40 }), (n) => {
    const ps = paradas(n)
    const partes = rotaDoDia(ps).map(pontos)
    expect(partes.every((p) => p.length >= 2 && p.length <= PONTOS_POR_LINK)).toBe(true)
    expect(partes.flatMap((p, i) => (i ? p.slice(1) : p))).toEqual(ps.map((l) => `${l.lat},${l.lng}`))
  }))
})

test('FR-034: a pé só quando o dia inteiro é a pé', () => {
  const modo = (url: string) => new URL(url).searchParams.get('travelmode')
  expect(rotaDoDia(paradas(3, 0.002)).map(modo)).toEqual(['walking'])
  expect(rotaDoDia([...paradas(5, 0.002), lugar('longe', { lat: -21, lng: -43.5 })]).map(modo)).toEqual(['driving', 'driving'])
})
