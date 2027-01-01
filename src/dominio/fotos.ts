import type { Foto } from './tipos'

const endereco = (texto: unknown): URL | null => {
  try {
    return new URL(texto as string)
  } catch {
    return null
  }
}
const naWikimedia = (u: URL | null) => u?.protocol === 'https:' && u.hostname.endsWith('.wikimedia.org')

/** Só entra foto do próprio app ou da Wikimedia, com página da fonte (FR-040, FR-042). */
export const fotoSegura = (f: Foto): boolean =>
  ((typeof f.url === 'string' && f.url.startsWith('/fotos/')) || naWikimedia(endereco(f.url))) &&
  naWikimedia(endereco(f.pagina)) &&
  (f.licencaUrl === undefined || endereco(f.licencaUrl)?.protocol === 'https:')
