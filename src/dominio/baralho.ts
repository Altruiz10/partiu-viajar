import type { Lugar, Orcamento, Roteiro, Viagem, Voto } from './tipos'

const TETO: Record<Orcamento, number> = { economico: 1, padrao: 2, semLimite: 3 }

const combina = (v: Viagem) => (l: Lugar) =>
  l.categorias.some((c) => v.interesses.includes(c)) && (l.preco === undefined || l.preco <= TETO[v.orcamento])

/**
 * Intercala os tipos: entre os `n` primeiros cartões, nenhum tipo passa de um quarto enquanto houver outro
 * disponível (FR-007). Nada é jogado fora: o que excede fica para depois.
 */
function intercalar(grupos: Lugar[][]): Lugar[] {
  const conta = new Map<string, number>()
  const saida: Lugar[] = []
  for (const grupo of grupos) {
    const resta = [...grupo]
    while (resta.length > 0) {
      const limite = Math.ceil((saida.length + 1) / 4)
      const vezes = (l: Lugar) => conta.get(l.tipo) ?? 0
      let i = resta.findIndex((l) => vezes(l) < limite)
      if (i < 0) {
        const menor = Math.min(...resta.map(vezes))
        i = resta.findIndex((l) => vezes(l) === menor)
      }
      const [escolhido] = resta.splice(i, 1)
      conta.set(escolhido!.tipo, vezes(escolhido!) + 1)
      saida.push(escolhido!)
    }
  }
  return saida
}

/** Lugares ainda sem voto, na ordem em que aparecem. A ordem não depende dos votos, para "desfazer" voltar ao mesmo cartão. */
export function baralho(v: Viagem, doCatalogo: Lugar[], encontrados: Lugar[]): Lugar[] {
  const votados = new Set(v.votos.map((x) => x.lugarId))
  return intercalar([doCatalogo, encontrados].map((g) => g.filter(combina(v)))).filter((l) => !votados.has(l.id))
}

/** Dizer "passo" a uma sugestão que tinha ficado de fora também a tira de lá. */
const semSobra = (r: Roteiro, lugarId: string): Roteiro => (r.sobras ? { ...r, sobras: r.sobras.filter((p) => p.lugarId !== lugarId) } : r)

export const votar = (v: Viagem, lugarId: string, valor: Voto['valor']): Viagem => ({
  ...v,
  votos: [...v.votos.filter((x) => x.lugarId !== lugarId), { lugarId, valor }],
  roteiro: v.roteiro && valor === 'passo' ? semSobra(v.roteiro, lugarId) : v.roteiro,
})

/** Tira o voto e, se o lugar entrou no roteiro como match, a parada dele. Sugestão continua sugestão. */
export const desfazerVoto = (v: Viagem, lugarId: string): Viagem => ({
  ...v,
  votos: v.votos.filter((x) => x.lugarId !== lugarId),
  roteiro: v.roteiro && { ...v.roteiro, dias: v.roteiro.dias.map((d) => ({ paradas: d.paradas.filter((p) => p.lugarId !== lugarId || p.origem !== 'match') })) },
})

export function desfazerUltimo(v: Viagem): Viagem {
  const ultimo = v.votos.at(-1)
  return ultimo ? desfazerVoto(v, ultimo.lugarId) : v
}

/** Os "quero", na ordem em que foram dados. Não passam pelo filtro: escolha feita não some (FR-010). */
export function matches(v: Viagem, lugares: Lugar[]): Lugar[] {
  const porId = new Map(lugares.map((l) => [l.id, l]))
  return v.votos.filter((x) => x.valor === 'quero').flatMap((x) => porId.get(x.lugarId) ?? [])
}
