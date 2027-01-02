import { baralho, matches } from './baralho'
import { distanciaKm, type Ponto } from './distancia'
import type { Lugar, Roteiro, Viagem } from './tipos'

export const limitePorDia = (v: Pick<Viagem, 'companhia'>) => (v.companhia === 'familia' ? 4 : 5)
/** Sugestão não entra em dia que já tem este tanto de visita. Match não tem esse freio: foi a pessoa que escolheu. */
const VISITA_COM_SUGESTAO_MIN = 8 * 60

const caminho = (ls: Ponto[]) => ls.slice(1).reduce((s, l, i) => s + distanciaKm(ls[i]!, l), 0)

/** A ordem com o menor caminho. Testa todas: com 5 paradas são 120. Empate fica com a primeira achada. */
export function melhorOrdem(lugares: Lugar[]): Lugar[] {
  let melhor = lugares
  let menor = caminho(lugares)
  const tentar = (feito: Lugar[], resta: Lugar[], km: number) => {
    if (km >= menor - 1e-9) return
    if (resta.length === 0) {
      melhor = feito
      menor = km
      return
    }
    for (const l of resta) tentar([...feito, l], resta.filter((x) => x !== l), feito.length ? km + distanciaKm(feito.at(-1)!, l) : 0)
  }
  tentar([], lugares, 0)
  return melhor
}

/**
 * Divide os lugares em `dias` grupos de tamanho quase igual, juntando os próximos: corta um passeio pelos vizinhos
 * em pedaços e troca lugares entre pedaços enquanto isso os deixar mais juntos.
 */
function agrupar(lugares: Lugar[], dias: number): Lugar[][] {
  const n = lugares.length
  const km = lugares.map((a) => lugares.map((b) => distanciaKm(a, b)))
  const entre = (a: number, b: number) => km[a]![b]!
  const isolamento = (a: number) => km[a]!.reduce((s, d) => s + d, 0)

  // Começa na ponta (o mais isolado) e segue sempre para o vizinho mais perto.
  const resta = lugares.map((_, i) => i)
  const passeio: number[] = []
  while (resta.length > 0) {
    const ultimo = passeio.at(-1)
    const nota = (i: number) => (ultimo === undefined ? -isolamento(i) : entre(ultimo, i))
    const proximo = resta.reduce((m, i) => (nota(i) < nota(m) ? i : m))
    passeio.push(...resta.splice(resta.indexOf(proximo), 1))
  }
  const grupos = Array.from({ length: dias }, (_, d) => passeio.slice(Math.ceil((d * n) / dias), Math.ceil(((d + 1) * n) / dias)))

  const proximidade = (i: number, grupo: number[], menos: number) => grupo.reduce((s, j) => (j === menos ? s : s + entre(i, j)), 0)
  let trocou = true
  for (let volta = 0; trocou && volta < 50; volta++) {
    trocou = false
    for (let g = 0; g < dias; g++) for (let h = g + 1; h < dias; h++) {
      const [A, B] = [grupos[g]!, grupos[h]!]
      for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) {
        const [a, b] = [A[i]!, B[j]!]
        const ganho = proximidade(a, A, a) + proximidade(b, B, b) - proximidade(a, B, b) - proximidade(b, A, a)
        if (ganho <= 1e-9) continue
        A[i] = b
        B[j] = a
        trocou = true
      }
    }
  }
  return grupos.map((g) => g.map((i) => lugares[i]!))
}

const centro = (ls: Ponto[]): Ponto => ({ lat: ls.reduce((s, l) => s + l.lat, 0) / ls.length, lng: ls.reduce((s, l) => s + l.lng, 0) / ls.length })
const visita = (ls: Lugar[]) => ls.reduce((s, l) => s + l.duracaoMin, 0)

/** Completa os dias com sugestões, sempre no mais vazio, para nenhum ficar com uma parada só (FR-015). */
function completar(dias: Lugar[][], sugestoes: Lugar[], limite: number) {
  const resta = [...sugestoes]
  const cheios = new Set<Lugar[]>()
  while (resta.length > 0) {
    const abertos = dias.filter((d) => d.length < limite && !cheios.has(d))
    if (abertos.length === 0) return
    const dia = abertos.reduce((m, d) => (d.length < m.length ? d : m))
    // Dia vazio começa pelo primeiro do baralho; os outros recebem o que estiver mais perto.
    const meio = dia.length > 0 ? centro(dia) : undefined
    const cabem = dia.length < 2 ? resta : resta.filter((l) => visita(dia) + l.duracaoMin <= VISITA_COM_SUGESTAO_MIN)
    if (cabem.length === 0) {
      cheios.add(dia)
      continue
    }
    const escolhida = meio ? cabem.reduce((m, l) => (distanciaKm(meio, l) < distanciaKm(meio, m) ? l : m)) : cabem[0]!
    dia.push(...resta.splice(resta.indexOf(escolhida), 1))
  }
}

/** Dias com matches primeiro e sugestões depois, agrupados por proximidade. Sem sorteio: a mesma entrada dá o mesmo roteiro (FR-017). */
export function gerarRoteiro(v: Viagem, doCatalogo: Lugar[], encontrados: Lugar[]): Roteiro {
  const limite = limitePorDia(v)
  const escolhidos = matches(v, [...doCatalogo, ...encontrados]).slice(0, v.dias * limite)
  const dias = agrupar(escolhidos, v.dias)
  // O dia 1 é o do primeiro match; dias ainda vazios vão para o fim.
  const ordem = (d: Lugar[]) => Math.min(...d.map((l) => escolhidos.indexOf(l)), escolhidos.length)
  dias.sort((a, b) => ordem(a) - ordem(b))
  completar(dias, baralho(v, doCatalogo, encontrados), limite)
  const match = new Set(escolhidos)
  return {
    dias: dias.map((d) => ({ paradas: melhorOrdem(d).map((l) => ({ lugarId: l.id, origem: match.has(l) ? 'match' : 'sugestao' })) })),
  }
}

/** Matches que não estão em nenhum dia. É calculado, e não guardado, para nunca ficar errado (FR-011). */
export function ficaramDeFora(v: Viagem, lugares: Lugar[]): Lugar[] {
  const dentro = new Set(v.roteiro?.dias.flatMap((d) => d.paradas.map((p) => p.lugarId)))
  return matches(v, lugares).filter((l) => !dentro.has(l.id))
}
