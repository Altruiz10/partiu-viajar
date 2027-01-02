import { describe, expect, test } from 'vitest'
import { deslocamento, distanciaKm } from '../../src/dominio/distancia'
import { agendaDoDia, type Item } from '../../src/dominio/horarios'
import { lugar } from '../apoio/fabrica'

const h = (horas: number, min = 0) => horas * 60 + min
const so = <T extends Item['tipo']>(itens: Item[], tipo: T) => itens.filter((i): i is Extract<Item, { tipo: T }> => i.tipo === tipo)

describe('FR-018: deslocamento estimado', () => {
  test('distância em linha reta confere com uma conhecida', () => {
    // Cristo Redentor ao Pão de Açúcar: cerca de 5,7 km.
    expect(distanciaKm({ lat: -22.9519, lng: -43.2105 }, { lat: -22.9493, lng: -43.1546 })).toBeCloseTo(5.73, 1)
  })
  test('perto vai a pé; longe, de carro; sempre de 5 em 5 minutos', () => {
    const aqui = { lat: 0, lng: 0 }
    const perto = deslocamento(aqui, { lat: 0.005, lng: 0 })
    const longe = deslocamento(aqui, { lat: 0.05, lng: 0 })
    expect(perto.modo).toBe('aPe')
    expect(longe.modo).toBe('carro')
    for (const d of [perto, longe]) expect(d.minutos % 5).toBe(0)
    expect(perto.minutos).toBeGreaterThan(0)
    // O caminho real é mais longo que a linha reta.
    expect(longe.km).toBeGreaterThan(distanciaKm(aqui, { lat: 0.05, lng: 0 }))
  })
  test('dois lugares no mesmo ponto não têm deslocamento', () => {
    expect(deslocamento({ lat: 1, lng: 1 }, { lat: 1, lng: 1 }).minutos).toBe(0)
  })
})

describe('FR-016: horários e almoço', () => {
  const dia = [60, 90, 60, 45].map((duracaoMin, i) => lugar(`l${i}`, { duracaoMin, lat: -20.38 + i * 0.01 }))
  test('o dia começa às 9h, tudo anda de 5 em 5 minutos e nada se sobrepõe', () => {
    const itens = agendaDoDia([...dia, lugar('quebrado', { duracaoMin: 37 })])
    expect(so(itens, 'parada')[0]!.inicio).toBe(h(9))
    let fim = h(9)
    for (const i of itens) {
      expect(i.inicio % 5).toBe(0)
      expect(i.fim % 5).toBe(0)
      expect(i.inicio).toBeGreaterThanOrEqual(fim)
      fim = i.fim
    }
    expect(so(itens, 'parada').map((p) => p.lugar.id)).toEqual(['l0', 'l1', 'l2', 'l3', 'quebrado'])
  })
  test('sem parada de comida há um almoço, perto do meio-dia', () => {
    const [almoco, ...outros] = so(agendaDoDia(dia), 'almoco')
    expect(outros).toEqual([])
    expect(almoco!.inicio).toBeGreaterThanOrEqual(h(11, 30))
    expect(almoco!.inicio).toBeLessThanOrEqual(h(14))
    expect(almoco!.fim - almoco!.inicio).toBe(60)
  })
  test('com parada de comida, não há pausa extra', () => {
    expect(so(agendaDoDia([...dia, lugar('r', { categorias: ['comida'] })]), 'almoco')).toEqual([])
  })
  test('dia curto também tem almoço, e não antes das 11h30', () => {
    const [almoco] = so(agendaDoDia([lugar('a', { duracaoMin: 30 })]), 'almoco')
    expect(almoco!.inicio).toBeGreaterThanOrEqual(h(11, 30))
  })
  test('dia vazio não tem nada', () => {
    expect(agendaDoDia([])).toEqual([])
  })
})
