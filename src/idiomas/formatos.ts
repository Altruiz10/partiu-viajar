import type { Idioma } from '../dominio/tipos'

export const LOCAL: Record<Idioma, string> = { en: 'en-US', pt: 'pt-BR', es: 'es' }

/** Sempre em km (FR-031); abaixo de 1 km, em metros, de 50 em 50. */
export function distancia(km: number, idioma: Idioma): string {
  const metros = Math.round((km * 1000) / 50) * 50
  if (metros < 1000) return `${metros} m`
  const casas = km < 10 ? 1 : 0
  return `${new Intl.NumberFormat(LOCAL[idioma], { maximumFractionDigits: casas }).format(km)} km`
}

export function duracao(minutos: number, idioma: Idioma): string {
  const n = new Intl.NumberFormat(LOCAL[idioma])
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return [h > 0 && `${n.format(h)} h`, m > 0 && `${m} min`].filter(Boolean).join(' ') || '0 min'
}
