import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** Janela sobre a tela. O `dialog` do navegador prende o foco, fecha com Esc e devolve o foco ao botão de origem. */
export function Painel({ titulo, classe, aoFechar, children }: { titulo: string; classe: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={`painel ${classe}`}
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
      onClick={(e) => e.target === ref.current && aoFechar()}
    >
      {children}
    </dialog>
  )
}
