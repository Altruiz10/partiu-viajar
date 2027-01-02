import { useSyncExternalStore } from 'react'
import { dataValida } from '../dominio/datas'
import { lerAparelho, type Situacao } from '../dominio/instalacao'
import type { Data } from '../dominio/tipos'

const CHAVE = 'partiu-viajar:v1:aviso-instalar'
type Fundo = Pick<Storage, 'getItem' | 'setItem'>

export function lerAdiamento(abrir: () => Fundo = () => window.localStorage): Data | undefined {
  try {
    const x = abrir().getItem(CHAVE)
    return dataValida(x) ? x : undefined
  } catch {
    return undefined
  }
}
export function adiarInstalacao(hoje: Data, abrir: () => Fundo = () => window.localStorage): void {
  try {
    abrir().setItem(CHAVE, hoje)
  } catch {
    // Armazenamento bloqueado: o aviso volta na próxima abertura.
  }
}

/** Evento do Chrome e de navegadores parecidos; ainda não faz parte dos tipos do TypeScript. */
interface PedidoDeInstalacao extends Event {
  prompt: () => Promise<unknown>
}
let pedido: PedidoDeInstalacao | undefined
let situacao: Situacao = { sistema: 'outro', safari: false, instalado: false, direto: false }
const ouvintes = new Set<() => void>()
const mudar = (parte: Partial<Situacao>) => {
  situacao = { ...situacao, ...parte }
  ouvintes.forEach((f) => f())
}

// O navegador oferece a instalação uma vez, às vezes antes de a tela existir: por isso a escuta começa aqui, e não em um componente.
if (typeof window !== 'undefined') {
  const telaCheia = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
  situacao = { ...lerAparelho(navigator.userAgent, navigator.maxTouchPoints), instalado: telaCheia, direto: false }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    pedido = e as PedidoDeInstalacao
    mudar({ direto: true })
  })
  window.addEventListener('appinstalled', () => mudar({ instalado: true, direto: false }))
}

const assinar = (f: () => void) => {
  ouvintes.add(f)
  return () => void ouvintes.delete(f)
}
export const useInstalacao = () => useSyncExternalStore(assinar, () => situacao)

/** Abre a janela de instalação do navegador. Cada pedido só vale uma vez; se a pessoa recusar, o navegador decide quando oferecer de novo. */
export async function instalarDireto(): Promise<void> {
  const p = pedido
  pedido = undefined
  try {
    await p?.prompt()
  } finally {
    if (!pedido) mudar({ direto: false })
  }
}

/** Pede ao navegador para não apagar as viagens quando faltar espaço. Ele pode recusar, e o app segue igual. */
export async function protegerDados(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // Sem esse recurso, vale a regra do navegador.
  }
}
