import type { Destino, Lugar, Viagem } from '../../src/dominio/tipos'

export const OURO_PRETO: Destino = {
  idGeonames: 3455671, nome: 'Ouro Preto', estado: 'Minas Gerais', pais: 'Brasil', codigoPais: 'BR', lat: -20.3856, lng: -43.5035,
}

export const lugar = (id: string, parte: Partial<Lugar> = {}): Lugar => ({
  id, origem: 'wikidata', nome: `Lugar ${id}`, tipo: 'museu', categorias: ['cultura'], lat: -20.38, lng: -43.5, duracaoMin: 60,
  fotos: [{ url: 'https://upload.wikimedia.org/a.jpg', pagina: 'https://commons.wikimedia.org/wiki/File:A.jpg' }],
  ...parte,
})

export const viagem = (parte: Partial<Viagem> = {}): Viagem => ({
  versao: 1, id: 'v1', destino: OURO_PRETO, inicio: '2027-02-01', dias: 3, companhia: 'amigos',
  interesses: ['cultura', 'natureza', 'comida', 'entretenimento', 'bemEstar', 'compras'], orcamento: 'semLimite',
  lugares: [], idiomaLugares: 'en', votos: [], roteiro: null, nota: '', tarefas: [], ...parte,
})
