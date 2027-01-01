import { describe, expect, test } from 'vitest'
import { lugaresDoCatalogo, CIDADES_DO_CATALOGO } from '../../src/dados/catalogo'
import { baralho, desfazerUltimo, desfazerVoto, matches, votar } from '../../src/dominio/baralho'
import { TIPOS_DE_LUGAR, type Lugar } from '../../src/dominio/tipos'
import { novaViagem } from '../../src/dominio/viagem'
import { lugar, OURO_PRETO, viagem } from '../apoio/fabrica'

const ids = (ls: Lugar[]) => ls.map((l) => l.id)
const abc = [lugar('a'), lugar('b', { tipo: 'parque' }), lugar('c', { tipo: 'praca' })]

test('FR-002: a viagem nova já vem com valores iniciais', () => {
  const v = novaViagem(OURO_PRETO, 'en', '2026-12-15', 'x')
  expect(v).toMatchObject({ inicio: '2027-01-14', dias: 3, companhia: 'amigos', orcamento: 'semLimite', votos: [], roteiro: null })
  expect(v.interesses).toHaveLength(6)
})

describe('FR-003: o que entra no baralho', () => {
  test('sai o que já tem voto, qualquer que seja', () => {
    const v = votar(votar(viagem(), 'a', 'quero'), 'b', 'passo')
    expect(ids(baralho(v, [], abc))).toEqual(['c'])
  })
  test('só fica o que combina com ao menos um interesse', () => {
    const ls = [lugar('a', { categorias: ['comida', 'cultura'] }), lugar('b', { categorias: ['natureza'] })]
    expect(ids(baralho(viagem({ interesses: ['cultura', 'compras'] }), [], ls))).toEqual(['a'])
  })
  test.each([['economico', ['0', '1', 'x']], ['padrao', ['0', '1', '2', 'x']], ['semLimite', ['0', '1', '2', '3', 'x']]] as const)(
    'FR-008: orçamento %s, com preço desconhecido sempre dentro', (orcamento, esperado) => {
      const ls = ([0, 1, 2, 3] as const).map((preco) => lugar(String(preco), { preco, tipo: TIPOS_DE_LUGAR[preco]! }))
      expect(ids(baralho(viagem({ orcamento }), [], [...ls, lugar('x', { tipo: 'loja' })]))).toEqual(esperado)
    })
  test('os lugares do catálogo vêm antes dos da fonte pública', () => {
    expect(ids(baralho(viagem(), [lugar('meu', { origem: 'catalogo' })], abc))).toEqual(['meu', 'b', 'c', 'a'])
  })
})

describe('FR-007: nenhum tipo passa de um quarto quando há outros', () => {
  const conferir = (deck: Lugar[]) => {
    for (let n = 1; n <= deck.length; n++) {
      const vistos = deck.slice(0, n)
      const conta = (ls: Lugar[], t: string) => ls.filter((l) => l.tipo === t).length
      const ultimo = deck[n - 1]!.tipo
      if (conta(vistos, ultimo) <= Math.ceil(n / 4)) continue
      // Passou do limite: só vale se todo outro tipo que ainda resta também já chegou a ele.
      const restantes = new Set(deck.slice(n - 1).map((l) => l.tipo))
      for (const t of restantes) expect(conta(deck.slice(0, n - 1), t), `${n}: ${ultimo} no lugar de ${t}`).toBeGreaterThanOrEqual(Math.ceil(n / 4))
    }
  }
  test('40 igrejas e 12 lugares de outros tipos se intercalam', () => {
    const igrejas = Array.from({ length: 40 }, (_, i) => lugar(`i${i}`, { tipo: 'templo' }))
    const outros = Array.from({ length: 12 }, (_, i) => lugar(`o${i}`, { tipo: (['museu', 'parque', 'praca'] as const)[i % 3]! }))
    const deck = baralho(viagem(), [], [...igrejas, ...outros])
    expect(deck).toHaveLength(52)
    expect(deck.slice(0, 16).filter((l) => l.tipo === 'templo')).toHaveLength(4)
    conferir(deck)
  })
  test('se só existe um tipo, todos aparecem', () => {
    expect(baralho(viagem(), [], [lugar('a'), lugar('b')])).toHaveLength(2)
  })
  test.each(CIDADES_DO_CATALOGO)('catálogo de $nome.pt', (c) => {
    conferir(baralho(viagem(), lugaresDoCatalogo(c.idGeonames, 'en'), []))
  })
})

test('a ordem não muda quando a pessoa vota', () => {
  const ls = Array.from({ length: 12 }, (_, i) => lugar(`l${i}`, { tipo: TIPOS_DE_LUGAR[i % 3]! }))
  const antes = ids(baralho(viagem(), [], ls))
  const v = votar(votar(viagem(), antes[0]!, 'quero'), antes[1]!, 'passo')
  expect(ids(baralho(v, [], ls))).toEqual(antes.slice(2))
})

describe('FR-005: desfazer', () => {
  test('restaura exatamente a situação anterior', () => {
    const antes = votar(viagem(), 'a', 'quero')
    const depois = votar(antes, 'b', 'passo')
    expect(desfazerUltimo(depois)).toEqual(antes)
    expect(ids(baralho(desfazerUltimo(depois), [], abc))[0]).toBe(ids(baralho(antes, [], abc))[0])
  })
  test('sem voto, não faz nada', () => {
    expect(desfazerUltimo(viagem())).toEqual(viagem())
  })
})

test('votar não muda a viagem original nem aceita dois votos no mesmo lugar', () => {
  const v = viagem()
  const um = votar(v, 'a', 'quero')
  expect(v.votos).toEqual([])
  expect(votar(um, 'a', 'passo').votos).toEqual([{ lugarId: 'a', valor: 'passo' }])
})

test('FR-010: matches são os "quero", na ordem dos votos, e qualquer um pode ser desfeito', () => {
  const v = votar(votar(votar(viagem(), 'c', 'quero'), 'a', 'passo'), 'b', 'quero')
  expect(ids(matches(v, abc))).toEqual(['c', 'b'])
  const sem = desfazerVoto(v, 'c')
  expect(ids(matches(sem, abc))).toEqual(['b'])
  expect(ids(baralho(sem, [], abc))).toContain('c')
})

test('caso de borda: mudar interesses ou orçamento não tira matches já dados', () => {
  const caro = lugar('caro', { preco: 3, categorias: ['comida'] })
  const v = { ...votar(viagem(), 'caro', 'quero'), interesses: ['natureza' as const], orcamento: 'economico' as const }
  expect(ids(matches(v, [caro]))).toEqual(['caro'])
})
