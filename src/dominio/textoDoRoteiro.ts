import { agendaDoDia } from './horarios'
import type { Lugar } from './tipos'

interface Rotulos {
  hora: (minutos: number) => string
  vazio: string
  rodape: string
}

/** O roteiro em texto simples, para colar em uma conversa (FR-025). */
export function textoDoRoteiro(titulo: string, dias: { titulo: string; lugares: Lugar[] }[], r: Rotulos): string {
  const blocos = dias.map((d) => {
    const paradas = agendaDoDia(d.lugares).flatMap((i) => (i.tipo === 'parada' ? [`${r.hora(i.inicio)} ${i.lugar.nome}`] : []))
    return [d.titulo, ...(paradas.length > 0 ? paradas : [r.vazio])].join('\n')
  })
  return [titulo, ...blocos, r.rodape].join('\n\n')
}
