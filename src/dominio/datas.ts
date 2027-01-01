import type { Data } from './tipos'

// As contas usam o calendário em UTC: nele, todo dia tem 24 horas, e o horário de verão não interfere.
const MS_POR_DIA = 86_400_000
const emUtc = (d: Data) => Date.parse(`${d}T00:00:00Z`)
const deUtc = (ms: number): Data => new Date(ms).toISOString().slice(0, 10)

export const somarDias = (d: Data, n: number): Data => deUtc(emUtc(d) + n * MS_POR_DIA)

export const diasDaViagem = (inicio: Data, dias: number): Data[] => Array.from({ length: dias }, (_, i) => somarDias(inicio, i))

/** O dia no relógio do aparelho. */
export const dataLocal = (agora: Date): Data =>
  [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

export function dataValida(x: unknown): x is Data {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false
  const ms = emUtc(x)
  // 2027-02-29 não existe: o navegador recusa ou pula para março.
  return !Number.isNaN(ms) && deUtc(ms) === x
}
