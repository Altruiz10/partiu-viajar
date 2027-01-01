import { somarDias } from './datas'
import { CATEGORIAS, type Data, type Destino, type Idioma, type Viagem } from './tipos'

/** Viagem com os valores iniciais da especificação: a pessoa só escolhe a cidade (FR-002). */
export const novaViagem = (destino: Destino, idioma: Idioma, hoje: Data, id: string): Viagem => ({
  versao: 1, id, destino, inicio: somarDias(hoje, 30), dias: 3, companhia: 'amigos', interesses: [...CATEGORIAS],
  orcamento: 'semLimite', lugares: [], idiomaLugares: idioma, votos: [], roteiro: null, nota: '', tarefas: [],
})
