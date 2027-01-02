import { agendaDoDia } from './horarios'
import type { Lugar } from './tipos'

/** O Google Maps no navegador do celular aceita até 3 paradas entre a origem e o destino. */
export const PONTOS_POR_LINK = 5

/** Links da rota do dia, na ordem das paradas. Cada parte começa onde a anterior terminou (FR-034). */
export function rotaDoDia(lugares: Lugar[]): string[] {
  const pontos = lugares.map((l) => `${l.lat},${l.lng}`)
  if (pontos.length === 0) return []
  if (pontos.length === 1) return [`https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: pontos[0]! })}`]
  const travelmode = agendaDoDia(lugares).some((i) => i.tipo === 'trecho' && i.modo !== 'aPe') ? 'driving' : 'walking'
  const partes: string[] = []
  for (let i = 0; i < pontos.length - 1; i += PONTOS_POR_LINK - 1) {
    const [origin, ...resto] = pontos.slice(i, i + PONTOS_POR_LINK)
    const destination = resto.pop()!
    partes.push(`https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', origin: origin!, destination, ...(resto.length > 0 && { waypoints: resto.join('|') }), travelmode })}`)
  }
  return partes
}
