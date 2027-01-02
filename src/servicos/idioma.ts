import { IDIOMAS, type Idioma } from '../dominio/tipos'

const CHAVE = 'partiu-viajar:v1:idioma'
type Fundo = Pick<Storage, 'getItem' | 'setItem'>

/** A escolha da pessoa. Sem escolha, inglês, qualquer que seja o idioma do aparelho (FR-028). */
export function lerIdioma(abrir: () => Fundo = () => window.localStorage): Idioma {
  try {
    const salvo = abrir().getItem(CHAVE)
    return IDIOMAS.find((i) => i === salvo) ?? 'en'
  } catch {
    return 'en'
  }
}

export function guardarIdioma(idioma: Idioma, abrir: () => Fundo = () => window.localStorage): void {
  try {
    abrir().setItem(CHAVE, idioma)
  } catch {
    // Armazenamento bloqueado: a escolha vale até fechar o app.
  }
}
