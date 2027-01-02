// Modelo de dados: specs/001-planejar-viagem/data-model.md

export const IDIOMAS = ['en', 'pt', 'es'] as const
export type Idioma = (typeof IDIOMAS)[number]

export const CATEGORIAS = ['cultura', 'natureza', 'comida', 'entretenimento', 'bemEstar', 'compras'] as const
export type Categoria = (typeof CATEGORIAS)[number]

export const COMPANHIAS = ['sozinho', 'familia', 'romantico', 'amigos', 'negocios'] as const
export type Companhia = (typeof COMPANHIAS)[number]

export const ORCAMENTOS = ['economico', 'padrao', 'semLimite'] as const
export type Orcamento = (typeof ORCAMENTOS)[number]

/** 0 é grátis; 3 é caro. */
export type Preco = 0 | 1 | 2 | 3

/** Dia do calendário, `AAAA-MM-DD`, sem hora nem fuso. */
export type Data = string

export const TIPOS_DE_LUGAR = [
  'museu', 'teatro', 'estadio', 'templo', 'biblioteca', 'palacio', 'forte', 'ruina', 'monumento', 'praca', 'ponte', 'edificio',
  'bairro', 'cemiterio', 'praia', 'cachoeira', 'montanha', 'ilha', 'lago', 'parque', 'mirante', 'aquarioZoo', 'diversao',
  'restaurante', 'mercado', 'loja', 'atracao',
] as const
export type TipoDeLugar = (typeof TIPOS_DE_LUGAR)[number]

export interface Foto {
  url: string
  /** Página da fonte, onde estão autor e licença mesmo quando faltam aqui (FR-040). */
  pagina: string
  autor?: string
  licenca?: string
  licencaUrl?: string
}

export interface Lugar {
  id: string
  origem: 'catalogo' | 'wikidata'
  nome: string
  nomePt?: string
  tipo: TipoDeLugar
  categorias: Categoria[]
  lat: number
  lng: number
  descricao?: string
  /** Artigo da Wikipédia de onde vem o resumo, para o crédito. */
  paginaTexto?: string
  dica?: string
  /** Ausente quer dizer "não informado" (FR-008). */
  preco?: Preco
  duracaoMin: number
  fotos: Foto[]
}

export interface Destino {
  idGeonames: number
  nome: string
  estado?: string
  pais: string
  codigoPais: string
  lat: number
  lng: number
}

export interface Voto {
  lugarId: string
  valor: 'quero' | 'passo'
}

export interface Parada {
  lugarId: string
  origem: 'match' | 'sugestao'
}

export interface Dia {
  paradas: Parada[]
}

export interface Roteiro {
  dias: Dia[]
  /** Sugestões que perderam o lugar quando a viagem encurtou. Os matches de fora não são guardados: são calculados. */
  sobras?: Parada[]
  /** A pessoa mexeu à mão: refazer pede confirmação. */
  ajustado?: boolean
}

export interface Viagem {
  versao: 1
  id: string
  destino: Destino
  inicio: Data
  dias: number
  companhia: Companhia
  interesses: Categoria[]
  orcamento: Orcamento
  /** Só os lugares da fonte pública; os do catálogo vêm com o app. */
  lugares: Lugar[]
  idiomaLugares: Idioma
  votos: Voto[]
  roteiro: Roteiro | null
  nota: string
  tarefas: { texto: string; feita: boolean }[]
}
