import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { distanciaKm } from '../dominio/distancia'
import type { Destino, Lugar, Voto } from '../dominio/tipos'
import { distancia } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { SemFoto, useFotos } from './Foto'

/** Quanto arrastar, em pixels, para valer como voto. */
const LIMITE = 100
/** Até aqui é toque, não arrasto. */
const TREMOR = 8

export const Etiquetas = ({ lugar }: { lugar: Lugar }) => {
  const { t } = useTextos()
  return (
    <ul className="etiquetas">
      <li>{t.tipos[lugar.tipo]}</li>
      {lugar.categorias.map((c) => <li key={c}>{t.categorias[c]}</li>)}
      {lugar.preco !== undefined && <li>{t.precos[lugar.preco]}</li>}
    </ul>
  )
}

export function Cartao({ lugar, destino, aoVotar }: { lugar: Lugar; destino: Destino; aoVotar: (valor: Voto['valor'], dx: number) => void }) {
  const { idioma, t } = useTextos()
  const { fotos, falhou } = useFotos(lugar)
  const [indice, setIndice] = useState(0)
  const [dx, setDx] = useState(0)
  const inicio = useRef<{ x: number; arrastando: boolean } | null>(null)
  const foto = fotos[Math.min(indice, fotos.length - 1)]

  const mover = (e: PointerEvent<HTMLElement>) => {
    const i = inicio.current
    if (!i) return
    const d = e.clientX - i.x
    if (!i.arrastando && Math.abs(d) < TREMOR) return
    if (!i.arrastando) {
      i.arrastando = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    setDx(d)
  }
  const soltar = (e: PointerEvent<HTMLElement>) => {
    const i = inicio.current
    inicio.current = null
    if (!i?.arrastando) return
    const d = e.clientX - i.x
    setDx(0)
    if (e.type === 'pointerup' && Math.abs(d) >= LIMITE) aoVotar(d > 0 ? 'quero' : 'passo', d)
  }

  return (
    <article
      className={`cartao ${dx ? 'arrastando' : ''}`}
      data-testid="cartao"
      style={dx ? { transform: `translateX(${dx}px) rotate(${dx / 22}deg)` } : undefined}
      onPointerDown={(e) => { if (e.isPrimary && e.button === 0) inicio.current = { x: e.clientX, arrastando: false } }}
      onPointerMove={mover}
      onPointerUp={soltar}
      onPointerCancel={soltar}
    >
      {foto ? <img src={foto.url} alt="" draggable={false} onError={() => falhou(foto.url)} /> : <SemFoto lugar={lugar} />}
      {fotos.length > 1 && (
        <>
          <div className="marcadores" aria-hidden="true">{fotos.map((f) => <i key={f.url} className={f === foto ? 'atual' : ''} />)}</div>
          <button type="button" className="virar anterior" aria-label={t.deslizar.fotoAnterior} onClick={() => setIndice((n) => (Math.min(n, fotos.length - 1) + fotos.length - 1) % fotos.length)}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="virar proxima" aria-label={t.deslizar.proximaFoto} onClick={() => setIndice((n) => (Math.min(n, fotos.length - 1) + 1) % fotos.length)}><ChevronRight aria-hidden="true" /></button>
        </>
      )}
      <span className="carimbo sim" aria-hidden="true" style={{ opacity: Math.max(0, dx / LIMITE) }}>{t.deslizar.quero}</span>
      <span className="carimbo nao" aria-hidden="true" style={{ opacity: Math.max(0, -dx / LIMITE) }}>{t.deslizar.passo}</span>
      <div className="legenda">
        <h2>{lugar.nome}</h2>
        <p><MapPin aria-hidden="true" size={18} /> {t.deslizar.doCentro(distancia(distanciaKm(destino, lugar), idioma))}</p>
        <Etiquetas lugar={lugar} />
      </div>
    </article>
  )
}
