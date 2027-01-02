import { readFileSync } from 'node:fs'
import { describe, expect, test, vi } from 'vitest'
import { buscarLugares, completarLugares, ErroDaFonte } from '../../src/servicos/lugares'
import { CATEGORIAS } from '../../src/dominio/tipos'
import { lugar, OURO_PRETO } from '../apoio/fabrica'

const gravada = (nome: string) => JSON.parse(readFileSync(`tests/apoio/respostas/${nome}.json`, 'utf8'))
const json = (corpo: unknown, status = 200, headers = {}) => new Response(typeof corpo === 'string' ? corpo : JSON.stringify(corpo), { status, headers })

/** Responde com as gravações; `troca` muda a resposta de um pedido. */
function fonte(troca: Partial<Record<'lugares' | 'textos' | 'creditos' | 'resumos', (vez: number) => Response | Promise<Response>>> = {}) {
  const pedidos: URL[] = []
  const vezes: Record<string, number> = {}
  const buscar = vi.fn(async (endereco: RequestInfo | URL) => {
    const url = new URL(String(endereco))
    pedidos.push(url)
    const qual =
      url.hostname === 'query.wikidata.org' ? (url.searchParams.get('query')!.includes('wikibase:around') ? 'lugares' : 'textos')
      : url.hostname === 'commons.wikimedia.org' ? 'creditos' : 'resumos'
    vezes[qual] = (vezes[qual] ?? 0) + 1
    return troca[qual]?.(vezes[qual]) ?? json(gravada(qual))
  })
  const esperar = vi.fn(async () => {})
  return { pedidos, esperar, deps: { buscar: buscar as unknown as typeof fetch, esperar } }
}

describe('FR-006: só lugar turístico, com nome, foto e localização', () => {
  test('cidade, município e movimento histórico ficam de fora', async () => {
    const ls = await buscarLugares(OURO_PRETO, 'en', fonte().deps)
    const ids = ls.map((l) => l.id)
    expect(ids).toContain('Q2337984') // Igreja de São Francisco de Assis
    for (const fora of ['Q188905', 'Q984567', 'Q2558843']) expect(ids).not.toContain(fora)
    for (const l of ls) {
      expect(l.nome).not.toBe('')
      expect(l.fotos.length).toBeGreaterThan(0)
      expect(Math.hypot(l.lat - OURO_PRETO.lat, l.lng - OURO_PRETO.lng)).toBeLessThan(0.6)
      expect(l.categorias.every((c) => CATEGORIAS.includes(c)) && l.categorias.length > 0).toBe(true)
      expect(l.duracaoMin).toBeGreaterThan(0)
      expect(l.preco).toBeUndefined()
    }
  })
  test('FR-035: guarda o nome em português ao lado do nome no idioma', async () => {
    const igreja = (await buscarLugares(OURO_PRETO, 'en', fonte().deps)).find((l) => l.id === 'Q2337984')!
    expect(igreja).toMatchObject({ tipo: 'templo', nome: 'Church of Saint Francis of Assisi (Ouro Preto)', nomePt: 'Igreja São Francisco de Assis' })
  })
  test('FR-035: sem nome do Brasil, vale o de Portugal', async () => {
    const textos = gravada('textos')
    textos.results.bindings = textos.results.bindings.filter((b: { lingua?: { value: string } }) => b.lingua?.value !== 'pt-br')
    const ls = await buscarLugares(OURO_PRETO, 'en', fonte({ textos: () => json(textos) }).deps)
    expect(ls.find((l) => l.id === 'Q2337984')!.nomePt).toBe('Igreja de São Francisco de Assis (Ouro Preto)')
  })
  test('FR-009: lugar que já está no catálogo não se repete', async () => {
    const ls = await buscarLugares(OURO_PRETO, 'en', fonte().deps, new Set(['Q2337984']))
    expect(ls.map((l) => l.id)).not.toContain('Q2337984')
  })
  test('caso de borda: lugar sem texto no idioma aparece com o nome que tiver', async () => {
    const textos = gravada('textos')
    textos.results.bindings = textos.results.bindings.filter((b: { lugar: { value: string }; lingua?: { value: string } }) => !b.lugar.value.endsWith('Q2337984') || b.lingua?.value === 'pt')
    const ls = await buscarLugares(OURO_PRETO, 'en', fonte({ textos: () => json(textos) }).deps)
    expect(ls.find((l) => l.id === 'Q2337984')).toMatchObject({ nome: 'Igreja de São Francisco de Assis (Ouro Preto)' })
  })
  test('com poucos lugares em 15 km, procura em até 50 km', async () => {
    const poucos = gravada('lugares')
    poucos.results.bindings = poucos.results.bindings.slice(0, 8)
    const f = fonte({ lugares: (vez) => json(vez === 1 ? poucos : gravada('lugares')) })
    const ls = await buscarLugares(OURO_PRETO, 'en', f.deps)
    expect(ls.length).toBeGreaterThan(8)
    expect(f.pedidos.map((u) => /wikibase:radius "(\d+)"/.exec(u.searchParams.get('query')!)?.[1]).filter(Boolean)).toEqual(['15', '50'])
  })
  test('caso de borda: cidade sem nenhum lugar devolve lista vazia, sem erro', async () => {
    const vazio = { results: { bindings: [] } }
    expect(await buscarLugares(OURO_PRETO, 'en', fonte({ lugares: () => json(vazio) }).deps)).toEqual([])
  })
})

test('FR-039: a busca só envia a localização da cidade, para os endereços do contrato', async () => {
  const f = fonte()
  await completarLugares(await buscarLugares(OURO_PRETO, 'en', f.deps), 'en', f.deps)
  const permitidos = ['query.wikidata.org', 'en.wikipedia.org', 'commons.wikimedia.org']
  for (const u of f.pedidos) expect(permitidos).toContain(u.hostname)
  expect(f.pedidos.length).toBeLessThanOrEqual(6)
})

describe('FR-042: falhas da fonte', () => {
  test('429 com prazo: espera o tempo pedido e tenta de novo', async () => {
    const f = fonte({ lugares: (vez) => (vez === 1 ? json('calma', 429, { 'retry-after': '7' }) : json(gravada('lugares'))) })
    expect((await buscarLugares(OURO_PRETO, 'en', f.deps)).length).toBeGreaterThan(0)
    expect(f.esperar).toHaveBeenCalledWith(7000)
  })
  test('recusa que o navegador não deixa ler: espera um pouco e tenta uma vez', async () => {
    const f = fonte({ lugares: (vez) => (vez === 1 ? Promise.reject(new TypeError('Failed to fetch')) : json(gravada('lugares'))) })
    expect((await buscarLugares(OURO_PRETO, 'en', f.deps)).length).toBeGreaterThan(0)
    expect(f.esperar).toHaveBeenCalledTimes(1)
  })
  test.each([
    ['recusa repetida', () => json('calma', 429, { 'retry-after': '1' })],
    ['prazo longo demais', () => json('calma', 429, { 'retry-after': '3600' })],
    ['erro do servidor', () => json('ops', 500)],
    ['página no lugar dos dados', () => json('<!doctype html>')],
    ['dados em outro formato', () => json({ results: 3 })],
    ['sem rede', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('%s vira erro tratado', async (_, responder) => {
    const f = fonte({ lugares: responder })
    await expect(buscarLugares(OURO_PRETO, 'en', f.deps)).rejects.toBeInstanceOf(ErroDaFonte)
    for (const [ms] of f.esperar.mock.calls as unknown as [number][]) expect(ms).toBeLessThanOrEqual(20_000)
  })
  test('linha quebrada é pulada, e as outras continuam', async () => {
    const r = gravada('lugares')
    const total = (await buscarLugares(OURO_PRETO, 'en', fonte().deps)).length
    const bom = r.results.bindings.findIndex((b: { lugar: { value: string } }) => b.lugar.value.endsWith('Q2337984'))
    r.results.bindings[bom].local.value = 'Point(x y)'
    r.results.bindings.push(null, {}, { lugar: { value: 'javascript:alert(1)' } })
    expect(await buscarLugares(OURO_PRETO, 'en', fonte({ lugares: () => json(r) }).deps)).toHaveLength(total - 1)
  })
  test('foto de fora da Wikimedia não entra; sem outra foto, o lugar sai', async () => {
    const r = gravada('lugares')
    const igreja = r.results.bindings.find((b: { lugar: { value: string } }) => b.lugar.value.endsWith('Q2337984'))
    igreja.fotos.value = 'http://exemplo.com/wiki/Special:FilePath/a.jpg'
    const ls = await buscarLugares(OURO_PRETO, 'en', fonte({ lugares: () => json(r) }).deps)
    expect(ls.map((l) => l.id)).not.toContain('Q2337984')
  })
})

describe('FR-040: textos e créditos', () => {
  const completos = async (troca = {}) => {
    const f = fonte(troca)
    return completarLugares(await buscarLugares(OURO_PRETO, 'en', f.deps), 'en', f.deps)
  }
  test('toda foto tem a página da fonte, e quase todas têm autor e licença em texto puro', async () => {
    const fotos = (await completos()).flatMap((l) => l.fotos)
    for (const f of fotos) {
      expect(f.pagina).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(f.autor ?? '').not.toMatch(/[<>]|&\w+;/)
    }
    expect(fotos.filter((f) => f.autor && f.licenca).length).toBeGreaterThan(fotos.length / 2)
  })
  test('foto sem autor fica sem autor, com a página da fonte', async () => {
    const r = gravada('creditos')
    for (const p of r.query.pages) delete p.imageinfo?.[0].extmetadata.Artist
    const fotos = (await completos({ creditos: () => json(r) })).flatMap((l) => l.fotos)
    expect(fotos.every((f) => f.autor === undefined && f.pagina)).toBe(true)
  })
  test('o resumo da Wikipédia entra com o link do artigo', async () => {
    const igreja = (await completos()).find((l) => l.id === 'Q2337984')!
    expect(igreja.descricao!.length).toBeGreaterThan(60)
    expect(igreja.paginaTexto).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//)
  })
  test('falha de textos ou créditos não derruba os lugares', async () => {
    const fora = () => Promise.reject(new TypeError('Failed to fetch'))
    const ls = await completos({ creditos: fora, resumos: fora })
    expect(ls.length).toBeGreaterThan(0)
    expect(ls[0]!.fotos[0]!.pagina).toBeTruthy()
  })
  test('lugar já completo não é pedido de novo', async () => {
    const f = fonte()
    const pronto = lugar('Q1', { fotos: [{ url: 'https://commons.wikimedia.org/wiki/Special:FilePath/A.jpg', pagina: 'https://commons.wikimedia.org/wiki/File:A.jpg', licenca: 'CC0' }] })
    expect(await completarLugares([pronto], 'en', f.deps)).toEqual([pronto])
    expect(f.pedidos).toHaveLength(0)
  })
})

test('revisão: endereço de foto com código de letra inválido não derruba o complemento', async () => {
  const ruim = lugar('Q1', { fotos: [{ url: 'https://commons.wikimedia.org/wiki/Special:FilePath/100%.jpg?width=960', pagina: 'https://commons.wikimedia.org/wiki/File:100%.jpg' }] })
  await expect(completarLugares([ruim], 'en', fonte().deps)).resolves.toHaveLength(1)
})

test('revisão: a própria cidade não vira cartão', async () => {
  const f = fonte()
  await buscarLugares({ ...OURO_PRETO, idGeonames: 3941584 }, 'en', f.deps)
  expect(f.pedidos[0]!.searchParams.get('query')).toContain('MINUS { ?lugar wdt:P1566 "3941584" }')
})
