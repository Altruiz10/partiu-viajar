import { CIDADES_DO_CATALOGO } from '../dados/catalogo'
import type { Destino, Idioma, Viagem } from '../dominio/tipos'
import { lerPaises, lerRegioes } from './destinos'
import { DO_NAVEGADOR, lerTextos, resumir } from './lugares'

/** Cidade, estado e país no outro idioma. Sem a lista, ficam como estavam. */
async function traduzirDestino(d: Destino, idioma: Idioma, buscar: typeof fetch): Promise<Destino> {
  const doCatalogo = CIDADES_DO_CATALOGO.find((c) => c.idGeonames === d.idGeonames)
  if (doCatalogo) return { ...d, nome: doCatalogo.nome[idioma], estado: doCatalogo.estado[idioma], pais: doCatalogo.pais[idioma] }
  try {
    const [paises, { estados, cidades }] = await Promise.all([lerPaises(idioma, buscar), lerRegioes(idioma, d.codigoPais, buscar)])
    const cidade = cidades.find((c) => c.id === d.idGeonames)
    const estado = cidade && estados[cidade.estado]
    return { ...d, nome: cidade?.nome ?? d.nome, pais: paises.find((p) => p.codigo === d.codigoPais)?.nome ?? d.pais, ...(estado && { estado }) }
  } catch {
    return d
  }
}

/**
 * Busca os textos dos lugares no outro idioma e devolve a função que os aplica. Ela recebe a viagem mais nova, para não
 * desfazer o que a pessoa mudou durante a espera. Votos, roteiro, ordem, nota e tarefas não são tocados (FR-030).
 * Falha com ErroDaFonte quando não há rede.
 */
export async function buscarTraducao(v: Viagem, idioma: Idioma, deps = DO_NAVEGADOR): Promise<(atual: Viagem) => Viagem> {
  const textos = v.lugares.length > 0 ? await lerTextos(v.lugares.map((l) => l.id), idioma, deps) : undefined
  const traduzidos = v.lugares.map((l) => {
    const { nome = l.nome, nomePt = l.nomePt, descricao, paginaTexto } = textos!(l.id)
    // Descrição em outra língua sai: no lugar dela, o app escreve uma frase pelo tipo.
    const resto = { ...l }
    delete resto.descricao
    delete resto.paginaTexto
    return { ...resto, nome, ...(nomePt && { nomePt }), ...(descricao && { descricao }), ...(paginaTexto && { paginaTexto }) }
  })
  const [lugares, destino] = await Promise.all([resumir(traduzidos, idioma, deps), traduzirDestino(v.destino, idioma, deps.buscar)])
  const porId = new Map(lugares.map((l) => [l.id, l]))
  return (atual) => ({ ...atual, destino, idiomaLugares: idioma, lugares: atual.lugares.map((l) => porId.get(l.id) ?? l) })
}
