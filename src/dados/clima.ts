import { diasDaViagem } from '../dominio/datas'
import type { Data } from '../dominio/tipos'

/** Médias de um mês: máxima e mínima em °C, chuva em mm e dias com chuva. */
type Mes = [max: number, min: number, chuvaMm: number, diasDeChuva: number]
interface Clima {
  orgao: string
  periodo: string
  /** Página consultada em 2027-01-02. Ela cita as tabelas do órgão. */
  fonte: string
  meses: Mes[]
}
const juntar = (max: number[], min: number[], chuva: number[], dias: number[]): Mes[] => max.map((m, i) => [m, min[i]!, chuva[i]!, dias[i]!])
const celsius = (f: number) => ((f - 32) * 5) / 9

/** Por cidade (GeoNames). Só as quatro da tela inicial têm dado conferido (FR-024). */
export const CLIMAS: Record<number, Clima> = {
  // Rio de Janeiro, estação Saúde
  3451190: {
    orgao: 'INMET', periodo: '1981–2010', fonte: 'https://en.wikipedia.org/wiki/Rio_de_Janeiro#Climate',
    meses: juntar(
      [31.5, 32.2, 31.2, 30.0, 27.8, 26.7, 26.4, 27.0, 26.7, 28.2, 29.4, 30.3], [24.1, 24.4, 24.0, 23.0, 20.7, 19.3, 18.7, 19.1, 19.6, 21.1, 22.3, 23.2],
      [137.1, 130.4, 135.8, 94.9, 69.8, 42.7, 41.9, 44.5, 53.6, 86.5, 97.8, 134.2], [11, 7, 8, 9, 6, 6, 4, 5, 7, 9, 10, 11]),
  },
  // São Paulo, Mirante de Santana. Janeiro conferido direto no INMET.
  3448439: {
    orgao: 'INMET', periodo: '1991–2020', fonte: 'https://en.wikipedia.org/wiki/S%C3%A3o_Paulo#Climate',
    meses: juntar(
      [28.6, 29.0, 28.0, 26.6, 23.4, 22.9, 22.9, 24.5, 25.2, 26.5, 26.9, 28.3], [19.4, 19.6, 18.9, 17.5, 14.7, 13.5, 12.8, 13.3, 14.9, 16.5, 17.3, 18.7],
      [292.1, 257.7, 229.1, 87.0, 66.3, 59.7, 48.4, 32.3, 83.3, 127.2, 143.9, 231.3], [17, 14, 13, 6, 6, 5, 4, 4, 7, 10, 11, 13]),
  },
  // Paris, Parc Montsouris
  2988507: {
    orgao: 'Météo-France', periodo: '1991–2020', fonte: 'https://en.wikipedia.org/wiki/Template:Paris_weatherbox',
    meses: juntar(
      [7.6, 8.8, 12.8, 16.6, 20.2, 23.4, 25.7, 25.6, 21.5, 16.5, 11.1, 8.0], [3.2, 3.3, 5.6, 7.9, 11.1, 14.2, 16.2, 16.0, 13.0, 9.9, 6.2, 3.8],
      [47.6, 41.8, 45.2, 45.8, 69.0, 51.3, 59.4, 58.0, 44.7, 55.2, 54.3, 62.0], [9.9, 9.1, 9.5, 8.6, 9.2, 8.3, 7.4, 8.1, 7.5, 9.5, 10.4, 11.4]),
  },
  // Nova York, Central Park. A fonte está em °F e polegadas.
  5128581: {
    orgao: 'NOAA', periodo: '1991–2020', fonte: 'https://en.wikipedia.org/wiki/Template:New_York_City_weatherbox',
    meses: juntar(
      [39.5, 42.2, 49.9, 61.8, 71.4, 79.7, 84.9, 83.3, 76.2, 64.5, 54.0, 44.3].map(celsius), [27.9, 29.5, 35.8, 45.5, 55.0, 64.4, 70.1, 68.9, 62.3, 51.4, 42.0, 33.8].map(celsius),
      [3.64, 3.19, 4.29, 4.09, 3.96, 4.54, 4.6, 4.56, 4.31, 4.38, 3.58, 4.38].map((p) => p * 25.4), [10.8, 10.0, 11.1, 11.4, 11.5, 11.2, 10.5, 10.0, 8.8, 9.5, 9.2, 11.4]),
  },
}

/** O clima típico de cada mês da viagem, arredondado. */
export function climaDaViagem(idGeonames: number, inicio: Data, dias: number) {
  const clima = CLIMAS[idGeonames]
  if (!clima) return undefined
  const meses = [...new Set(diasDaViagem(inicio, dias).map((d) => Number(d.slice(5, 7))))]
  return {
    ...clima,
    meses: meses.map((mes) => {
      const [max, min, chuvaMm, diasDeChuva] = clima.meses[mes - 1]!.map(Math.round) as Mes
      return { mes, max, min, chuvaMm, diasDeChuva }
    }),
  }
}
