import { Compass, Heart, Info, MapPinOff, PartyPopper, SlidersHorizontal, Undo2, WifiOff, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { Lugar, Viagem, Voto } from '../dominio/tipos'
import { Cartao } from './Cartao'
import { useTextos } from './contexto'
import { Capa } from './Foto'

export type Busca = 'buscando' | 'pronta' | 'falha'
interface Props {
  viagem: Viagem
  deck: Lugar[]
  /** Quantos lugares esta cidade tem, com ou sem voto. */
  total: number
  busca: Busca
  quantosMatches: number
  /** Falso quando há um painel por cima: o teclado é dele. */
  ativa: boolean
  aoVotar: (lugar: Lugar, valor: Voto['valor']) => void
  aoDesfazer: () => void
  aoDetalhar: (lugar: Lugar) => void
  aoTentar: () => void
  aoVerMatches: () => void
  aoPlanejar: () => void
  aoTrocarCidade: () => void
  aoEditar: () => void
}

function Recado({ icone, titulo, texto, children }: { icone: ReactNode; titulo: string; texto: string; children: ReactNode }) {
  return <div className="recado" role="status">{icone}<h2>{titulo}</h2><p>{texto}</p>{children}</div>
}

export function Deslizar(p: Props) {
  const { t } = useTextos()
  const { viagem, deck, busca, ativa, aoDesfazer, aoDetalhar } = p
  const topo = deck[0]
  const cidade = viagem.destino.nome
  const podeDesfazer = viagem.votos.length > 0
  const [saida, setSaida] = useState<{ lugar: Lugar; valor: Voto['valor']; dx: number }>()

  const votar = (valor: Voto['valor'], dx = 0) => {
    if (!topo) return
    setSaida({ lugar: topo, valor, dx })
    p.aoVotar(topo, valor)
  }

  useEffect(() => {
    if (!ativa) return
    const tecla = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight') votar('quero')
      else if (e.key === 'ArrowLeft') votar('passo')
      else if (e.key === 'Backspace' && podeDesfazer) aoDesfazer()
      else if (e.key === 'ArrowUp' && topo) aoDetalhar(topo)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  const tentar = <button type="button" className="botao cheio" onClick={p.aoTentar}>{t.comum.tentarDeNovo}</button>
  const outra = <button type="button" className="botao neutro" onClick={p.aoTrocarCidade}>{t.deslizar.outraCidade}</button>
  const ver = p.quantosMatches > 0 && <button type="button" className="botao cheio" onClick={p.aoVerMatches}>{t.deslizar.verMatches}</button>

  let meio: ReactNode
  if (topo) {
    meio = (
      <>
        {deck[1] && <div className="cartao atras" aria-hidden="true" key={deck[1].id}><Capa lugar={deck[1]} /></div>}
        <Cartao key={topo.id} lugar={topo} destino={viagem.destino} aoVotar={votar} />
      </>
    )
  } else if (busca === 'buscando') {
    meio = <div className="cartao buscando" role="status"><Compass aria-hidden="true" size={48} strokeWidth={1.5} /><p>{p.total ? t.deslizar.buscandoMais : t.deslizar.buscando(cidade)}</p></div>
  } else if (busca === 'falha') {
    meio = <Recado icone={<WifiOff aria-hidden="true" size={44} />} titulo={p.total ? t.deslizar.falhaMais : t.deslizar.falhaTitulo} texto={t.deslizar.falhaTexto}>{tentar}{ver}{outra}</Recado>
  } else if (p.total === 0) {
    meio = <Recado icone={<MapPinOff aria-hidden="true" size={44} />} titulo={t.deslizar.vaziaTitulo} texto={t.deslizar.vaziaTexto(cidade)}>{outra}</Recado>
  } else {
    meio = <Recado icone={<PartyPopper aria-hidden="true" size={44} />} titulo={t.deslizar.fimTitulo} texto={t.deslizar.fimTexto(p.quantosMatches)}><button type="button" className="botao cheio" onClick={p.aoPlanejar}>{t.matches.planejar}</button>{outra}</Recado>
  }

  return (
    <div className="deslizar">
      <div className="topo">
        <h1 tabIndex={-1}>{t.deslizar.titulo(cidade)}</h1>
        <button type="button" className="redondo" aria-label={t.viagem.editar} aria-haspopup="dialog" onClick={p.aoEditar}><SlidersHorizontal aria-hidden="true" size={20} /></button>
      </div>
      <p className="so-leitor">{t.deslizar.teclas}</p>
      <p className="so-leitor" aria-live="polite">{topo && t.deslizar.agora(topo.nome)}</p>
      <div className="pilha">
        {meio}
        {saida && (
          <div key={saida.lugar.id} className={`cartao saindo ${saida.valor}`} aria-hidden="true" style={{ '--de': `${saida.dx}px` } as React.CSSProperties} onAnimationEnd={() => setSaida(undefined)}>
            <Capa lugar={saida.lugar} />
          </div>
        )}
      </div>
      <div className="acoes">
        <button type="button" className="desfazer" aria-label={t.deslizar.desfazer} aria-disabled={!podeDesfazer} onClick={() => { if (podeDesfazer) { setSaida(undefined); aoDesfazer() } }}><Undo2 aria-hidden="true" /></button>
        <button type="button" className="passo" aria-label={t.deslizar.passo} aria-disabled={!topo} onClick={() => votar('passo')}><X aria-hidden="true" size={36} strokeWidth={3} /></button>
        <button type="button" className="quero" aria-label={t.deslizar.quero} aria-disabled={!topo} onClick={() => votar('quero')}><Heart aria-hidden="true" size={34} fill="currentColor" /></button>
        <button type="button" className="info" aria-label={t.deslizar.detalhes} aria-disabled={!topo} onClick={() => topo && aoDetalhar(topo)}><Info aria-hidden="true" /></button>
      </div>
    </div>
  )
}
