import { createContext, useContext } from 'react'
import type { Idioma } from '../dominio/tipos'
import { TEXTOS, type Textos } from '../idiomas'

export const ContextoDeIdioma = createContext<Idioma>('en')
export const ContextoDeTroca = createContext<(idioma: Idioma) => void>(() => {})
export const useTrocarIdioma = () => useContext(ContextoDeTroca)

export function useTextos(): { idioma: Idioma; t: Textos } {
  const idioma = useContext(ContextoDeIdioma)
  return { idioma, t: TEXTOS[idioma] }
}
