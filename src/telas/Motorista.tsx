import { Volume2 } from 'lucide-react'
import { useEffect } from 'react'
import { FRASES } from '../dados/frases'
import type { Lugar } from '../dominio/tipos'
import { calar, falar, useTemVoz } from '../servicos/voz'
import { useTextos } from './contexto'
import { Escolher } from './Escolher'

/** O nome em português, grande, para o motorista ler; frases com tradução para quem viaja (FR-035). */
export function Motorista({ lugar, aoFechar }: { lugar: Lugar; aoFechar: () => void }) {
  const { idioma, t } = useTextos()
  const temVoz = useTemVoz()
  useEffect(() => calar, [])
  const nome = lugar.nomePt ?? lugar.nome
  const ouvir = (texto: string) => temVoz && (
    <button type="button" className="redondo" aria-label={t.brasil.ouvir(texto)} onClick={() => falar(texto)}><Volume2 aria-hidden="true" /></button>
  )
  return (
    <Escolher titulo={t.brasil.motorista} aoFechar={aoFechar}>
      <div className="destino"><p lang="pt-BR">{nome}</p>{ouvir(nome)}</div>
      <ul className="frases">
        {FRASES.map((f) => (
          <li key={f.pt}>
            <span><strong lang="pt-BR">{f.pt}</strong>{idioma !== 'pt' && <small>{f[idioma]}</small>}</span>
            {ouvir(f.pt)}
          </li>
        ))}
      </ul>
      {!temVoz && <p className="apoio">{t.brasil.semVoz}</p>}
    </Escolher>
  )
}
