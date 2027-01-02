import { BookOpen, ChevronRight, MapPinOff, PencilLine, Route, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { adicionar, diaCheio, moverParaDia, otimizarDia, remover, reordenar } from '../dominio/ajustes'
import { baralho } from '../dominio/baralho'
import { feriadosDaViagem } from '../dominio/contexto'
import { diasDaViagem } from '../dominio/datas'
import { ficaramDeFora, gerarRoteiro } from '../dominio/roteiro'
import { textoDoRoteiro } from '../dominio/textoDoRoteiro'
import type { Lugar, Viagem } from '../dominio/tipos'
import { dataCurta, hora } from '../idiomas/formatos'
import { guardarFotos } from '../servicos/semInternet'
import { Anotacoes } from './Anotacoes'
import { BomSaber } from './BomSaber'
import { useTextos } from './contexto'
import { Dia } from './Dia'
import { EditarDia } from './EditarDia'
import { Escolher } from './Escolher'
import { Capa } from './Foto'
import type { Local } from './navegacao'
import { VisaoGeral } from './VisaoGeral'

interface Props {
  viagem: Viagem
  doCatalogo: Lugar[]
  /** Todos os lugares da viagem, do catálogo e da fonte pública. */
  lugares: Lugar[]
  quantosMatches: number
  local: Local
  ir: (para: Local, trocar?: boolean) => void
  voltar: () => void
  aoMudar: (f: (v: Viagem) => Viagem) => void
  avisar: (texto: string, desfazer?: () => void) => void
  aoAbrir: (lugar: Lugar) => void
  aoDeslizar: () => void
}

export function TelaRoteiro({ viagem, doCatalogo, lugares, quantosMatches, local, ir, voltar, aoMudar, avisar, aoAbrir, aoDeslizar }: Props) {
  const { idioma, t } = useTextos()
  const { roteiro, inicio } = viagem
  const { painel } = local
  const [novidade, setNovidade] = useState('')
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
  }, [local.dia])

  useEffect(() => {
    const fotos = dias?.flat().flatMap((l) => l.fotos[0]?.url ?? []).filter((url) => url.startsWith('/'))
    if (fotos?.length) void guardarFotos(fotos)
  }, [dias])

  const abrirPainel = (p: NonNullable<Local['painel']>) => ir({ ...local, painel: p })
  const criar = () => aoMudar((v) => ({ ...v, roteiro: gerarRoteiro(v, doCatalogo, v.lugares) }))
  const editarViagem = <button type="button" className="redondo" aria-label={t.viagem.editar} aria-haspopup="dialog" onClick={() => abrirPainel({ tipo: 'editar' })}><SlidersHorizontal aria-hidden="true" size={20} /></button>

  const guia = viagem.destino.codigoPais === 'BR' && (
    <button type="button" className="parada guia" onClick={() => abrirPainel({ tipo: 'guia' })}>
      <BookOpen aria-hidden="true" /><span><strong>{t.brasil.guia}</strong><small>{t.brasil.guiaTexto}</small></span><ChevronRight aria-hidden="true" />
    </button>
  )

  if (!dias) {
    const vazio = lugares.length === 0
    return (
      <div className="roteiro">
        <div className="topo"><h1 tabIndex={-1}>{t.roteiro.titulo}</h1>{editarViagem}</div>
        <div className="recado">
          {vazio ? <MapPinOff aria-hidden="true" size={44} /> : <Route aria-hidden="true" size={44} strokeWidth={1.5} />}
          <h2>{vazio ? t.roteiro.nadaTitulo : t.roteiro.prontoTitulo}</h2>
          <p>{vazio ? t.roteiro.nadaTexto : t.roteiro.prontoTexto(quantosMatches, viagem.dias)}</p>
          {vazio
            ? <button type="button" className="botao cheio" onClick={aoDeslizar}>{t.matches.comecar}</button>
            : <button type="button" className="botao cheio" onClick={criar}>{t.roteiro.criar}</button>}
        </div>
        {guia}
      </div>
    )
  }

  const datas = diasDaViagem(inicio, dias.length)
  const aberto = local.dia !== undefined && dias[local.dia] ? local.dia : undefined
  const doDia = aberto === undefined ? [] : dias[aberto]!
  const fora = ficaramDeFora(viagem, lugares)
  const feriados = new Map(feriadosDaViagem(viagem.destino.codigoPais, inicio, dias.length).map((f) => [f.data, t.feriados[f.feriado]]))
  const feriado = aberto !== undefined && feriados.get(datas[aberto]!)
  const abrirDia = (dia?: number) => ir({ tela: 'roteiro', ...(dia !== undefined && { dia }) })
  const tituloDoDia = (d: number) => `${t.roteiro.dia(d + 1)} · ${dataCurta(datas[d]!, idioma)}`

  /** Faz um ajuste e oferece desfazer. */
  const ajustar = (f: (v: Viagem) => Viagem, texto: string) => {
    aoMudar(f)
    avisar(texto, () => aoMudar((v) => ({ ...v, roteiro })))
  }
  const copiar = async () => {
    const titulo = t.roteiro.resumo(dias.length, viagem.destino.nome)
    const texto = textoDoRoteiro(titulo, dias.map((ls, d) => ({ titulo: tituloDoDia(d), lugares: ls })), {
      hora: (m) => hora(m, idioma), vazio: t.roteiro.diaVazio, rodape: t.roteiro.estimativas,
    })
    try {
      await navigator.clipboard.writeText(texto)
      avisar(t.ajustes.copiado)
    } catch {
      avisar(t.ajustes.naoCopiou)
    }
  }
  const noRoteiro = new Set(roteiro!.dias.flatMap((d) => d.paradas.map((p) => p.lugarId)))
  const paraAdicionar = () => [...new Set([...fora, ...baralho(viagem, doCatalogo, viagem.lugares)])].filter((l) => !noRoteiro.has(l.id))
  const opcao = (l: Lugar, escolher: () => void) => (
    <li key={l.id} data-testid="opcao"><button type="button" className="parada" onClick={escolher}><span className="miniatura"><Capa lugar={l} /></span><strong>{l.nome}</strong></button></li>
  )
  const movido = painel?.tipo === 'mover' ? doDia.find((l) => l.id === painel.lugarId) : undefined

  return (
    <div className="roteiro">
      <div className="topo">
        <h1 tabIndex={-1}>{aberto === undefined ? t.roteiro.resumo(dias.length, viagem.destino.nome) : tituloDoDia(aberto)}</h1>
        {aberto === undefined ? editarViagem
          : !local.editando && <button type="button" className="redondo" aria-label={t.ajustes.editar} onClick={() => { setNovidade(''); ir({ ...local, editando: true }) }}><PencilLine aria-hidden="true" size={20} /></button>}
      </div>
      <div className="fichas" role="group" aria-label={t.roteiro.titulo}>
        {[undefined, ...dias.keys()].map((d) => (
          <button key={d ?? 'geral'} ref={d === aberto ? aberta : undefined} type="button" aria-pressed={d === aberto} onClick={() => d !== aberto && abrirDia(d)}>
            {d === undefined ? t.roteiro.visaoGeral : t.roteiro.dia(d + 1)}
          </button>
        ))}
      </div>
      {feriado && <p className="dica"><strong>{feriado}.</strong> {t.contexto.feriado}</p>}
      {aberto === undefined ? (
        <VisaoGeral
          dias={dias}
          datas={datas}
          feriados={feriados}
          fora={fora}
          aoAbrirDia={abrirDia}
          aoAbrir={aoAbrir}
          aoCopiar={() => void copiar()}
          aoRefazer={() => (roteiro!.ajustado ? abrirPainel({ tipo: 'refazer' }) : criar())}
        >
          {guia}
          <BomSaber viagem={viagem} />
          <Anotacoes viagem={viagem} aoMudar={aoMudar} />
        </VisaoGeral>
      ) : local.editando ? (
        <EditarDia
          lugares={doDia}
          cheio={diaCheio(viagem, aberto)}
          novidade={novidade}
          painelAberto={!!painel}
          umDiaSo={dias.length === 1}
          aoReordenar={(l, passo) => {
            const para = doDia.indexOf(l) + passo
            if (para < 0 || para >= doDia.length) return
            aoMudar((v) => reordenar(v, l.id, passo))
            setNovidade(t.ajustes.posicao(l.nome, para + 1, doDia.length))
          }}
          aoMover={(l) => abrirPainel({ tipo: 'mover', lugarId: l.id })}
          aoRemover={(l) => ajustar((v) => remover(v, l.id), t.ajustes.removida(l.nome))}
          aoAdicionar={() => abrirPainel({ tipo: 'adicionar' })}
          aoOtimizar={() => {
            if (otimizarDia(viagem, aberto, lugares) === viagem) avisar(t.ajustes.jaOtimizada)
            else ajustar((v) => otimizarDia(v, aberto, lugares), t.ajustes.otimizada)
          }}
          aoTerminar={voltar}
        />
      ) : <Dia key={aberto} dia={aberto} lugares={doDia} sugestoes={sugestoes} aoAbrir={aoAbrir} />}

      {painel?.tipo === 'refazer' && (
        <Escolher titulo={t.ajustes.refazerTitulo} aoFechar={voltar}>
          <p>{t.ajustes.refazerTexto}</p>
          <button type="button" className="botao neutro" onClick={voltar}>{t.ajustes.manter}</button>
          <button type="button" className="botao cheio" onClick={() => { criar(); voltar() }}>{t.ajustes.refazerMesmo}</button>
        </Escolher>
      )}
      {movido && (
        <Escolher titulo={t.ajustes.mover(movido.nome)} aoFechar={voltar}>
          <ul className="fora">
            {dias.map((ls, d) => d !== aberto && (
              <li key={d}>
                <button type="button" className="botao neutro" onClick={() => { ajustar((v) => moverParaDia(v, movido.id, d, lugares), t.ajustes.movida(movido.nome, d + 1)); voltar() }}>
                  {tituloDoDia(d)} · {t.roteiro.paradas(ls.length)}
                </button>
              </li>
            ))}
          </ul>
        </Escolher>
      )}
      {painel?.tipo === 'adicionar' && aberto !== undefined && (
        <Escolher titulo={t.ajustes.adicionar} aoFechar={voltar}>
          {paraAdicionar().length === 0 && <p>{t.ajustes.nadaParaAdicionar}</p>}
          <ul className="fora">
            {paraAdicionar().map((l) => opcao(l, () => { aoMudar((v) => adicionar(v, l.id, aberto, lugares)); setNovidade(t.ajustes.movida(l.nome, aberto + 1)); voltar() }))}
          </ul>
        </Escolher>
      )}
    </div>
  )
}
