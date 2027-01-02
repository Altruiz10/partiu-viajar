import { Phone } from 'lucide-react'
import { EMERGENCIA, GUIA } from '../dados/guiaBrasil'
import { dataInteira } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { Escolher } from './Escolher'

function Fontes({ de }: { de: Pick<typeof EMERGENCIA, 'fontes' | 'conferidoEm'> }) {
  const { idioma, t } = useTextos()
  return (
    <p className="apoio">
      {t.brasil.fontes} {de.fontes.map((f, i) => <span key={f.url}>{i > 0 && ', '}<a href={f.url} target="_blank" rel="noreferrer">{f.nome}</a></span>)}. {t.brasil.conferido(dataInteira(de.conferidoEm, idioma))}
    </p>
  )
}

/** "Antes de viajar" (FR-032 e FR-033). Os textos vêm com o app e abrem sem internet. */
export function GuiaBrasil({ aoFechar }: { aoFechar: () => void }) {
  const { idioma, t } = useTextos()
  return (
    <Escolher titulo={t.brasil.guia} aoFechar={aoFechar}>
      <section className="assunto" aria-labelledby="g-emergencia">
        <h3 id="g-emergencia">{t.brasil.emergencia}</h3>
        <ul className="telefones">
          {EMERGENCIA.telefones.map((f) => <li key={f.numero}><a href={`tel:${f.numero}`}><Phone aria-hidden="true" size={18} /><strong>{f.numero}</strong> <span>{f.nome[idioma]}</span></a></li>)}
        </ul>
        <p>{EMERGENCIA.turista[idioma]}</p>
        <Fontes de={EMERGENCIA} />
      </section>
      {GUIA.map((a) => (
        <section key={a.id} className="assunto" aria-labelledby={`g-${a.id}`}>
          <h3 id={`g-${a.id}`}>{a.textos[idioma].titulo}</h3>
          <ul className="pontos">{a.textos[idioma].itens.map((i) => <li key={i}>{i}</li>)}</ul>
          <Fontes de={a} />
        </section>
      ))}
      <p className="dica">{t.brasil.confirme}</p>
    </Escolher>
  )
}
