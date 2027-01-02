import { Heart, X } from 'lucide-react'
import type { Lugar } from '../dominio/tipos'
import { useTextos } from './contexto'
import { Capa } from './Foto'

interface Props {
  cidade?: string
  lugares: Lugar[]
  aoAbrir: (lugar: Lugar) => void
  aoDesfazer: (lugar: Lugar) => void
  aoDeslizar: () => void
  aoPlanejar: () => void
}

export function Matches({ cidade, lugares, aoAbrir, aoDesfazer, aoDeslizar, aoPlanejar }: Props) {
  const { t } = useTextos()
  return (
    <div className="matches">
      <h1 tabIndex={-1}>{t.matches.titulo}</h1>
      {cidade && <p className="apoio">{cidade}</p>}
      {lugares.length === 0 ? (
        <div className="recado">
          <Heart aria-hidden="true" size={44} strokeWidth={1.5} />
          <p>{t.matches.vazio}</p>
          <button type="button" className="botao cheio" onClick={aoDeslizar}>{t.matches.comecar}</button>
        </div>
      ) : (
        <>
        <ul className="grade">
          {lugares.map((l) => (
            <li key={l.id} className="atalho" data-testid="match">
              <button type="button" className="abrir" onClick={() => aoAbrir(l)}>
                <Capa lugar={l} />
                <strong>{l.nome}</strong>
              </button>
              <button type="button" className="tirar" aria-label={t.matches.desfazer(l.nome)} onClick={() => aoDesfazer(l)}><X aria-hidden="true" size={20} /></button>
            </li>
          ))}
        </ul>
        <button type="button" className="botao cheio" onClick={aoPlanejar}>{t.matches.planejar}</button>
        </>
      )}
    </div>
  )
}
