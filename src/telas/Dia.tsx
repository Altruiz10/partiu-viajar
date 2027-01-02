import { Car, Footprints, Navigation, Utensils } from 'lucide-react'
import { useMemo } from 'react'
import { agendaDoDia, DIA_LONGO } from '../dominio/horarios'
import { rotaDoDia } from '../dominio/rota'
import type { Lugar } from '../dominio/tipos'
import { distancia, hora } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { Capa } from './Foto'
import { corDoDia, Mapa } from './Mapa'

interface Props {
  /** A partir de 0. */
  dia: number
  lugares: Lugar[]
  sugestoes: Set<string>
  aoAbrir: (lugar: Lugar) => void
}

export function Dia({ dia, lugares, sugestoes, aoAbrir }: Props) {
  const { idioma, t } = useTextos()
  const itens = useMemo(() => agendaDoDia(lugares), [lugares])
  const trajetos = useMemo(() => [{ cor: corDoDia(dia), pontos: lugares.map((l, i) => ({ lat: l.lat, lng: l.lng, rotulo: String(i + 1) })) }], [dia, lugares])
  const partes = useMemo(() => rotaDoDia(lugares), [lugares])
  if (lugares.length === 0) return <p className="apoio">{t.roteiro.diaVazio}</p>
  return (
    <>
      <Mapa trajetos={trajetos} />
      <p className="apoio">{t.roteiro.estimativas}</p>
      {itens.at(-1)!.fim > DIA_LONGO && <p className="dica">{t.roteiro.longo}</p>}
      <ol className="agenda">
        {itens.map((item) => {
          const horario = `${hora(item.inicio, idioma)} – ${hora(item.fim, idioma)}`
          if (item.tipo === 'trecho') {
            const aPe = item.modo === 'aPe'
            return (
              <li key={`t${item.inicio}`} className="trecho">
                {aPe ? <Footprints aria-hidden="true" size={18} /> : <Car aria-hidden="true" size={18} />}
                {aPe ? t.roteiro.aPe(item.minutos) : t.roteiro.deCarro(item.minutos)} · {distancia(item.km, idioma)}
              </li>
            )
          }
          if (item.tipo === 'almoco') {
            return <li key="almoco" className="trecho almoco"><Utensils aria-hidden="true" size={18} /> {t.roteiro.almoco} · {horario}</li>
          }
          const { lugar } = item
          return (
            <li key={lugar.id} data-testid="parada">
              <button type="button" className="parada" onClick={() => aoAbrir(lugar)}>
                <span className="miniatura"><Capa lugar={lugar} /><b style={{ background: corDoDia(dia) }}>{lugares.indexOf(lugar) + 1}</b></span>
                <span>
                  <small>{horario}</small> <strong>{lugar.nome}</strong>
                  {sugestoes.has(lugar.id) && <em>{t.roteiro.sugestao}</em>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="rota">
        {partes.map((url, i) => (
          <a key={url} className="botao neutro" href={url} target="_blank" rel="noreferrer">
            <Navigation aria-hidden="true" size={18} />
            {lugares.length === 1 ? t.rota.abrirLugar : partes.length === 1 ? t.rota.abrir : t.rota.parte(i + 1, partes.length)}
          </a>
        ))}
        {partes.length > 1 && <p className="apoio">{t.rota.emendam}</p>}
      </div>
    </>
  )
}
