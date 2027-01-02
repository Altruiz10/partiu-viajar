import { dataValida, somarDias } from './datas'
import type { Data } from './tipos'

export interface Aparelho {
  sistema: 'ios' | 'android' | 'mac' | 'outro'
  safari: boolean
}
export interface Situacao extends Aparelho {
  /** Aberto pelo ícone, em tela cheia, ou recém-instalado. */
  instalado: boolean
  /** O navegador ofereceu a própria janela de instalação. */
  direto: boolean
}
export type Modo = 'direto' | 'ios' | 'android' | 'mac'

/** Reconhece o aparelho pelo que o navegador declara. O iPad se apresenta como Mac, mas tem tela de toque. */
export function lerAparelho(userAgent: string, pontosDeToque: number): Aparelho {
  const mac = /Macintosh/.test(userAgent)
  const sistema = /iPhone|iPad|iPod/.test(userAgent) || (mac && pontosDeToque > 1) ? 'ios' : /Android/.test(userAgent) ? 'android' : mac ? 'mac' : 'outro'
  // Só o Safari traz "Version/" sem o nome de outro navegador.
  const safari = (sistema === 'ios' || sistema === 'mac') && /Version\/[\d.]+.*Safari\//.test(userAgent) && !/Chrome|CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(userAgent)
  return { sistema, safari }
}

/** Como instalar neste aparelho; ausente quando não há o que oferecer (FR-036 e FR-037). */
export function comoInstalar(s: Situacao): Modo | undefined {
  if (s.instalado) return undefined
  if (s.direto) return 'direto'
  if (s.sistema === 'ios' || s.sistema === 'android') return s.sistema
  return s.sistema === 'mac' && s.safari ? 'mac' : undefined
}

const DIAS_SEM_AVISO = 7
/** "Agora não" esconde o aviso por 7 dias. Data no futuro, de relógio errado, não vale. */
export const mostrarAviso = (adiadoEm: Data | undefined, hoje: Data) =>
  !dataValida(adiadoEm) || adiadoEm > hoje || hoje >= somarDias(adiadoEm, DIAS_SEM_AVISO)

/** O Safari apaga os dados de um site depois de 7 dias sem uso; o app instalado é exceção (FR-046). */
export const riscoNoSafari = (s: Situacao) => s.safari && !s.instalado
