import type { Data, Idioma } from '../dominio/tipos'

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

/** Dia da semana, dia e mês. A data não tem fuso, por isso a conta é em UTC. */
export const dataCurta = (d: Data, idioma: Idioma) =>
  new Intl.DateTimeFormat(LOCAL[idioma], { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))

/** Hora do dia a partir de minutos desde a meia-noite. */
export const hora = (minutos: number, idioma: Idioma) =>
  new Intl.DateTimeFormat(LOCAL[idioma], { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(minutos * 60_000)).replace(/\u202f/g, ' ')

/** Nome do mês, com a primeira letra maiúscula. */
export function nomeDoMes(mes: number, idioma: Idioma): string {
  const nome = new Intl.DateTimeFormat(LOCAL[idioma], { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, mes - 1, 1)))
  return nome[0]!.toLocaleUpperCase(LOCAL[idioma]) + nome.slice(1)
}

/** Dia, mês e ano, para a data de uma conferência. */
export const dataInteira = (d: Data, idioma: Idioma) =>
  new Intl.DateTimeFormat(LOCAL[idioma], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))
