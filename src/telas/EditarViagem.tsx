import { Minus, Plus, X } from 'lucide-react'
import { useState } from 'react'
import type { Plano } from '../dominio/ajustes'
import { dataValida } from '../dominio/datas'
import { CATEGORIAS, COMPANHIAS, ORCAMENTOS, type Viagem } from '../dominio/tipos'
import { useTextos } from './contexto'
import { BotoesDeIdioma } from './Idioma'
import { Painel } from './Painel'

/** Datas e preferências (FR-020). Nada muda antes de "Salvar". */
export function EditarViagem({ viagem, aoSalvar, aoFechar }: { viagem: Viagem; aoSalvar: (p: Plano) => void; aoFechar: () => void }) {
  const { t } = useTextos()
  const [p, setP] = useState<Plano>(() => ({ inicio: viagem.inicio, dias: viagem.dias, companhia: viagem.companhia, interesses: viagem.interesses, orcamento: viagem.orcamento }))
  const mudar = (parte: Partial<Plano>) => setP((x) => ({ ...x, ...parte }))
  const falta = p.interesses.length === 0
  return (
    <Painel titulo={t.viagem.editar} classe="detalhes editar" aoFechar={aoFechar}>
      <header>
        <h2>{t.viagem.editar}</h2>
        <button type="button" className="redondo" aria-label={t.comum.fechar} onClick={aoFechar}><X aria-hidden="true" /></button>
      </header>
      <div className="corpo">
        <label className="linha-campo">{t.viagem.inicio}<input type="date" value={p.inicio} onChange={(e) => mudar({ inicio: e.target.value })} /></label>
        <div className="linha-campo" role="group" aria-label={t.viagem.dias}>
          <span>{t.viagem.dias}</span>
          <span className="passos">
            <button type="button" className="redondo" aria-label={t.viagem.menosDias} disabled={p.dias <= 1} onClick={() => mudar({ dias: p.dias - 1 })}><Minus aria-hidden="true" /></button>
            <output aria-live="polite">{p.dias}</output>
            <button type="button" className="redondo" aria-label={t.viagem.maisDias} disabled={p.dias >= 14} onClick={() => mudar({ dias: p.dias + 1 })}><Plus aria-hidden="true" /></button>
          </span>
        </div>
        <fieldset className="opcoes">
          <legend>{t.viagem.companhia}</legend>
          {COMPANHIAS.map((c) => <label key={c}><input type="radio" name="companhia" checked={p.companhia === c} onChange={() => mudar({ companhia: c })} />{t.companhias[c]}</label>)}
        </fieldset>
        <fieldset className="opcoes" aria-describedby="um-interesse">
          <legend>{t.viagem.interesses}</legend>
          {CATEGORIAS.map((c) => (
            <label key={c}>
              <input type="checkbox" checked={p.interesses.includes(c)} onChange={(e) => mudar({ interesses: CATEGORIAS.filter((x) => (x === c ? e.target.checked : p.interesses.includes(x))) })} />
              {t.categorias[c]}
            </label>
          ))}
          <p id="um-interesse" className="apoio" role="status">{falta && t.viagem.umInteresse}</p>
        </fieldset>
        <fieldset className="opcoes">
          <legend>{t.viagem.orcamento}</legend>
          {ORCAMENTOS.map((o) => <label key={o}><input type="radio" name="orcamento" checked={p.orcamento === o} onChange={() => mudar({ orcamento: o })} />{t.orcamentos[o]}</label>)}
        </fieldset>
        <p className="apoio">{t.viagem.valeDepois}</p>
        <div className="linha-campo"><span>{t.idioma}</span><BotoesDeIdioma /></div>
      </div>
      <footer className="um"><button type="button" className="botao cheio" disabled={falta || !dataValida(p.inicio)} onClick={() => aoSalvar(p)}>{t.viagem.salvar}</button></footer>
    </Painel>
  )
}
