import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTextos } from './contexto'
import { Painel } from './Painel'

/** Painel simples com título e uma lista de botões ou um aviso. */
export function Escolher({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const { t } = useTextos()
  return (
    <Painel titulo={titulo} classe="detalhes" aoFechar={aoFechar}>
      <header>
        <h2>{titulo}</h2>
        <button type="button" className="redondo" aria-label={t.comum.fechar} onClick={aoFechar}><X aria-hidden="true" /></button>
      </header>
      <div className="corpo">{children}</div>
    </Painel>
  )
}
