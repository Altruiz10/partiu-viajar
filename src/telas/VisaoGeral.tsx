import { ChevronRight, CircleAlert, Copy, RefreshCw } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { deslocamento } from '../dominio/distancia'
import { CATEGORIAS, type Data, type Lugar } from '../dominio/tipos'
import { dataCurta, distancia } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { Capa } from './Foto'
import { corDoDia, Mapa } from './Mapa'

interface Props {
  dias: Lugar[][]
  datas: Data[]
  /** Nome do feriado, por data. */
  feriados: Map<Data, string>
  fora: Lugar[]
  aoAbrirDia: (dia: number) => void
  aoAbrir: (lugar: Lugar) => void
  aoCopiar: () => void
  aoRefazer: () => void
  children: ReactNode
}

export function VisaoGeral({ dias, datas, feriados, fora, aoAbrirDia, aoAbrir, aoCopiar, aoRefazer, children }: Props) {
  const { idioma, t } = useTextos()
  const trajetos = useMemo(() => dias.map((ls, i) => ({ cor: corDoDia(i), pontos: ls.map((l) => ({ lat: l.lat, lng: l.lng, rotulo: String(i + 1) })) })), [dias])
  const todos = dias.flat()
  const km = dias.reduce((soma, ls) => soma + ls.slice(1).reduce((s, l, i) => s + deslocamento(ls[i]!, l).km, 0), 0)
  return (
    <>
      {fora.length > 0 && (
        <p className="dica alerta"><CircleAlert aria-hidden="true" size={20} /><span><strong>{t.roteiro.fora(fora.length)}</strong> <span>{t.roteiro.foraOnde}</span></span></p>
      )}
      <Mapa trajetos={trajetos} />
      <div className="resumo">
        <p><strong>{t.roteiro.paradas(todos.length)}</strong> <span>{t.roteiro.noTotal(distancia(km, idioma))}</span></p>
        <ul className="etiquetas claras">
          {CATEGORIAS.map((c) => [c, todos.filter((l) => l.categorias.includes(c)).length] as const).filter(([, n]) => n > 0).map(([c, n]) => <li key={c}>{t.categorias[c]} {n}</li>)}
        </ul>
      </div>
      <ul className="dias">
        {dias.map((ls, i) => (
          <li key={i} data-testid="dia">
            <button type="button" onClick={() => aoAbrirDia(i)}>
              <b style={{ background: corDoDia(i) }} aria-hidden="true">{i + 1}</b>
              <span>
                <strong>{t.roteiro.dia(i + 1)}</strong> <small>{dataCurta(datas[i]!, idioma)}</small>{feriados.has(datas[i]!) && <em>{feriados.get(datas[i]!)}</em>}
                <span>{ls.map((l) => l.nome).join(' · ') || t.roteiro.diaVazio}</span>
              </span>
              <ChevronRight aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {fora.length > 0 && (
        <section>
          <h2>{t.roteiro.foraTitulo}</h2>
          <ul className="fora">
            {fora.map((l) => (
              <li key={l.id} data-testid="fora">
                <button type="button" className="parada" onClick={() => aoAbrir(l)}><span className="miniatura"><Capa lugar={l} /></span><strong>{l.nome}</strong></button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button type="button" className="botao neutro" onClick={aoCopiar}><Copy aria-hidden="true" size={18} /> {t.ajustes.copiar}</button>
      {children}
      <button type="button" className="botao neutro" onClick={aoRefazer}><RefreshCw aria-hidden="true" size={18} /> {t.roteiro.refazer}</button>
    </>
  )
}
