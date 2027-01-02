import type { Foto } from '../dominio/tipos'
import { useTextos } from './contexto'

export const Link = ({ para, children }: { para: string; children: string }) => <a href={para} target="_blank" rel="noreferrer">{children}</a>

/** Autor, licença e página de uma foto. Sem autor ou licença, aponta a página onde eles estão (FR-040). */
export function Credito({ foto }: { foto: Foto }) {
  const { t } = useTextos()
  const licenca = foto.licenca ?? t.detalhes.licencaNaPagina
  return (
    <>{foto.autor ?? t.detalhes.autorNaPagina}, {foto.licencaUrl ? <Link para={foto.licencaUrl}>{licenca}</Link> : licenca}, <Link para={foto.pagina}>Wikimedia Commons</Link></>
  )
}
