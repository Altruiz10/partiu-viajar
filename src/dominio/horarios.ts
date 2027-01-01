import { deslocamento, emCincos, type Deslocamento } from './distancia'
import type { Lugar } from './tipos'

/** Minutos desde a meia-noite. */
type Minuto = number
interface Periodo {
  inicio: Minuto
  fim: Minuto
}
export type Item =
  | (Periodo & { tipo: 'parada'; lugar: Lugar })
  | (Periodo & { tipo: 'trecho' } & Deslocamento)
  | (Periodo & { tipo: 'almoco' })

const COMECO = 9 * 60
const ALMOCO_A_PARTIR = 11 * 60 + 30
const ALMOCO_IDEAL = 12 * 60 + 30
const ALMOCO_MIN = 60
/** Depois disto, o dia é avisado como longo. */
export const DIA_LONGO = 21 * 60

/** Visitas e trechos a partir das 9h, com almoço depois da parada `almocoApos`. */
function montar(lugares: Lugar[], almocoApos: number): Item[] {
  const itens: Item[] = []
  let agora = COMECO
  const por = (item: Item) => {
    itens.push(item)
    agora = item.fim
  }
  lugares.forEach((lugar, i) => {
    const anterior = lugares[i - 1]
    if (anterior) {
      const d = deslocamento(anterior, lugar)
      if (d.minutos > 0) por({ tipo: 'trecho', ...d, inicio: agora, fim: agora + d.minutos })
    }
    por({ tipo: 'parada', lugar, inicio: agora, fim: agora + emCincos(lugar.duracaoMin) })
    if (i === almocoApos) {
      const inicio = Math.max(agora, ALMOCO_A_PARTIR)
      por({ tipo: 'almoco', inicio, fim: inicio + ALMOCO_MIN })
    }
  })
  return itens
}

/** O dia com horários estimados. Sem parada de comida, entra um almoço no intervalo mais perto de 12h30 (FR-016). */
export function agendaDoDia(lugares: Lugar[]): Item[] {
  const semAlmoco = montar(lugares, -1)
  if (lugares.some((l) => l.categorias.includes('comida'))) return semAlmoco
  const distancias = semAlmoco.filter((i) => i.tipo === 'parada').map((p) => Math.abs(p.fim - ALMOCO_IDEAL))
  return montar(lugares, distancias.indexOf(Math.min(...distancias)))
}
