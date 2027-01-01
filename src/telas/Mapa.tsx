import type { LayerGroup, Map as MapaLeaflet } from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import type { Ponto } from '../dominio/distancia'
import { useTextos } from './contexto'
import { MapaSimples } from './MapaSimples'

/** Um caminho com marcas numeradas: um dia, ou cada dia na visão geral. */
export interface Trajeto {
  cor: string
  pontos: (Ponto & { rotulo: string })[]
}

/** Cores de cada dia, todas com contraste AA para texto branco. O número também identifica o dia. */
const CORES = ['#c9104f', '#1d5fbf', '#0b7a4b', '#8a4b00', '#6b3fb5', '#00707a', '#a3281b']
export const corDoDia = (dia: number) => CORES[dia % CORES.length]!

export function Mapa({ trajetos }: { trajetos: Trajeto[] }) {
  const { t } = useTextos()
  const caixa = useRef<HTMLDivElement>(null)
  const [semMapa, setSemMapa] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const desenho = useRef<{ L: typeof import('leaflet'); mapa: MapaLeaflet; camada: LayerGroup } | null>(null)
  const [pronto, setPronto] = useState(0)

  useEffect(() => {
    if (semMapa) return
    let vale = true
    let mapa: MapaLeaflet | undefined
    void Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([modulo]) => {
      if (!vale || !caixa.current) return
      const L = modulo.default
      mapa = L.map(caixa.current, { scrollWheelZoom: false, attributionControl: false })
      // O crédito é exigido pelo OpenStreetMap e fica sempre visível.
      L.control.attribution({ prefix: false }).addTo(mapa)
      let chegou = false
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      })
        .on('tileload', () => { chegou = true })
        .on('tileerror', () => { if (vale && !chegou) setSemMapa(true) })
        .addTo(mapa)
      desenho.current = { L, mapa, camada: L.layerGroup().addTo(mapa) }
      setPronto((n) => n + 1)
    }).catch(() => vale && setSemMapa(true))
    return () => {
      vale = false
      desenho.current = null
      mapa?.remove()
    }
  }, [semMapa, tentativa])

  useEffect(() => {
    if (!desenho.current) return
    const { L, mapa, camada } = desenho.current
    camada.clearLayers()
    for (const { cor, pontos } of trajetos) {
      L.polyline(pontos, { color: cor, weight: 4, opacity: 0.75, interactive: false }).addTo(camada)
      for (const p of pontos) {
        const marca = document.createElement('span')
        marca.textContent = p.rotulo
        marca.style.background = cor
        L.marker(p, { icon: L.divIcon({ html: marca, className: 'marca-mapa', iconSize: [28, 28] }), interactive: false, keyboard: false }).addTo(camada)
      }
    }
    const todos = trajetos.flatMap((x) => x.pontos)
    if (todos.length > 0) mapa.fitBounds(L.latLngBounds(todos), { padding: [28, 28], maxZoom: 16, animate: false })
  }, [trajetos, pronto])

  // Quando a rede volta, tenta o mapa de verdade outra vez.
  useEffect(() => {
    const voltou = () => {
      setSemMapa(false)
      setTentativa((n) => n + 1)
    }
    window.addEventListener('online', voltou)
    return () => window.removeEventListener('online', voltou)
  }, [])

  if (trajetos.every((x) => x.pontos.length === 0)) return null
  return semMapa ? <MapaSimples trajetos={trajetos} /> : <div className="mapa" ref={caixa} role="region" aria-label={t.roteiro.mapa} />
}
