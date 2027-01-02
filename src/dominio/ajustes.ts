import { baralho } from './baralho'
import { distanciaKm } from './distancia'
import { completar, ficaramDeFora, limitePorDia, melhorOrdem } from './roteiro'
import type { Dia, Lugar, Parada, Viagem } from './tipos'

// Ajustes à mão (FR-020 a FR-023). Cada função devolve uma viagem nova, ou a mesma quando não há o que mudar.

const indice = (lugares: Lugar[]) => new Map(lugares.map((l) => [l.id, l]))
const posicaoDe = (d: Dia, id: string) => d.paradas.findIndex((p) => p.lugarId === id)

function comDias(v: Viagem, f: (d: Dia, i: number) => Dia): Viagem {
  return v.roteiro ? { ...v, roteiro: { ...v.roteiro, ajustado: true, dias: v.roteiro.dias.map(f) } } : v
}

/** Põe a parada onde o caminho cresce menos, sem mudar a ordem das outras. */
function encaixar(paradas: Parada[], nova: Parada, porId: Map<string, Lugar>): Parada[] {
  const alvo = porId.get(nova.lugarId)
  const km = (p?: Parada) => {
    const l = p && porId.get(p.lugarId)
    return l && alvo ? distanciaKm(l, alvo) : 0
  }
  const custo = (i: number) => {
    const [antes, depois] = [paradas[i - 1], paradas[i]]
    const [a, b] = [antes && porId.get(antes.lugarId), depois && porId.get(depois.lugarId)]
    return km(antes) + km(depois) - (a && b ? distanciaKm(a, b) : 0)
  }
  let melhor = paradas.length
  for (let i = paradas.length - 1; i >= 0; i--) if (custo(i) < custo(melhor) - 1e-9) melhor = i
  return [...paradas.slice(0, melhor), nova, ...paradas.slice(melhor)]
}

/** Sobe (-1) ou desce (1) uma parada no dia dela. */
export function reordenar(v: Viagem, lugarId: string, passo: -1 | 1): Viagem {
  const dia = v.roteiro?.dias.findIndex((d) => posicaoDe(d, lugarId) >= 0) ?? -1
  const paradas = [...(v.roteiro?.dias[dia]?.paradas ?? [])]
  const de = paradas.findIndex((p) => p.lugarId === lugarId)
  const para = de + passo
  if (de < 0 || para < 0 || para >= paradas.length) return v
  paradas.splice(para, 0, ...paradas.splice(de, 1))
  return comDias(v, (d, i) => (i === dia ? { paradas } : d))
}

/** A parada sai do dia. O match continua match e aparece em "Ficaram de fora". */
export function remover(v: Viagem, lugarId: string): Viagem {
  if (!v.roteiro?.dias.some((d) => posicaoDe(d, lugarId) >= 0)) return v
  return comDias(v, (d) => ({ paradas: d.paradas.filter((p) => p.lugarId !== lugarId) }))
}

/** Põe um lugar no dia. Se já estiver em outro dia, muda de dia; se já estiver neste, nada muda. */
export function adicionar(v: Viagem, lugarId: string, dia: number, lugares: Lugar[]): Viagem {
  const destino = v.roteiro?.dias[dia]
  if (!destino || posicaoDe(destino, lugarId) >= 0) return v
  const atual = v.roteiro!.dias.flatMap((d) => d.paradas).find((p) => p.lugarId === lugarId)
  const ehMatch = v.votos.some((x) => x.lugarId === lugarId && x.valor === 'quero')
  const parada: Parada = atual ?? { lugarId, origem: ehMatch ? 'match' : 'sugestao' }
  const porId = indice(lugares)
  return comDias(remover(v, lugarId), (d, i) => (i === dia ? { paradas: encaixar(d.paradas, parada, porId) } : d))
}

/** Muda de dia uma parada que está no roteiro. */
export const moverParaDia = (v: Viagem, lugarId: string, dia: number, lugares: Lugar[]): Viagem =>
  v.roteiro?.dias.some((d) => posicaoDe(d, lugarId) >= 0) ? adicionar(v, lugarId, dia, lugares) : v

/** Encurta o caminho do dia. Só muda se a distância cair (FR-022). O tempo pode subir: dois trechos a pé no lugar de um de carro. */
export function otimizarDia(v: Viagem, dia: number, lugares: Lugar[]): Viagem {
  const paradas = v.roteiro?.dias[dia]?.paradas ?? []
  const porId = indice(lugares)
  const atuais = paradas.flatMap((p) => porId.get(p.lugarId) ?? [])
  const novos = melhorOrdem(atuais)
  if (atuais.length < paradas.length || novos === atuais) return v
  const ordem = novos.map((l) => l.id)
  return comDias(v, (d, i) => (i === dia ? { paradas: [...paradas].sort((a, b) => ordem.indexOf(a.lugarId) - ordem.indexOf(b.lugarId)) } : d))
}

/** Passou do limite do roteiro automático (FR-014). É aviso, não proibição. */
export const diaCheio = (v: Viagem, dia: number): boolean => (v.roteiro?.dias[dia]?.paradas.length ?? 0) > limitePorDia(v)

export type Plano = Pick<Viagem, 'inicio' | 'dias' | 'companhia' | 'interesses' | 'orcamento'>

/** Muda os dados da viagem. Só a duração mexe no roteiro, e nenhum lugar some (FR-020, FR-023). */
export function mudarPlano(v: Viagem, plano: Partial<Plano>, doCatalogo: Lugar[], encontrados: Lugar[]): Viagem {
  const nova: Viagem = { ...v, ...plano }
  if (!v.roteiro || nova.dias === v.dias) return nova
  const lugares = [...doCatalogo, ...encontrados]
  const porId = indice(lugares)
  const limite = limitePorDia(nova)
  const quero = new Set(v.votos.filter((x) => x.valor === 'quero').map((x) => x.lugarId))
  const parada = (l: Lugar): Parada => ({ lugarId: l.id, origem: quero.has(l.id) ? 'match' : 'sugestao' })

  if (nova.dias > v.dias) {
    // Os dias prontos ficam como estão. Os novos recebem primeiro quem estava de fora e depois sugestões.
    const novos: Lugar[][] = Array.from({ length: nova.dias - v.dias }, () => [])
    completar(novos, ficaramDeFora(v, lugares), limite, Infinity)
    const usados = new Set([...v.roteiro.dias.flatMap((d) => d.paradas.map((p) => p.lugarId)), ...novos.flat().map((l) => l.id)])
    completar(novos, baralho(nova, doCatalogo, encontrados).filter((l) => !usados.has(l.id)), limite)
    return { ...nova, roteiro: { ...v.roteiro, dias: [...v.roteiro.dias, ...novos.map((d) => ({ paradas: melhorOrdem(d).map(parada) }))] } }
  }

  const ficam = v.roteiro.dias.slice(0, nova.dias)
  const soltas = v.roteiro.dias.slice(nova.dias).flatMap((d) => d.paradas)
  const ids = (d: Dia) => d.paradas.flatMap((p) => porId.get(p.lugarId) ?? [])
  const grupos = ficam.map(ids)
  // Matches escolhem a vaga primeiro; sugestões ficam com o que restar.
  for (const pegar of [true, false]) {
    completar(grupos, soltas.filter((p) => quero.has(p.lugarId) === pegar).flatMap((p) => porId.get(p.lugarId) ?? []), limite, Infinity)
  }
  const dias = ficam.map((d, i) => ({
    paradas: grupos[i]!.filter((l) => posicaoDe(d, l.id) < 0).reduce((ps, l) => encaixar(ps, soltas.find((p) => p.lugarId === l.id)!, porId), d.paradas),
  }))
  const dentro = new Set(dias.flatMap((d) => d.paradas.map((p) => p.lugarId)))
  const sobras = [...(v.roteiro.sobras ?? []), ...soltas].filter((p) => p.origem === 'sugestao' && !dentro.has(p.lugarId))
  return { ...nova, roteiro: { ...v.roteiro, dias, sobras } }
}
