import * as fc from 'fast-check'
import { describe, expect, test } from 'vitest'
import { adicionar, diaCheio, moverParaDia, mudarPlano, otimizarDia, remover, reordenar } from '../../src/dominio/ajustes'
import { desfazerVoto } from '../../src/dominio/baralho'
import { deslocamento } from '../../src/dominio/distancia'
import { ficaramDeFora, gerarRoteiro } from '../../src/dominio/roteiro'
import type { Lugar, Roteiro, Viagem } from '../../src/dominio/tipos'
import { lugar, viagem } from '../apoio/fabrica'

/** Lugares em linha, a 1 km um do outro: a melhor ordem é a alfabética, ou o contrário dela. */
const LINHA = [...'abcdefghijkl'].map((id, i) => lugar(id, { lat: -20.4 + i * 0.009 }))
const quero = (ids: string) => [...ids].map((lugarId) => ({ lugarId, valor: 'quero' as const }))
const roteiro = (...dias: string[]): Roteiro => ({
  dias: dias.map((ids) => ({ paradas: [...ids].map((lugarId) => ({ lugarId, origem: 'match' as const })) })),
})
const ler = (v: Viagem) => v.roteiro!.dias.map((d) => d.paradas.map((p) => p.lugarId).join(''))
const com = (...dias: string[]) => viagem({ dias: dias.length, votos: quero(dias.join('')), roteiro: roteiro(...dias) })
const fora = (v: Viagem) => ficaramDeFora(v, LINHA).map((l) => l.id).join('')

describe('FR-021: mexer nas paradas', () => {
  test('reordenar troca a parada de posição no dia', () => {
    expect(ler(reordenar(com('abc', 'de'), 'c', -1))).toEqual(['acb', 'de'])
    expect(ler(reordenar(com('abc', 'de'), 'a', 1))).toEqual(['bac', 'de'])
  })
  test('a primeira não sobe e a última não desce', () => {
    expect(ler(reordenar(com('abc'), 'a', -1))).toEqual(['abc'])
    expect(ler(reordenar(com('abc'), 'c', 1))).toEqual(['abc'])
  })
  test('mover de dia encaixa no melhor lugar, sem mudar a ordem das outras', () => {
    expect(ler(moverParaDia(com('b', 'ca'), 'b', 1, LINHA))).toEqual(['', 'cba'])
  })
  test('remover não desfaz o match: ele vai para "Ficaram de fora"', () => {
    const v = remover(com('abc', 'de'), 'b')
    expect(ler(v)).toEqual(['ac', 'de'])
    expect(v.votos).toHaveLength(5)
    expect(fora(v)).toBe('b')
  })
  test('adicionar põe um lugar em um dia; quem não era match entra como sugestão', () => {
    const v = adicionar(com('ac', 'd'), 'b', 0, LINHA)
    expect(ler(v)).toEqual(['abc', 'd'])
    expect(v.roteiro!.dias[0]!.paradas[1]).toEqual({ lugarId: 'b', origem: 'sugestao' })
  })
  test('adicionar um lugar que já está em outro dia não o repete', () => {
    expect(ler(adicionar(com('ab', 'c'), 'c', 0, LINHA))).toEqual(['abc', ''])
  })
  test('FR-014: nos ajustes dá para passar do limite, e o dia fica marcado como cheio', () => {
    const v = adicionar(com('abcde'), 'f', 0, LINHA)
    expect(ler(v)).toEqual(['abcdef'])
    expect(diaCheio(v, 0)).toBe(true)
    expect(diaCheio(com('abcde'), 0)).toBe(false)
    expect(diaCheio({ ...com('abcde'), companhia: 'familia' }, 0)).toBe(true)
  })
  test('todo ajuste à mão fica anotado, para o app pedir confirmação antes de refazer', () => {
    const v = com('abc', 'de')
    expect(v.roteiro!.ajustado).toBeUndefined()
    for (const f of [reordenar(v, 'a', 1), moverParaDia(v, 'a', 1, LINHA), remover(v, 'a'), adicionar(v, 'f', 0, LINHA), otimizarDia(com('cab'), 0, LINHA)]) {
      expect(f.roteiro!.ajustado).toBe(true)
    }
    expect(desfazerVoto(remover(v, 'a'), 'b').roteiro!.ajustado).toBe(true)
    expect(reordenar(v, 'a', -1)).toBe(v)
  })
})

describe('FR-022: otimizar', () => {
  test('acha a ordem mais curta', () => {
    expect(['abcd', 'dcba']).toContain(ler(otimizarDia(com('cadb'), 0, LINHA))[0])
  })
  test('dia que já está na melhor ordem fica igual', () => {
    const v = com('abcd')
    expect(otimizarDia(v, 0, LINHA)).toBe(v)
  })
})

describe('FR-020 e FR-023: mudar a viagem', () => {
  test('reduzir os dias redistribui; o que não cabe vai para "Ficaram de fora"', () => {
    const v = mudarPlano(com('abcd', 'efgh', 'ijkl'), { dias: 2 }, LINHA, [])
    expect(v.dias).toBe(2)
    expect(ler(v).map((d) => d.length)).toEqual([5, 5])
    expect(fora(v)).toHaveLength(2)
    expect([...ler(v).join(''), ...fora(v)].sort().join('')).toBe('abcdefghijkl')
  })
  test('reduzir mantém a ordem que a pessoa deu aos dias que ficam', () => {
    const [primeiro] = ler(mudarPlano(com('dab', 'j'), { dias: 1 }, LINHA, []))
    expect(primeiro!.replace('j', '')).toBe('dab')
  })
  test('sugestão que não cabe também aparece em "Ficaram de fora"', () => {
    const v = com('abcde', 'f')
    v.votos = quero('abcde')
    v.roteiro!.dias[1]!.paradas[0]!.origem = 'sugestao'
    const menor = mudarPlano(v, { dias: 1 }, LINHA, [])
    expect(fora(menor)).toBe('f')
    expect(fora(adicionar(menor, 'f', 0, LINHA))).toBe('')
  })
  test('match tem prioridade sobre sugestão na vaga que sobra', () => {
    const v = com('abcd', 'ef')
    v.votos = quero('abcdf')
    v.roteiro!.dias[1]!.paradas[0]!.origem = 'sugestao'
    const menor = mudarPlano(v, { dias: 1 }, LINHA, [])
    expect(ler(menor)[0]).toContain('f')
    expect(fora(menor)).toBe('e')
  })
  test('aumentar preserva os dias prontos e preenche os novos, primeiro com quem ficou de fora', () => {
    const v = viagem({ dias: 1, votos: quero('abcdef'), roteiro: roteiro('dcba') })
    const maior = mudarPlano(v, { dias: 2 }, LINHA, LINHA.slice(6))
    expect(ler(maior)[0]).toBe('dcba')
    expect(ler(maior)[1]).toMatch(/e/)
    expect(ler(maior)[1]).toMatch(/f/)
    expect(fora(maior)).toBe('')
  })
  test('mudar data, companhia, interesses e orçamento não mexe no roteiro nem nos votos', () => {
    const v = com('abc', 'de')
    const nova = mudarPlano(v, { inicio: '2027-12-30', companhia: 'familia', interesses: ['comida'], orcamento: 'economico' }, LINHA, [])
    expect(nova).toMatchObject({ inicio: '2027-12-30', companhia: 'familia', interesses: ['comida'], orcamento: 'economico', dias: 2 })
    expect(nova.roteiro).toBe(v.roteiro)
    expect(nova.votos).toBe(v.votos)
  })
  test('sem roteiro, só muda os dados', () => {
    expect(mudarPlano(viagem(), { dias: 7 }, [], [])).toEqual(viagem({ dias: 7 }))
  })
})

/** Uma viagem e uma lista de ajustes ao acaso. */
const ajuste = fc.record({
  tipo: fc.constantFrom('subir', 'descer', 'mover', 'remover', 'adicionar', 'otimizar', 'dias'),
  l: fc.nat(59), dia: fc.nat(13), dias: fc.integer({ min: 1, max: 14 }),
})
const total = (ls: Lugar[], campo: 'km' | 'minutos') => ls.slice(1).reduce((s, l, i) => s + deslocamento(ls[i]!, l)[campo], 0)

test('SC-003: depois de qualquer sequência de ajustes, nenhum match some e ninguém se repete', () => {
  const cenario = fc.record({
    dias: fc.integer({ min: 1, max: 14 }),
    pontos: fc.array(fc.record({ lat: fc.nat(40), lng: fc.nat(40), voto: fc.constantFrom('quero', 'passo', null) }), { minLength: 1, maxLength: 60 }),
    ajustes: fc.array(ajuste, { maxLength: 15 }),
  })
  fc.assert(fc.property(cenario, ({ dias, pontos, ajustes }) => {
    const lugares = pontos.map((p, i) => lugar(`x${i}`, { lat: -20.5 + p.lat * 0.01, lng: -43.5 + p.lng * 0.01 }))
    const votos = pontos.flatMap((p, i) => (p.voto ? [{ lugarId: `x${i}`, valor: p.voto as 'quero' | 'passo' }] : []))
    let v = viagem({ dias, votos })
    v = { ...v, roteiro: gerarRoteiro(v, [], lugares) }
    for (const a of ajustes) {
      const id = lugares[a.l % lugares.length]!.id
      const dia = a.dia % v.dias
      const noDia = (x: Viagem) => x.roteiro!.dias[dia]!.paradas.map((p) => lugares.find((l) => l.id === p.lugarId)!)
      const antes = v
      const visiveis = (x: Viagem) => [...x.roteiro!.dias.flatMap((d) => d.paradas.map((p) => p.lugarId)), ...ficaramDeFora(x, lugares).map((l) => l.id)]
      if (a.tipo === 'subir') v = reordenar(v, id, -1)
      if (a.tipo === 'descer') v = reordenar(v, id, 1)
      if (a.tipo === 'mover') v = moverParaDia(v, id, dia, lugares)
      if (a.tipo === 'remover') v = remover(v, id)
      if (a.tipo === 'adicionar') v = adicionar(v, id, dia, lugares)
      if (a.tipo === 'otimizar') {
        v = otimizarDia(v, dia, lugares)
        expect(total(noDia(v), 'km')).toBeLessThanOrEqual(total(noDia(antes), 'km') + 1e-9) // FR-022
        expect(total(noDia(v), 'minutos')).toBeLessThanOrEqual(total(noDia(antes), 'minutos'))
        expect(noDia(v).map((l) => l.id).sort()).toEqual(noDia(antes).map((l) => l.id).sort())
      }
      if (a.tipo === 'dias') {
        v = mudarPlano(v, { dias: a.dias }, lugares, [])
        for (const x of visiveis(antes)) expect(visiveis(v)).toContain(x) // FR-023
      }
      expect(v.roteiro!.dias).toHaveLength(v.dias)
      const agora = visiveis(v)
      expect(new Set(agora).size).toBe(agora.length)
      for (const x of votos) if (x.valor === 'quero') expect(agora).toContain(x.lugarId)
    }
  }), { numRuns: 300 })
})
