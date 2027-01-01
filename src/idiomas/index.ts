import type { Idioma } from '../dominio/tipos'
import { en, type Textos } from './en'
import { es } from './es'
import { pt } from './pt'

export type { Textos }
export const TEXTOS: Record<Idioma, Textos> = { en, pt, es }
