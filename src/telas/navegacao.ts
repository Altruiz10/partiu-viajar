import { useCallback, useSyncExternalStore } from 'react'

export type Tela = 'inicio' | 'deslizar' | 'matches' | 'roteiro'
export type Passo = 'pais' | 'estado' | 'cidade'
export type Painel = { tipo: 'lista'; passo: Passo } | { tipo: 'detalhes'; lugarId: string } | { tipo: 'match'; lugarId: string }
  | { tipo: 'instalar' } | { tipo: 'creditos' } | { tipo: 'guia' } | { tipo: 'motorista'; lugarId: string } | { tipo: 'editar' } | { tipo: 'refazer' } | { tipo: 'adicionar' } | { tipo: 'mover'; lugarId: string }
export interface Local {
  tela: Tela
  /** Dia aberto no roteiro, a partir de 0; ausente na visão geral. */
  dia?: number
  /** O dia está aberto para mudar as paradas. */
  editando?: boolean
  painel?: Painel
}
const INICIO: Local = { tela: 'inicio' }

// O local fica no histórico do navegador: o botão voltar do celular fecha painéis e volta telas.
const mudou = new Set<() => void>()
const avisar = () => mudou.forEach((f) => f())
const assinar = (f: () => void) => {
  mudou.add(f)
  window.addEventListener('popstate', avisar)
  return () => {
    mudou.delete(f)
    if (mudou.size === 0) window.removeEventListener('popstate', avisar)
  }
}
const ler = (): Local => (history.state as { local?: Local } | null)?.local ?? INICIO

export function useNavegacao() {
  const local = useSyncExternalStore(assinar, ler)
  const ir = useCallback((para: Local, trocar = false) => {
    history[trocar ? 'replaceState' : 'pushState']({ local: para }, '')
    avisar()
  }, [])
  return { local, ir, voltar: useCallback(() => history.back(), []) }
}
