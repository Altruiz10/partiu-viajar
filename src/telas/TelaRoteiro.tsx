import { MapPinOff, Route } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { diasDaViagem } from '../dominio/datas'
import { ficaramDeFora } from '../dominio/roteiro'
import type { Lugar, Viagem } from '../dominio/tipos'
import { dataCurta } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { Dia } from './Dia'
import { VisaoGeral } from './VisaoGeral'

interface Props {
  viagem: Viagem
  /** Todos os lugares da viagem, do catálogo e da fonte pública. */
  lugares: Lugar[]
  quantosMatches: number
  dia?: number
  aoCriar: () => void
  aoAbrirDia: (dia?: number) => void
  aoAbrir: (lugar: Lugar) => void
  aoDeslizar: () => void
}

export function TelaRoteiro({ viagem, lugares, quantosMatches, dia, aoCriar, aoAbrirDia, aoAbrir, aoDeslizar }: Props) {
  const { idioma, t } = useTextos()
  const { roteiro, inicio } = viagem
  const dias = useMemo(() => {
    const porId = new Map(lugares.map((l) => [l.id, l]))
    return roteiro?.dias.map((d) => d.paradas.flatMap((p) => porId.get(p.lugarId) ?? []))
  }, [roteiro, lugares])
  // Sugestão que a pessoa depois quis deixa de ser mostrada como sugestão.
  const sugestoes = useMemo(() => {
    const quero = new Set(viagem.votos.filter((v) => v.valor === 'quero').map((v) => v.lugarId))
    return new Set(roteiro?.dias.flatMap((d) => d.paradas).filter((p) => p.origem === 'sugestao' && !quero.has(p.lugarId)).map((p) => p.lugarId))
  }, [roteiro, viagem.votos])

  const aberta = useRef<HTMLButtonElement>(null)
  // Com chaves de propósito: em navegador novo scrollIntoView devolve uma promessa, e o React a tomaria por limpeza.
  useEffect(() => {
    aberta.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [dia])

  if (!dias) {
    const vazio = lugares.length === 0
    return (
      <div className="roteiro">
        <h1 tabIndex={-1}>{t.roteiro.titulo}</h1>
        <div className="recado">
          {vazio ? <MapPinOff aria-hidden="true" size={44} /> : <Route aria-hidden="true" size={44} strokeWidth={1.5} />}
          <h2>{vazio ? t.roteiro.nadaTitulo : t.roteiro.prontoTitulo}</h2>
          <p>{vazio ? t.roteiro.nadaTexto : t.roteiro.prontoTexto(quantosMatches, viagem.dias)}</p>
          {vazio
            ? <button type="button" className="botao cheio" onClick={aoDeslizar}>{t.matches.comecar}</button>
            : <button type="button" className="botao cheio" onClick={aoCriar}>{t.roteiro.criar}</button>}
        </div>
      </div>
    )
  }

  const datas = diasDaViagem(inicio, dias.length)
  const aberto = dia !== undefined && dias[dia] ? dia : undefined
  return (
    <div className="roteiro">
      <h1 tabIndex={-1}>{aberto === undefined ? t.roteiro.resumo(dias.length, viagem.destino.nome) : `${t.roteiro.dia(aberto + 1)} · ${dataCurta(datas[aberto]!, idioma)}`}</h1>
      <div className="fichas" role="group" aria-label={t.roteiro.titulo}>
        {[undefined, ...dias.keys()].map((d) => (
          <button key={d ?? 'geral'} ref={d === aberto ? aberta : undefined} type="button" aria-pressed={d === aberto} onClick={() => d !== aberto && aoAbrirDia(d)}>
            {d === undefined ? t.roteiro.visaoGeral : t.roteiro.dia(d + 1)}
          </button>
        ))}
      </div>
      {aberto === undefined
        ? <VisaoGeral dias={dias} datas={datas} fora={ficaramDeFora(viagem, lugares)} aoAbrirDia={aoAbrirDia} aoAbrir={aoAbrir} aoRefazer={aoCriar} />
        : <Dia key={aberto} dia={aberto} lugares={dias[aberto]!} sugestoes={sugestoes} aoAbrir={aoAbrir} />}
    </div>
  )
}
