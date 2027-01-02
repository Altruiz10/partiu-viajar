import { X } from 'lucide-react'
import { useState } from 'react'
import type { Viagem } from '../dominio/tipos'
import { useTextos } from './contexto'

/** Nota livre e lista de tarefas. O texto é da pessoa: nunca é traduzido (FR-024, FR-030). */
export function Anotacoes({ viagem, aoMudar }: { viagem: Viagem; aoMudar: (f: (v: Viagem) => Viagem) => void }) {
  const { t } = useTextos()
  const [novo, setNovo] = useState('')
  const mudarTarefas = (f: (l: Viagem['tarefas']) => Viagem['tarefas']) => aoMudar((v) => ({ ...v, tarefas: f(v.tarefas) }))
  return (
    <section className="anotacoes">
      <label>
        <h2>{t.contexto.nota}</h2>
        <textarea rows={3} aria-label={t.contexto.nota} placeholder={t.contexto.notaDica} value={viagem.nota} onChange={(e) => { const nota = e.target.value; aoMudar((v) => ({ ...v, nota })) }} />
      </label>
      <h2>{t.contexto.tarefas}</h2>
      <ul>
        {viagem.tarefas.map((tarefa, i) => (
          <li key={i}>
            <label><input type="checkbox" checked={tarefa.feita} onChange={(e) => { const feita = e.target.checked; mudarTarefas((l) => l.map((x, j) => (j === i ? { ...x, feita } : x))) }} /><span>{tarefa.texto}</span></label>
            <button type="button" className="redondo" aria-label={t.contexto.remover(tarefa.texto)} onClick={() => mudarTarefas((l) => l.filter((_, j) => j !== i))}><X aria-hidden="true" size={20} /></button>
          </li>
        ))}
      </ul>
      <form onSubmit={(e) => {
        e.preventDefault()
        const texto = novo.trim()
        if (!texto) return
        mudarTarefas((l) => [...l, { texto, feita: false }])
        setNovo('')
      }}>
        <input aria-label={t.contexto.nova} placeholder={t.contexto.nova} value={novo} onChange={(e) => setNovo(e.target.value)} />
        <button type="submit" className="botao neutro">{t.contexto.incluir}</button>
      </form>
    </section>
  )
}
