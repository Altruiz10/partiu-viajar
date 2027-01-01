interface Ponto {
  lat: number
  lng: number
}
const rad = (graus: number) => (graus * Math.PI) / 180

/** Distância em linha reta, em km. */
export function distanciaKm(a: Ponto, b: Ponto): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
