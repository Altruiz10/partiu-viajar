import { dataValida } from '../dominio/datas'
import { fotoSegura } from '../dominio/fotos'
import {
  CATEGORIAS, COMPANHIAS, IDIOMAS, ORCAMENTOS, TIPOS_DE_LUGAR,
  type Destino, type Foto, type Lugar, type Parada, type Roteiro, type Viagem, type Voto,
} from '../dominio/tipos'

// Contrato: specs/001-planejar-viagem/contracts/armazenamento.md
const PREFIXO = 'partiu-viajar:v1:'
const LISTA = `${PREFIXO}viagens`
const VIAGEM = `${PREFIXO}viagem:`

type Objeto = Record<string, unknown>
const objeto = (x: unknown): x is Objeto => typeof x === 'object' && x !== null && !Array.isArray(x)
const texto = (x: unknown): x is string => typeof x === 'string' && x.trim() !== ''
const opcional = (x: unknown) => x === undefined || typeof x === 'string'
const entre = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && x >= min && x <= max
const um = (lista: readonly unknown[], x: unknown) => lista.includes(x)
const lista = <T>(x: unknown, cada: (y: unknown) => y is T): x is T[] => Array.isArray(x) && x.every(cada)
const semRepetir = (ids: string[]) => new Set(ids).size === ids.length
const noMapa = (x: Objeto) => entre(x.lat, -90, 90) && entre(x.lng, -180, 180)

const foto = (x: unknown): x is Foto =>
  objeto(x) && fotoSegura(x as unknown as Foto) && opcional(x.autor) && opcional(x.licenca) && opcional(x.licencaUrl)

const lugar = (x: unknown): x is Lugar =>
  objeto(x) && texto(x.id) && um(['catalogo', 'wikidata'], x.origem) && texto(x.nome) && opcional(x.nomePt) &&
  (x.origem === 'catalogo' || /^Q\d+$/.test(x.id)) && // O código entra nas consultas à Wikidata.
  um(TIPOS_DE_LUGAR, x.tipo) && Array.isArray(x.categorias) && x.categorias.length > 0 && x.categorias.every((c) => um(CATEGORIAS, c)) &&
  noMapa(x) && opcional(x.descricao) && opcional(x.dica) &&
  (x.paginaTexto === undefined || (typeof x.paginaTexto === 'string' && /^https:\/\/[a-z]+\.wikipedia\.org\/wiki\//.test(x.paginaTexto))) && (x.preco === undefined || um([0, 1, 2, 3], x.preco)) &&
  entre(x.duracaoMin, 1, 1440) && lista(x.fotos, foto)

const destino = (x: unknown): x is Destino =>
  objeto(x) && Number.isInteger(x.idGeonames) && texto(x.nome) && opcional(x.estado) && texto(x.pais) &&
  typeof x.codigoPais === 'string' && /^[A-Z]{2}$/.test(x.codigoPais) && noMapa(x)

const voto = (x: unknown): x is Voto => objeto(x) && texto(x.lugarId) && um(['quero', 'passo'], x.valor)

const parada = (x: unknown): x is Parada => objeto(x) && texto(x.lugarId) && um(['match', 'sugestao'], x.origem)

const roteiro = (x: unknown): x is Roteiro =>
  objeto(x) && Array.isArray(x.dias) && x.dias.every((d) => objeto(d) && lista(d.paradas, parada)) &&
  (x.sobras === undefined || lista(x.sobras, parada)) && (x.ajustado === undefined || typeof x.ajustado === 'boolean')

const tarefa = (x: unknown): x is Viagem['tarefas'][number] => objeto(x) && typeof x.texto === 'string' && typeof x.feita === 'boolean'

const viagem = (x: unknown, id: string): x is Viagem =>
  objeto(x) && x.versao === 1 && x.id === id && destino(x.destino) && dataValida(x.inicio) &&
  Number.isInteger(x.dias) && entre(x.dias, 1, 14) && um(COMPANHIAS, x.companhia) &&
  Array.isArray(x.interesses) && x.interesses.length > 0 && x.interesses.every((c) => um(CATEGORIAS, c)) &&
  um(ORCAMENTOS, x.orcamento) && um(IDIOMAS, x.idiomaLugares) &&
  lista(x.lugares, lugar) && semRepetir(x.lugares.map((l) => l.id)) &&
  lista(x.votos, voto) && semRepetir(x.votos.map((v) => v.lugarId)) &&
  (x.roteiro === null || roteiro(x.roteiro)) && typeof x.nota === 'string' && lista(x.tarefas, tarefa)

function interpretar(bruto: string | null): unknown {
  try {
    return JSON.parse(bruto ?? 'null')
  } catch {
    return undefined
  }
}

type Fundo = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>

/** Guarda as viagens no aparelho. Se o navegador bloquear ou faltar espaço, continua na memória e `salvar` devolve `false`. */
export function criarArmazenamento(abrir: () => Fundo = () => window.localStorage) {
  const memoria = new Map<string, Viagem>()
  let ordem: string[] = []
  let descartadas = 0
  let fundo: Fundo | null = null

  const gravar = (acao: (f: Fundo) => void): boolean => {
    if (!fundo) return false
    try {
      acao(fundo)
      return true
    } catch {
      return false
    }
  }

  try {
    fundo = abrir()
    const guardadas: string[] = []
    for (let i = 0; i < fundo.length; i++) {
      const k = fundo.key(i)
      if (k?.startsWith(VIAGEM)) guardadas.push(k.slice(VIAGEM.length))
    }
    const indice = interpretar(fundo.getItem(LISTA))
    const conhecidas = Array.isArray(indice) ? indice.filter((id): id is string => guardadas.includes(id as string)) : []
    // Viagem fora da lista ainda é da pessoa: entra no fim.
    for (const id of new Set([...conhecidas, ...guardadas])) {
      const lida = interpretar(fundo.getItem(VIAGEM + id))
      if (viagem(lida, id)) {
        memoria.set(id, lida)
        ordem.push(id)
      } else {
        descartadas++
        gravar((f) => f.removeItem(VIAGEM + id))
      }
    }
  } catch {
    fundo = null
  }

  return {
    /** Viagens da mais recente para a mais antiga, e quantas não puderam ser abertas. */
    ler: () => ({ viagens: ordem.map((id) => memoria.get(id)!), descartadas }),
    salvar(v: Viagem): boolean {
      memoria.set(v.id, v)
      ordem = [v.id, ...ordem.filter((id) => id !== v.id)]
      return gravar((f) => {
        f.setItem(VIAGEM + v.id, JSON.stringify(v))
        f.setItem(LISTA, JSON.stringify(ordem))
      })
    },
    excluir(id: string): void {
      memoria.delete(id)
      ordem = ordem.filter((x) => x !== id)
      gravar((f) => {
        f.removeItem(VIAGEM + id)
        f.setItem(LISTA, JSON.stringify(ordem))
      })
    },
  }
}
export type Armazenamento = ReturnType<typeof criarArmazenamento>
