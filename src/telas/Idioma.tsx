import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { IDIOMAS, type Idioma } from '../dominio/tipos'
import { LOCAL } from '../idiomas/formatos'
import { guardarIdioma, lerIdioma } from '../servicos/idioma'
import { ContextoDeIdioma, ContextoDeTroca, useTextos, useTrocarIdioma } from './contexto'

/** Cada idioma com o próprio nome: quem não lê a tela atual reconhece o seu. */
const NOMES: Record<Idioma, string> = { en: 'English', pt: 'Português', es: 'Español' }

export function ProvedorDeIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState(lerIdioma)
  // O leitor de tela escolhe a voz pelo idioma da página.
  useEffect(() => {
    document.documentElement.lang = LOCAL[idioma]
  }, [idioma])
  const trocar = useCallback((novo: Idioma) => {
    guardarIdioma(novo)
    setIdioma(novo)
  }, [])
  return <ContextoDeTroca value={trocar}><ContextoDeIdioma value={idioma}>{children}</ContextoDeIdioma></ContextoDeTroca>
}

/** Os botões EN, PT e ES (FR-028). */
export function BotoesDeIdioma() {
  const { idioma, t } = useTextos()
  const trocar = useTrocarIdioma()
  return (
    <div className="idiomas" role="group" aria-label={t.idioma}>
      {IDIOMAS.map((i) => (
        <button key={i} type="button" lang={LOCAL[i]} aria-pressed={i === idioma} aria-label={`${i.toUpperCase()}, ${NOMES[i]}`} onClick={() => trocar(i)}>{i.toUpperCase()}</button>
      ))}
    </div>
  )
}
