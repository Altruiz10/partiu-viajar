export interface Ponto {
  lat: number
  lng: number
}
const rad = (graus: number) => (graus * Math.PI) / 180

/** Distância em linha reta, em km. */
export function distanciaKm(a: Ponto, b: Ponto): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Sobe para o múltiplo de 5 seguinte (FR-016). A folga evita que erro de arredondamento vire 5 minutos. */
export const emCincos = (minutos: number) => Math.max(0, Math.ceil(minutos / 5 - 1e-9)) * 5

export interface Deslocamento {
  modo: 'aPe' | 'carro'
  km: number
  minutos: number
}
// Estimativas do app: a rua é mais longa que a linha reta; de carro entram a espera e o trânsito comum de cidade.
const DESVIO = 1.3
const LIMITE_A_PE_KM = 1.8
const KMH = { aPe: 4.5, carro: 22 }
const ESPERA_DO_CARRO_MIN = 7

/** Trecho estimado entre duas paradas (FR-018). */
export function deslocamento(a: Ponto, b: Ponto): Deslocamento {
  const km = distanciaKm(a, b) * DESVIO
  const modo = km <= LIMITE_A_PE_KM ? 'aPe' : 'carro'
  return { modo, km, minutos: emCincos((km / KMH[modo]) * 60 + (modo === 'carro' ? ESPERA_DO_CARRO_MIN : 0)) }
}
