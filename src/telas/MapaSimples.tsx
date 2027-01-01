import { useTextos } from './contexto'
import type { Trajeto } from './Mapa'

const L = 360
const A = 220
const MARGEM = 26

/** Posição de uma parada em relação à outra, sem rede: norte em cima, na mesma escala nos dois sentidos (FR-019). */
export function MapaSimples({ trajetos }: { trajetos: Trajeto[] }) {
  const { t } = useTextos()
  const todos = trajetos.flatMap((x) => x.pontos)
  const [lats, lngs] = [todos.map((p) => p.lat), todos.map((p) => p.lng)]
  const [norte, sul, leste, oeste] = [Math.max(...lats), Math.min(...lats), Math.max(...lngs), Math.min(...lngs)]
  // Um grau de longitude encolhe longe do equador.
  const encolhe = Math.cos((((norte + sul) / 2) * Math.PI) / 180)
  const escala = Math.min((L - 2 * MARGEM) / Math.max((leste - oeste) * encolhe, 1e-5), (A - 2 * MARGEM) / Math.max(norte - sul, 1e-5))
  const x = (lng: number) => L / 2 + (lng - (leste + oeste) / 2) * encolhe * escala
  const y = (lat: number) => A / 2 - (lat - (norte + sul) / 2) * escala
  return (
    <figure className="mapa-simples" data-testid="mapa-simples">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={t.roteiro.mapa}>
        {trajetos.map(({ cor, pontos }, i) => (
          <g key={i}>
            <polyline points={pontos.map((p) => `${x(p.lng)},${y(p.lat)}`).join(' ')} fill="none" stroke={cor} strokeWidth="3" strokeDasharray="6 5" />
            {pontos.map((p, j) => (
              <g key={j} transform={`translate(${x(p.lng)} ${y(p.lat)})`}>
                <circle r="13" fill={cor} stroke="#fff" strokeWidth="2" />
                <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="13" fontWeight="700">{p.rotulo}</text>
              </g>
            ))}
          </g>
        ))}
      </svg>
      <figcaption className="apoio">{t.roteiro.semMapa}</figcaption>
    </figure>
  )
}
