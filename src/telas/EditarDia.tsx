import { ArrowDown, ArrowUp, CalendarDays, Plus, Route, Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Lugar } from '../dominio/tipos'
import { useTextos } from './contexto'

interface Props {
  lugares: Lugar[]
  cheio: boolean
  /** O que acabou de mudar, para quem usa leitor de tela. */
  novidade: string
  painelAberto: boolean
  umDiaSo: boolean
  aoReordenar: (lugar: Lugar, passo: -1 | 1) => void
  aoMover: (lugar: Lugar) => void
  aoRemover: (lugar: Lugar) => void
  aoAdicionar: () => void
  aoOtimizar: () => void
  aoTerminar: () => void
}

/** Muda as paradas do dia só com botões, sem depender de arrastar (FR-021). */
export function EditarDia(p: Props) {
  const { t } = useTextos()
  const { lugares, painelAberto } = p
  const titulo = useRef<HTMLHeadingElement>(null)
  // Quando o botão usado some com a parada, o foco iria para o começo da página.
  useEffect(() => {
    if (!painelAberto && document.activeElement === document.body) titulo.current?.focus()
  }, [lugares, painelAberto])
  return (
    <section className="editar-dia">
      <h2 ref={titulo} tabIndex={-1}>{t.ajustes.paradas}</h2>
      <p className="so-leitor" role="status">{p.novidade}</p>
      {p.cheio && <p className="dica alerta">{t.ajustes.cheio(lugares.length)}</p>}
      {lugares.length === 0 && <p className="apoio">{t.roteiro.diaVazio}</p>}
      <ol className="agenda">
        {lugares.map((l, i) => (
          <li key={l.id} data-testid="editavel">
            <span>{i + 1}. <strong>{l.nome}</strong></span>
            <span className="passos">
              <button type="button" className="redondo" aria-label={t.ajustes.subir(l.nome)} aria-disabled={i === 0} onClick={() => p.aoReordenar(l, -1)}><ArrowUp aria-hidden="true" /></button>
              <button type="button" className="redondo" aria-label={t.ajustes.descer(l.nome)} aria-disabled={i === lugares.length - 1} onClick={() => p.aoReordenar(l, 1)}><ArrowDown aria-hidden="true" /></button>
              {!p.umDiaSo && <button type="button" className="redondo" aria-label={t.ajustes.mover(l.nome)} aria-haspopup="dialog" onClick={() => p.aoMover(l)}><CalendarDays aria-hidden="true" /></button>}
              <button type="button" className="redondo" aria-label={t.ajustes.remover(l.nome)} onClick={() => p.aoRemover(l)}><Trash2 aria-hidden="true" /></button>
            </span>
          </li>
        ))}
      </ol>
      <div className="dupla">
        <button type="button" className="botao neutro" aria-haspopup="dialog" onClick={p.aoAdicionar}><Plus aria-hidden="true" size={20} /> {t.ajustes.adicionar}</button>
        <button type="button" className="botao neutro" disabled={lugares.length < 3} onClick={p.aoOtimizar}><Route aria-hidden="true" size={20} /> {t.ajustes.otimizar}</button>
      </div>
      <button type="button" className="botao cheio" onClick={p.aoTerminar}>{t.ajustes.pronto}</button>
    </section>
  )
}
