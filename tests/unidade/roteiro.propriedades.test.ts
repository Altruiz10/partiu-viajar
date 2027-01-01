import * as fc from 'fast-check'
import { expect, test } from 'vitest'
import { ficaramDeFora, gerarRoteiro } from '../../src/dominio/roteiro'
import { CATEGORIAS, COMPANHIAS, ORCAMENTOS, TIPOS_DE_LUGAR, type Preco, type Viagem } from '../../src/dominio/tipos'
import { lugar, viagem } from '../apoio/fabrica'

/** Viagens sorteadas: até 90 lugares, qualquer voto, duração, filtro e posição, inclusive lugares no mesmo ponto. */
const sorteio = fc
  .record({
    dias: fc.integer({ min: 1, max: 14 }),
    companhia: fc.constantFrom(...COMPANHIAS),
    orcamento: fc.constantFrom(...ORCAMENTOS),
    interesses: fc.uniqueArray(fc.constantFrom(...CATEGORIAS), { minLength: 1 }),
    lugares: fc.array(
      fc.record({
        tipo: fc.constantFrom(...TIPOS_DE_LUGAR),
        categorias: fc.uniqueArray(fc.constantFrom(...CATEGORIAS), { minLength: 1, maxLength: 3 }),
        preco: fc.constantFrom<Preco | undefined>(undefined, 0, 1, 2, 3),
        duracaoMin: fc.integer({ min: 1, max: 300 }),
        lat: fc.integer({ min: 0, max: 40 }).map((n) => -20.5 + n * 0.01),
        lng: fc.integer({ min: 0, max: 40 }).map((n) => -43.5 + n * 0.01),
        voto: fc.constantFrom('quero', 'passo', null),
        doCatalogo: fc.boolean(),
      }),
      { maxLength: 90 },
    ),
  })
  .map(({ lugares, ...resto }) => {
    const todos = lugares.map(({ voto, doCatalogo, ...l }, i) => ({ voto, l: lugar(`x${i}`, { ...l, origem: doCatalogo ? 'catalogo' : 'wikidata' }) }))
    const v: Viagem = viagem({ ...resto, votos: todos.flatMap(({ voto, l }) => (voto ? [{ lugarId: l.id, valor: voto }] : [])) })
    const catalogo = todos.map((t) => t.l).filter((l) => l.origem === 'catalogo')
    const achados = todos.map((t) => t.l).filter((l) => l.origem === 'wikidata')
    return { v, catalogo, achados }
  })

test('SC-003: em viagens sorteadas, nada some, nada se repete e os limites valem', () => {
  fc.assert(
    fc.property(sorteio, ({ v, catalogo, achados }) => {
      const r = gerarRoteiro(v, catalogo, achados)
      const paradas = r.dias.flatMap((d) => d.paradas)
      const ids = paradas.map((p) => p.lugarId)
      const quero = v.votos.filter((x) => x.valor === 'quero').map((x) => x.lugarId)
      const fora = ficaramDeFora({ ...v, roteiro: r }, [...catalogo, ...achados]).map((l) => l.id)

      expect(r.dias).toHaveLength(v.dias)
      expect(new Set(ids).size).toBe(ids.length) // FR-011: ninguém duas vezes
      expect([...ids.filter((id) => quero.includes(id)), ...fora].sort()).toEqual([...quero].sort()) // FR-011: todo match em um lugar só
      for (const x of v.votos) if (x.valor === 'passo') expect(ids).not.toContain(x.lugarId) // FR-012
      for (const p of paradas) expect(p.origem).toBe(quero.includes(p.lugarId) ? 'match' : 'sugestao') // FR-013
      if (fora.length > 0) expect(paradas.every((p) => p.origem === 'match')).toBe(true) // FR-013: sugestão nunca toma a vaga de match
      const tamanhos = r.dias.map((d) => d.paradas.length)
      expect(Math.max(...tamanhos)).toBeLessThanOrEqual(v.companhia === 'familia' ? 4 : 5) // FR-014
      expect(tamanhos.includes(1) && Math.max(...tamanhos) >= 3).toBe(false) // FR-015
      expect(gerarRoteiro(v, catalogo, achados)).toEqual(r) // FR-017
    }),
    { numRuns: 400 },
  )
})
