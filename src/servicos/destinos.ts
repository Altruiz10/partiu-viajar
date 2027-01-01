import type { Idioma } from '../dominio/tipos'

// Listas geradas por scripts/gerar-destinos.mjs e servidas pelo próprio site.
export interface Pais {
  codigo: string
  nome: string
}
export interface Cidade {
  id: number
  nome: string
  /** Posição em `estados`; -1 quando a lista não informa. */
  estado: number
  lat: number
  lng: number
}
export interface Regioes {
  estados: string[]
  cidades: Cidade[]
}

async function ler(caminho: string): Promise<unknown> {
  const r = await fetch(`/destinos/${caminho}.json`)
  if (!r.ok) throw new Error(`lista ${caminho}: ${r.status}`)
  return r.json()
}

export async function lerPaises(idioma: Idioma): Promise<Pais[]> {
  const lista = (await ler(`${idioma}/paises`)) as [string, string][]
  return lista.map(([codigo, nome]) => ({ codigo, nome }))
}

export async function lerRegioes(idioma: Idioma, codigoPais: string): Promise<Regioes> {
  const { estados, cidades } = (await ler(`${idioma}/${codigoPais}`)) as { estados: string[]; cidades: [number, string, number, number, number][] }
  return { estados, cidades: cidades.map(([id, nome, estado, lat, lng]) => ({ id, nome, estado, lat, lng })) }
}
