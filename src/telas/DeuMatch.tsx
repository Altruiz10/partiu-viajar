import type { Lugar } from '../dominio/tipos'
import { useTextos } from './contexto'
import { Capa } from './Foto'
import { Painel } from './Painel'

export function DeuMatch({ lugar, aoContinuar, aoVerMatches }: { lugar: Lugar; aoContinuar: () => void; aoVerMatches: () => void }) {
  const { t } = useTextos()
  return (
    <Painel titulo={t.match.titulo} classe="deu-match" aoFechar={aoContinuar}>
      <Capa lugar={lugar} />
      <div className="festa">
        <h2>{t.match.titulo}</h2>
        <p>{t.match.texto(lugar.nome)}</p>
        <button type="button" className="botao claro" onClick={aoContinuar}>{t.match.continuar}</button>
        <button type="button" className="botao vazado" onClick={aoVerMatches}>{t.deslizar.verMatches}</button>
      </div>
    </Painel>
  )
}
