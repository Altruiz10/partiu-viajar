import { readFileSync } from 'node:fs'
import { describe, expect, test, vi } from 'vitest'
import type { Viagem } from '../../src/dominio/tipos'
import { guardarIdioma, lerIdioma } from '../../src/servicos/idioma'
import { buscarLugares, ErroDaFonte } from '../../src/servicos/lugares'
import { buscarTraducao } from '../../src/servicos/traducao'
import { lugar, OURO_PRETO, viagem } from '../apoio/fabrica'

const gravada = (nome: string) => readFileSync(`tests/apoio/respostas/${nome}.json`, 'utf8')
const json = (corpo: string) => new Response(corpo)
function fontes(semRede = false) {
  const pedidos: string[] = []
  const buscar = vi.fn(async (e: RequestInfo | URL) => {
    const url = String(e)
    pedidos.push(url)
    if (semRede) throw new TypeError('Failed to fetch')
    if (url.startsWith('/destinos/pt/paises')) return json('[["BR","Brasil"]]')
    if (url.startsWith('/destinos/pt/BR')) return json(JSON.stringify({ estados: ['Minas Gerais'], cidades: [[3455671, 'Ouro Preto', 0, -20.38, -43.5]] }))
    if (/^https:..[a-z]+\.wikipedia/.test(url)) return json('{"query":{"pages":[]}}')
    return json(gravada(decodeURIComponent(url).includes('wikibase:around') ? 'lugares' : 'textos'))
  })
  return { pedidos, deps: { buscar: buscar as unknown as typeof fetch, esperar: async () => {} } }
}
async function emIngles(): Promise<Viagem> {
  const lugares = await buscarLugares(OURO_PRETO, 'en', fontes().deps)
  const [a, b, c] = lugares.map((l) => l.id) as [string, string, string]
  return viagem({
    destino: { ...OURO_PRETO, pais: 'Brazil' }, lugares,
    votos: [{ lugarId: b, valor: 'quero' }, { lugarId: a, valor: 'passo' }, { lugarId: c, valor: 'quero' }],
    roteiro: { dias: [{ paradas: [{ lugarId: c, origem: 'match' }, { lugarId: b, origem: 'match' }] }], ajustado: true },
    nota: 'Hotel at 2 PM', tarefas: [{ texto: 'Passport', feita: true }],
  })
}

describe('FR-030: trocar o idioma só troca os textos dos lugares', () => {
  test('votos, roteiro, ordem, nota e tarefas ficam iguais', async () => {
    const v = await emIngles()
    const pt = (await buscarTraducao(v, 'pt', fontes().deps))(v)
    for (const campo of ['votos', 'roteiro', 'nota', 'tarefas', 'inicio', 'dias', 'interesses'] as const) expect(pt[campo]).toEqual(v[campo])
    expect(pt.lugares.map((l) => l.id)).toEqual(v.lugares.map((l) => l.id))
    expect(pt.idiomaLugares).toBe('pt')
    expect(v.lugares.find((l) => l.id === 'Q2337984')!.nome).toBe('Church of Saint Francis of Assisi (Ouro Preto)')
    expect(pt.lugares.find((l) => l.id === 'Q2337984')!.nome).toBe('Igreja São Francisco de Assis')
    expect(pt.destino).toMatchObject({ idGeonames: 3455671, nome: 'Ouro Preto', pais: 'Brasil' })
  })
  test('fotos, créditos, tipo e localização não mudam', async () => {
    const v = await emIngles()
    const pt = (await buscarTraducao(v, 'pt', fontes().deps))(v)
    pt.lugares.forEach((l, i) => {
      const { fotos, tipo, lat, lng, nomePt } = v.lugares[i]!
      expect(l).toMatchObject({ fotos, tipo, lat, lng, ...(nomePt && { nomePt }) })
    })
  })
  test('um voto dado enquanto a tradução carrega não se perde', async () => {
    const v = await emIngles()
    const traduzir = await buscarTraducao(v, 'pt', fontes().deps)
    const depois = { ...v, nota: 'mudou', votos: [] }
    expect(traduzir(depois)).toMatchObject({ nota: 'mudou', votos: [], idiomaLugares: 'pt' })
  })
  test('caso de borda: lugar sem texto no idioma fica com o nome que tinha e sem descrição em outra língua', async () => {
    const v = viagem({ lugares: [lugar('Q999', { nome: 'Somewhere', descricao: 'In English', paginaTexto: 'https://en.wikipedia.org/wiki/Somewhere' })] })
    const [l] = (await buscarTraducao(v, 'es', fontes().deps))(v).lugares
    expect(l).toMatchObject({ nome: 'Somewhere' })
    expect(l!.descricao).toBeUndefined()
    expect(l!.paginaTexto).toBeUndefined()
  })
  test('caso de borda: sem internet, avisa com erro e não muda nada', async () => {
    await expect(buscarTraducao(await emIngles(), 'pt', fontes(true).deps)).rejects.toThrow(ErroDaFonte)
  })
  test('viagem só com lugares do catálogo não chama a Wikidata', async () => {
    const f = fontes()
    const v = viagem()
    expect((await buscarTraducao(v, 'pt', f.deps))(v).idiomaLugares).toBe('pt')
    expect(f.pedidos.filter((p) => p.includes('wiki'))).toEqual([])
  })
})

describe('FR-028: memória do idioma', () => {
  const fundo = (inicial?: string) => {
    let valor = inicial ?? null
    return { getItem: () => valor, setItem: (_: string, v: string) => { valor = v } }
  }
  test('na primeira vez é inglês, e depois a escolha da pessoa', () => {
    const f = fundo()
    expect(lerIdioma(() => f)).toBe('en')
    guardarIdioma('pt', () => f)
    expect(lerIdioma(() => f)).toBe('pt')
  })
  test('valor estranho ou armazenamento bloqueado: inglês, sem erro', () => {
    expect(lerIdioma(() => fundo('fr'))).toBe('en')
    const bloqueado = () => { throw new Error('bloqueado') }
    expect(lerIdioma(bloqueado)).toBe('en')
    expect(() => guardarIdioma('es', bloqueado)).not.toThrow()
  })
})
