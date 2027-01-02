import { describe, expect, test } from 'vitest'
import { CIDADES_DO_CATALOGO, lugaresDoCatalogo } from '../../src/dados/catalogo'
import { desfazerUltimo, desfazerVoto, votar } from '../../src/dominio/baralho'
import { distanciaKm } from '../../src/dominio/distancia'
import { ficaramDeFora, gerarRoteiro, melhorOrdem } from '../../src/dominio/roteiro'
import type { Lugar, Roteiro, Viagem } from '../../src/dominio/tipos'
import { lugar, viagem } from '../apoio/fabrica'

const querer = (v: Viagem, ls: Lugar[]) => ls.reduce((x, l) => votar(x, l.id, 'quero'), v)
const ids = (r: Roteiro) => r.dias.flatMap((d) => d.paradas.map((p) => p.lugarId))
/** `n` lugares em volta de um ponto, a poucos metros um do outro. */
const bairro = (nome: string, n: number, lat: number) => Array.from({ length: n }, (_, i) => lugar(`${nome}${i}`, { lat: lat + i * 0.0005, lng: -43.5 + (i % 2) * 0.0005 }))
const caminho = (ls: Lugar[]) => ls.slice(1).reduce((s, l, i) => s + distanciaKm(ls[i]!, l), 0)

test('FR-011: 9 matches em 3 dias aparecem uma vez cada', () => {
  const ls = bairro('l', 9, -20.4)
  const v = querer(viagem(), ls)
  const r = gerarRoteiro(v, [], ls)
  expect(ids(r).sort()).toEqual(ls.map((l) => l.id).sort())
  expect(ficaramDeFora({ ...v, roteiro: r }, ls)).toEqual([])
})

test('FR-011: o que não coube fica em "Ficaram de fora", na ordem dos votos', () => {
  const ls = bairro('l', 13, -20.4)
  const v = querer(viagem({ dias: 2 }), ls)
  const pronta = { ...v, roteiro: gerarRoteiro(v, [], ls) }
  expect(ids(pronta.roteiro)).toHaveLength(10)
  expect(ficaramDeFora(pronta, ls).map((l) => l.id)).toEqual(['l10', 'l11', 'l12'])
})

test('FR-011: match dado depois do roteiro aparece em "Ficaram de fora"', () => {
  const ls = bairro('l', 4, -20.4)
  const v = querer(viagem(), ls.slice(0, 3))
  const pronta = votar({ ...v, roteiro: gerarRoteiro(v, [], ls.slice(0, 3)) }, 'l3', 'quero')
  expect(ficaramDeFora(pronta, ls).map((l) => l.id)).toEqual(['l3'])
})

describe('FR-012 e FR-013: sugestões', () => {
  const ls = bairro('l', 20, -20.4)
  const v = votar(querer(viagem(), ls.slice(0, 4)), 'l5', 'passo')
  const r = gerarRoteiro(v, [], ls)
  test('completam os dias e são marcadas', () => {
    const origem = (id: string) => r.dias.flatMap((d) => d.paradas).find((p) => p.lugarId === id)?.origem
    for (const id of ['l0', 'l1', 'l2', 'l3']) expect(origem(id)).toBe('match')
    expect(r.dias.flatMap((d) => d.paradas).filter((p) => p.origem === 'sugestao').length).toBeGreaterThan(3)
  })
  test('lugar recusado não entra', () => {
    expect(ids(r)).not.toContain('l5')
  })
  test('caso de borda: sem nenhum match, o roteiro é só de sugestões', () => {
    const so = gerarRoteiro(viagem(), [], ls)
    expect(so.dias.every((d) => d.paradas.length > 0 && d.paradas.every((p) => p.origem === 'sugestao'))).toBe(true)
  })
  test('sugestão respeita interesse e orçamento', () => {
    const caros = ls.map((l) => ({ ...l, preco: 3 as const }))
    expect(ids(gerarRoteiro({ ...viagem(), orcamento: 'economico' }, [], caros))).toEqual([])
  })
  test('sugestões não enchem o dia de visitas longas', () => {
    const longos = ls.map((l) => ({ ...l, duracaoMin: 180 }))
    for (const d of gerarRoteiro(viagem(), [], longos).dias) expect(d.paradas.length).toBeLessThanOrEqual(3)
  })
})

describe('FR-014: limite por dia e proximidade', () => {
  test.each([['amigos', 5], ['familia', 4]] as const)('com %s, até %i paradas', (companhia, limite) => {
    const ls = bairro('l', 30, -20.4)
    const r = gerarRoteiro(querer(viagem({ companhia }), ls), [], ls)
    expect(r.dias.map((d) => d.paradas.length)).toEqual([limite, limite, limite])
  })
  test('três bairros distantes viram três dias, mesmo com votos misturados', () => {
    const [a, b, c] = [bairro('a', 3, -20.3), bairro('b', 3, -20.45), bairro('c', 3, -20.6)]
    const misturados = [0, 1, 2].flatMap((i) => [a[i]!, b[i]!, c[i]!])
    const r = gerarRoteiro(querer(viagem(), misturados), [], misturados)
    for (const d of r.dias) expect(new Set(d.paradas.map((p) => p.lugarId[0])).size).toBe(1)
  })
  test('a ordem do dia é a mais curta possível', () => {
    const ls = [0, 3, 1, 4, 2].map((i) => lugar(`p${i}`, { lat: -20.4 + i * 0.01 }))
    expect(caminho(melhorOrdem(ls))).toBeCloseTo(caminho([...ls].sort((x, y) => x.lat - y.lat)), 6)
  })
})

test('FR-015: nenhum dia fica com uma parada se outro tem três ou mais', () => {
  for (let n = 1; n <= 16; n++) {
    const ls = bairro('l', n, -20.4)
    const r = gerarRoteiro(querer(viagem({ dias: 4 }), ls), [], ls)
    const tamanhos = r.dias.map((d) => d.paradas.length)
    expect(tamanhos.includes(1) && Math.max(...tamanhos) >= 3, `${n}: ${tamanhos}`).toBe(false)
  }
})

test.each(CIDADES_DO_CATALOGO)('FR-017: $nome.pt gera sempre o mesmo roteiro', (c) => {
  const ls = lugaresDoCatalogo(c.idGeonames, 'en')
  const v = querer(viagem({ dias: 4 }), ls.slice(0, 11))
  expect(gerarRoteiro(v, ls, [])).toEqual(gerarRoteiro(structuredClone(v), structuredClone(ls), []))
})

describe('data-model.md: desfazer um match também o tira do roteiro', () => {
  const ls = bairro('l', 6, -20.4)
  const v = querer(viagem(), ls.slice(0, 3))
  const pronta = { ...v, roteiro: gerarRoteiro(v, [], ls) }
  test('pela grade e pelo botão de desfazer', () => {
    expect(ids(desfazerVoto(pronta, 'l1').roteiro!)).not.toContain('l1')
    expect(ids(desfazerUltimo(pronta).roteiro!)).not.toContain('l2')
  })
  test('FR-005: votar em uma sugestão e desfazer deixa o roteiro como estava', () => {
    expect(desfazerUltimo(votar(pronta, 'l4', 'quero'))).toEqual(pronta)
  })
})
