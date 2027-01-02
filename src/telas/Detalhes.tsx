import { Car, Heart, X } from 'lucide-react'
import type { Destino, Foto, Lugar, Voto } from '../dominio/tipos'
import { duracao } from '../idiomas/formatos'
import { Etiquetas } from './Cartao'
import { useTextos } from './contexto'
import { SemFoto, useFotos } from './Foto'
import { Painel } from './Painel'

const Link = ({ para, children }: { para: string; children: string }) => <a href={para} target="_blank" rel="noreferrer">{children}</a>

function Credito({ foto }: { foto: Foto }) {
  const { t } = useTextos()
  const licenca = foto.licenca ?? t.detalhes.licencaNaPagina
  return (
    <>{foto.autor ?? t.detalhes.autorNaPagina}, {foto.licencaUrl ? <Link para={foto.licencaUrl}>{licenca}</Link> : licenca}, <Link para={foto.pagina}>Wikimedia Commons</Link></>
  )
}

interface Props {
  lugar: Lugar
  destino: Destino
  /** Ausente quando o lugar já tem voto. */
  aoVotar?: (valor: Voto['valor']) => void
  /** Só em viagem no Brasil. */
  aoMostrar?: () => void
  aoFechar: () => void
}

export function Detalhes({ lugar, destino, aoVotar, aoMostrar, aoFechar }: Props) {
  const { idioma, t } = useTextos()
  const { fotos, falhou } = useFotos(lugar)
  return (
    <Painel titulo={lugar.nome} classe="detalhes" aoFechar={aoFechar}>
      <header>
        <h2>{lugar.nome}</h2>
        <button type="button" className="redondo" aria-label={t.comum.fechar} onClick={aoFechar}><X aria-hidden="true" /></button>
      </header>
      <div className="corpo" tabIndex={0} role="group" aria-label={lugar.nome}>
        <div className="fotos" tabIndex={0} role="group" aria-label={t.detalhes.fotos}>
          {fotos.length === 0 ? <SemFoto lugar={lugar} /> : fotos.map((f, i) => <img key={f.url} src={f.url} alt={`${lugar.nome}, ${i + 1}`} onError={() => falhou(f.url)} />)}
        </div>
        <Etiquetas lugar={lugar} />
        <p>{lugar.descricao ?? t.detalhes.descricaoPeloTipo(t.tipos[lugar.tipo], destino.nome)}</p>
        {lugar.dica && <p className="dica"><strong>{t.detalhes.dica}:</strong> {lugar.dica}</p>}
        {aoMostrar && <button type="button" className="botao neutro" onClick={aoMostrar}><Car aria-hidden="true" size={20} /> {t.brasil.motorista}</button>}
        <dl>
          <div><dt>{t.detalhes.preco}</dt><dd>{lugar.preco === undefined ? t.precoNaoInformado : t.precos[lugar.preco]}</dd></div>
          <div><dt>{t.detalhes.visita}</dt><dd>{duracao(lugar.duracaoMin, idioma)} <small>({t.detalhes.estimativa})</small></dd></div>
        </dl>
        <p className="apoio">{t.detalhes.confirmar}</p>
        <div className="apoio creditos">
          {lugar.origem === 'wikidata' && lugar.descricao && (
            <p>
              {t.detalhes.texto} {lugar.paginaTexto && <><Link para={lugar.paginaTexto}>Wikipedia</Link> (CC BY-SA 4.0), </>}
              <Link para={`https://www.wikidata.org/wiki/${lugar.id}`}>Wikidata</Link>
            </p>
          )}
          {lugar.fotos.map((f, i) => <p key={f.url}>{t.detalhes.foto(i + 1)} <Credito foto={f} /></p>)}
        </div>
      </div>
      {aoVotar && (
        <footer>
          <button type="button" className="botao neutro" onClick={() => aoVotar('passo')}><X aria-hidden="true" size={20} /> {t.deslizar.passo}</button>
          <button type="button" className="botao cheio" onClick={() => aoVotar('quero')}><Heart aria-hidden="true" size={20} /> {t.deslizar.quero}</button>
        </footer>
      )}
    </Painel>
  )
}
