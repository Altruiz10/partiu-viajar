import type { Categoria, Foto, Idioma, Lugar, Preco, TipoDeLugar } from '../../dominio/tipos'
import cidades from './cidades.json'
import lugares from './lugares.json'

// Lugares, dicas, fotos e créditos vieram da primeira versão do Partiu (FR-009; ver docs/caso/diario.md).

/** Dia em que o catálogo foi trazido da primeira versão. Mudou um lugar, dica ou foto: trocar a data. */
export const CATALOGO_DE = '2026-12-30'

export interface CidadeDoCatalogo {
  idGeonames: number
  codigoPais: string
  lat: number
  lng: number
  nome: Record<Idioma, string>
  estado: Record<Idioma, string>
  pais: Record<Idioma, string>
  /** Lugar cuja primeira foto ilustra o atalho. */
  capa: string
}

interface Registro {
  id: string
  cidade: number
  tipo: TipoDeLugar
  categorias: Categoria[]
  preco: Preco
  duracaoMin: number
  lat: number
  lng: number
  /** Nome, descrição e dica. */
  textos: Record<Idioma, [string, string, string]>
  fotos: Foto[]
  /** O mesmo lugar na fonte pública, para não aparecer duas vezes. */
  wikidata: string[]
}

export const CIDADES_DO_CATALOGO = cidades as CidadeDoCatalogo[]
const REGISTROS = lugares as unknown as Registro[]

export const lugaresDoCatalogo = (idGeonames: number, idioma: Idioma): Lugar[] =>
  REGISTROS.filter((r) => r.cidade === idGeonames).map((r) => {
    const [nome, descricao, dica] = r.textos[idioma]
    return {
      id: r.id, origem: 'catalogo', nome, nomePt: r.textos.pt[0], tipo: r.tipo, categorias: r.categorias, lat: r.lat, lng: r.lng,
      descricao, dica, preco: r.preco, duracaoMin: r.duracaoMin, fotos: r.fotos,
    }
  })

/** Ids da Wikidata que já estão no catálogo desta cidade. */
export const repetidosDoCatalogo = (idGeonames: number): Set<string> =>
  new Set(REGISTROS.filter((r) => r.cidade === idGeonames).flatMap((r) => r.wikidata))
