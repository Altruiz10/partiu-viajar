import { Trash2 } from 'lucide-react'
import type { Viagem } from '../dominio/tipos'
import { dataCurta } from '../idiomas/formatos'
import { useTextos } from './contexto'

/** As viagens guardadas no aparelho (FR-026). */
export function Viagens({ viagens, aoAbrir, aoExcluir }: { viagens: Viagem[]; aoAbrir: (v: Viagem) => void; aoExcluir: (v: Viagem) => void }) {
  const { idioma, t } = useTextos()
  if (viagens.length === 0) return null
  return (
    <section className="atalhos viagens">
      <h2>{t.viagem.minhas}</h2>
      <ul>
        {viagens.map((v) => (
          <li key={v.id} data-testid="viagem">
            <button type="button" onClick={() => aoAbrir(v)}>
              <strong>{v.destino.nome}</strong> <small>{t.viagem.resumo(dataCurta(v.inicio, idioma), v.dias, v.votos.filter((x) => x.valor === 'quero').length)}</small>
            </button>
            <button type="button" className="redondo" aria-label={t.viagem.excluir(v.destino.nome)} onClick={() => aoExcluir(v)}><Trash2 aria-hidden="true" size={20} /></button>
          </li>
        ))}
      </ul>
    </section>
  )
}
