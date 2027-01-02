import { CalendarHeart, CloudSun, Sun } from 'lucide-react'
import { climaDaViagem } from '../dados/clima'
import { feriadosDaViagem, luzDoDia } from '../dominio/contexto'
import type { Viagem } from '../dominio/tipos'
import { dataCurta, duracao, nomeDoMes } from '../idiomas/formatos'
import { useTextos } from './contexto'

/** Luz do dia em qualquer destino; clima e feriados só onde há dado conferido (FR-024). */
export function BomSaber({ viagem }: { viagem: Viagem }) {
  const { idioma, t } = useTextos()
  const { destino, inicio, dias } = viagem
  const clima = climaDaViagem(destino.idGeonames, inicio, dias)
  const luz = Math.round(luzDoDia(destino.lat, inicio) / 5) * 5
  return (
    <section className="bom-saber">
      <h2>{t.contexto.titulo}</h2>
      <ul>
        <li><Sun aria-hidden="true" /> <span>{t.contexto.luz(duracao(luz, idioma))}</span></li>
        {clima?.meses.map((m) => (
          <li key={m.mes}><CloudSun aria-hidden="true" /> <span>{t.contexto.clima(nomeDoMes(m.mes, idioma), m.min, m.max)}, {t.contexto.chuva(m.diasDeChuva)}</span></li>
        ))}
        {feriadosDaViagem(destino.codigoPais, inicio, dias).map((f) => (
          <li key={f.data}><CalendarHeart aria-hidden="true" /> <span><strong>{dataCurta(f.data, idioma)}: {t.feriados[f.feriado]}.</strong> {t.contexto.feriado}</span></li>
        ))}
      </ul>
      {clima && <p className="apoio"><a href={clima.fonte} target="_blank" rel="noreferrer">{t.contexto.fonteClima(clima.orgao, clima.periodo)}</a></p>}
    </section>
  )
}
