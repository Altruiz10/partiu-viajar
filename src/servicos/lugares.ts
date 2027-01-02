import { PERFIL } from '../dados/tiposDeLugar'
import { fotoSegura } from '../dominio/fotos'
import type { Destino, Foto, Idioma, Lugar, TipoDeLugar } from '../dominio/tipos'

// Contrato: specs/001-planejar-viagem/contracts/fontes-externas.md

export class ErroDaFonte extends Error {}

interface Dependencias {
  buscar: typeof fetch
  esperar: (ms: number) => Promise<void>
}
export const DO_NAVEGADOR: Dependencias = {
  buscar: (...a) => fetch(...a),
  esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
}

const LIMITE_MS = 20_000
/** Os bloqueios da Wikimedia chegam sem permissão de leitura: o navegador só diz "falhou", sem o prazo. */
const ESPERA_PADRAO_MS = 3_000
const POUCOS = 12
const MAXIMO = 80
const FOTOS_POR_LUGAR = 3

async function pedir(url: string, { buscar, esperar }: Dependencias, ultima = false): Promise<unknown> {
  const denovo = (ms: number) => esperar(ms).then(() => pedir(url, { buscar, esperar }, true))
  let r: Response
  try {
    r = await buscar(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(LIMITE_MS) })
  } catch (e) {
    if (ultima || (e as Error).name === 'TimeoutError') throw new ErroDaFonte('sem resposta', { cause: e })
    return denovo(ESPERA_PADRAO_MS)
  }
  if (r.status === 429 && !ultima) {
    const prazo = Number(r.headers.get('retry-after')) * 1000 || ESPERA_PADRAO_MS
    if (prazo <= LIMITE_MS) return denovo(prazo)
  }
  if (!r.ok) throw new ErroDaFonte(`resposta ${r.status}`)
  try {
    return await r.json()
  } catch (e) {
    throw new ErroDaFonte('resposta fora do formato', { cause: e })
  }
}

type Linha = Record<string, { value?: unknown } | undefined>
/** Linhas de uma resposta da Wikidata, com todo valor como texto. */
async function consultar(query: string, deps: Dependencias): Promise<((campo: string) => string)[]> {
  const r = (await pedir(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`, deps)) as { results?: { bindings?: unknown } } | null
  const linhas = r?.results?.bindings
  if (!Array.isArray(linhas)) throw new ErroDaFonte('resposta fora do formato')
  return linhas.map((l: Linha | null) => (campo) => {
    const v = l?.[campo]?.value
    return typeof v === 'string' ? v : ''
  })
}

const consultaDeLugares = ({ idGeonames, lat, lng }: Destino, km: number) => `
SELECT ?lugar (SAMPLE(?ponto) AS ?local) (SAMPLE(?f) AS ?fama)
  (GROUP_CONCAT(DISTINCT ?foto; separator=" ") AS ?fotos) (GROUP_CONCAT(DISTINCT ?tipo; separator=" ") AS ?tipos)
WHERE {
  SERVICE wikibase:around {
    ?lugar wdt:P625 ?ponto .
    bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral ; wikibase:radius "${km}" .
  }
  ?lugar wdt:P18 ?foto ; wdt:P31 ?tipo ; wikibase:sitelinks ?f .
  FILTER(?f > 0)
  MINUS { ?lugar wdt:P576 [] }
  MINUS { ?lugar wdt:P1566 "${idGeonames}" }
}
GROUP BY ?lugar ORDER BY DESC(?fama) ?lugar LIMIT 300`

const linguas = (idioma: Idioma) => [...new Set([...(idioma === 'pt' ? ['pt-br'] : []), idioma, 'mul', 'en', 'pt-br', 'pt'])]

const consultaDeTextos = (ids: string[], idioma: Idioma) => `
SELECT ?lugar ?campo ?lingua ?valor WHERE {
  VALUES ?lugar { ${ids.map((id) => `wd:${id}`).join(' ')} }
  { ?lugar rdfs:label ?valor . BIND("nome" AS ?campo) }
  UNION { ?lugar schema:description ?valor . BIND("descricao" AS ?campo) }
  UNION { ?valor schema:about ?lugar ; schema:isPartOf <https://${idioma}.wikipedia.org/> . BIND("artigo" AS ?campo) }
  UNION { { SELECT ?lugar (SAMPLE(?l) AS ?valor) WHERE { VALUES ?lugar { ${ids.map((id) => `wd:${id}`).join(' ')} } ?lugar rdfs:label ?l } GROUP BY ?lugar } BIND("original" AS ?campo) }
  BIND(LANG(?valor) AS ?lingua)
  FILTER(?campo IN ("artigo", "original") || ?lingua IN (${linguas(idioma).map((l) => `"${l}"`).join(', ')}))
}`

const COMMONS = 'https://commons.wikimedia.org/wiki/'
const CAMINHO_DA_FOTO = /^https?:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^\s/?#]+\.(?:jpe?g|png|webp|tiff?))$/i

function lerFoto(endereco: string): Foto[] {
  const arquivo = CAMINHO_DA_FOTO.exec(endereco)?.[1]
  if (!arquivo) return []
  const f = { url: `${COMMONS}Special:FilePath/${arquivo}?width=960`, pagina: `${COMMONS}File:${arquivo}` }
  return fotoSegura(f) ? [f] : []
}

let tabela: Promise<{ ordem: TipoDeLugar[]; porClasse: Map<number, number> }> | undefined
/** Classe da Wikidata → tipo de lugar. O arquivo é grande e só é carregado quando a busca precisa dele. */
const tipos = () =>
  (tabela ??= import('../dados/tipos.json').then(({ default: bruto }) => {
    const ordem = Object.keys(bruto) as TipoDeLugar[]
    return { ordem, porClasse: new Map(Object.values(bruto).flatMap((classes, i) => classes.map((c) => [c, i] as const))) }
  }).catch((e: unknown) => {
    tabela = undefined // Falhou a rede: a próxima busca tenta carregar de novo.
    throw e
  }))

type Achado = Pick<Lugar, 'id' | 'tipo' | 'lat' | 'lng' | 'fotos'>

async function achar(destino: Destino, km: number, fora: Set<string>, deps: Dependencias): Promise<Achado[]> {
  const [linhas, { ordem, porClasse }] = await Promise.all([consultar(consultaDeLugares(destino, km), deps), tipos()])
  return linhas.flatMap((campo) => {
    const id = /^http:\/\/www\.wikidata\.org\/entity\/(Q\d+)$/.exec(campo('lugar'))?.[1]
    const ponto = /^Point\((-?[\d.]+) (-?[\d.]+)\)$/.exec(campo('local'))
    // A primeira da lista de prioridade: um museu dentro de um palácio é museu.
    const posicoes = [...campo('tipos').matchAll(/\/Q(\d+)/g)].flatMap((m) => porClasse.get(Number(m[1])) ?? [])
    const fotos = campo('fotos').split(' ').flatMap(lerFoto).slice(0, FOTOS_POR_LUGAR)
    if (!id || fora.has(id) || !ponto || posicoes.length === 0 || fotos.length === 0) return []
    return [{ id, tipo: ordem[Math.min(...posicoes)]!, lng: Number(ponto[1]), lat: Number(ponto[2]), fotos }]
  }).slice(0, MAXIMO)
}

const limpar = (t: string) => t.replace(/\s+/g, ' ').trim()
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

type Textos = Partial<Pick<Lugar, 'nome' | 'nomePt' | 'descricao' | 'paginaTexto'>>

/** Nome, descrição e artigo de cada lugar no idioma, com as reservas de quando falta texto. */
export async function lerTextos(ids: string[], idioma: Idioma, deps = DO_NAVEGADOR): Promise<(id: string) => Textos> {
  const textos = new Map<string, string>()
  for (const campo of await consultar(consultaDeTextos(ids, idioma), deps)) {
    const id = campo('lugar').split('/').pop()
    const qual = campo('campo')
    const valor = limpar(campo('valor'))
    if (valor) textos.set([id, qual, ...(qual === 'nome' || qual === 'descricao' ? [campo('lingua')] : [])].join(' '), valor)
  }
  const primeiro = (id: string, campo: string, ls: string[]) => ls.map((l) => textos.get(`${id} ${campo} ${l}`)).find(Boolean)
  return (id) => {
    const nome = primeiro(id, 'nome', linguas(idioma)) ?? textos.get(`${id} original`)
    const nomePt = primeiro(id, 'nome', ['pt-br', 'pt'])
    const descricao = primeiro(id, 'descricao', linguas(idioma).slice(0, idioma === 'pt' ? 2 : 1))
    const artigo = textos.get(`${id} artigo`)
    return {
      ...(nome && { nome }), ...(nomePt && { nomePt }), ...(descricao && { descricao: maiuscula(descricao) }),
      ...(artigo?.startsWith(`https://${idioma}.wikipedia.org/wiki/`) && { paginaTexto: artigo }),
    }
  }
}

/**
 * Lugares turísticos com foto perto da cidade, dos mais conhecidos aos menos. `fora` são ids que já estão no catálogo.
 * Usa só a Wikidata; resumo e crédito chegam depois, com `completarLugares`, para o primeiro cartão não esperar.
 */
export async function buscarLugares(destino: Destino, idioma: Idioma, deps = DO_NAVEGADOR, fora = new Set<string>()): Promise<Lugar[]> {
  let achados = await achar(destino, 15, fora, deps)
  if (achados.length < POUCOS) achados = await achar(destino, 50, fora, deps)
  if (achados.length === 0) return []
  const textos = await lerTextos(achados.map((a) => a.id), idioma, deps)
  return achados.flatMap((a) => {
    const { nome, ...resto } = textos(a.id)
    return nome ? [{ ...a, origem: 'wikidata' as const, nome, ...PERFIL[a.tipo], ...resto }] : []
  })
}

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
/** O autor vem com HTML. Aqui vira texto puro; quem mostra também trata como texto. */
const semHtml = (html: string) =>
  limpar(html.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (_, d, h, n) => (n ? (ENTIDADES[n.toLowerCase()] ?? ' ') : String.fromCodePoint(Math.min(d ? Number(d) : parseInt(h, 16), 0x10ffff)))))
    .replace(/[<>]/g, '')

const lotes = <T>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, (i + 1) * n))
const api = (servidor: string, parametros: Record<string, string>) =>
  `https://${servidor}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', ...parametros })}`

type Pagina = { title?: unknown; extract?: unknown; imageinfo?: { extmetadata?: Record<string, { value?: unknown } | undefined> }[] }
interface Consulta { query?: { pages?: Pagina[]; normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[] } }

/** Páginas por título pedido. Um lote que falha só deixa os lugares dele sem o complemento. */
async function paginas(servidor: string, titulos: string[], porLote: number, parametros: Record<string, string>, deps: Dependencias) {
  const achadas = new Map<string, Pagina>()
  for (const lote of lotes(titulos, porLote)) {
    try {
      const { query } = (await pedir(api(servidor, { ...parametros, titles: lote.join('|') }), deps)) as Consulta
      const porTitulo = new Map((query?.pages ?? []).map((p) => [p.title, p]))
      const vira = new Map([...(query?.normalized ?? []), ...(query?.redirects ?? [])].map((m) => [m.from, m.to]))
      for (const t of lote) {
        const normal = vira.get(t) ?? t
        const p = porTitulo.get(vira.get(normal) ?? normal)
        if (p) achadas.set(t, p)
      }
    } catch {
      break // Insistir em uma fonte que recusou só aumenta a recusa.
    }
  }
  return achadas
}

function tituloDe(endereco: string): string {
  const titulo = endereco.slice(endereco.indexOf('/wiki/') + 6).replaceAll('_', ' ')
  try {
    return decodeURIComponent(titulo)
  } catch {
    return titulo // Um "%" solto no nome: a fonte não acha a página, e o lugar fica sem o complemento.
  }
}
const textoDe = (x: unknown) => (typeof x === 'string' ? semHtml(x) : '') || undefined

/** Troca a descrição curta pelo resumo da Wikipédia, onde houver artigo. Nunca falha. */
export async function resumir(lugares: Lugar[], idioma: Idioma, deps = DO_NAVEGADOR): Promise<Lugar[]> {
  const resumos = await paginas(`${idioma}.wikipedia.org`, lugares.flatMap((l) => (l.paginaTexto ? [tituloDe(l.paginaTexto)] : [])), 20,
    { prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '2', exlimit: '20', redirects: '1' }, deps)
  return lugares.map((l) => {
    const resumo = l.paginaTexto ? textoDe(resumos.get(tituloDe(l.paginaTexto))?.extract) : undefined
    return resumo ? { ...l, descricao: resumo } : l
  })
}

/** Acrescenta resumo da Wikipédia e autor e licença das fotos. Nunca falha: devolve o que conseguiu. */
export async function completarLugares(lugares: Lugar[], idioma: Idioma, deps = DO_NAVEGADOR): Promise<Lugar[]> {
  const faltam = lugares.filter((l) => l.fotos.some((f) => !f.licenca))
  if (faltam.length === 0) return lugares
  const [creditos, resumidos] = await Promise.all([
    paginas('commons.wikimedia.org', [...new Set(faltam.flatMap((l) => l.fotos.map((f) => tituloDe(f.pagina))))], 50,
      { prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl' }, deps),
    resumir(faltam, idioma, deps),
  ])
  const completar = (f: Foto): Foto => {
    const dados = creditos.get(tituloDe(f.pagina))?.imageinfo?.[0]?.extmetadata
    const autor = textoDe(dados?.Artist?.value)
    const licenca = textoDe(dados?.LicenseShortName?.value)
    const licencaUrl = textoDe(dados?.LicenseUrl?.value)?.replace(/^(http:)?\/\//, 'https://')
    const nova = { ...f, ...(autor && { autor }), ...(licenca && { licenca }), ...(licencaUrl && { licencaUrl }) }
    return fotoSegura(nova) ? nova : f
  }
  const prontos = new Map(resumidos.map((l) => [l.id, { ...l, fotos: l.fotos.map(completar) }]))
  return lugares.map((l) => prontos.get(l.id) ?? l)
}
