import { ArrowRight, ChevronDown } from 'lucide-react'
import { CIDADES_DO_CATALOGO, lugaresDoCatalogo, type CidadeDoCatalogo } from '../dados/catalogo'
import type { Destino, Viagem } from '../dominio/tipos'
import { useTextos } from './contexto'
import { Capa } from './Foto'
import { Marca } from './Icone'
import { BotoesDeIdioma } from './Idioma'
import { Instalar } from './Instalar'
import type { Escolha } from './Lista'
import type { Passo } from './navegacao'
import { Viagens } from './Viagens'

interface Props {
  escolha: Escolha
  atual?: Viagem
  viagens: Viagem[]
  aoAbrirViagem: (v: Viagem) => void
  aoExcluir: (v: Viagem) => void
  aoAbrirLista: (passo: Passo) => void
  aoPartir: (destino: Destino) => void
  aoContinuar: () => void
  aoInstalar: () => void
  aoVerCreditos: () => void
}

export function Inicio({ escolha, atual, viagens, aoAbrirViagem, aoExcluir, aoAbrirLista, aoPartir, aoContinuar, aoInstalar, aoVerCreditos }: Props) {
  const { idioma, t } = useTextos()
  const destino = (c: CidadeDoCatalogo): Destino => ({
    idGeonames: c.idGeonames, nome: c.nome[idioma], estado: c.estado[idioma], pais: c.pais[idioma], codigoPais: c.codigoPais, lat: c.lat, lng: c.lng,
  })
  const campos: { passo: Passo; rotulo: string; valor: string; livre: boolean }[] = [
    { passo: 'pais', rotulo: t.inicio.pais, valor: escolha.pais?.nome ?? t.inicio.escolherPais, livre: true },
    { passo: 'estado', rotulo: t.inicio.estado, valor: escolha.estado?.nome ?? t.inicio.escolherEstado, livre: !!escolha.pais },
    { passo: 'cidade', rotulo: t.inicio.cidade, valor: t.inicio.escolherCidade, livre: !!escolha.estado },
  ]
  return (
    <div className="inicio">
      <section className="chamada">
        <div className="topo"><p className="nome"><Marca /> {t.app}</p><BotoesDeIdioma /></div>
        <h1 tabIndex={-1}>{t.inicio.chamada}</h1>
        {campos.map((c) => (
          <button key={c.passo} type="button" className="campo" disabled={!c.livre} aria-haspopup="dialog" onClick={() => aoAbrirLista(c.passo)}>
            <span><small>{c.rotulo}</small> <strong>{c.valor}</strong></span>
            <ChevronDown aria-hidden="true" />
          </button>
        ))}
        {atual && (
          <button type="button" className="botao vazado" onClick={aoContinuar}>{t.inicio.continuar(atual.destino.nome)} <ArrowRight aria-hidden="true" size={20} /></button>
        )}
      </section>
      <Instalar aoMostrarPassos={aoInstalar} />
      <Viagens viagens={viagens} aoAbrir={aoAbrirViagem} aoExcluir={aoExcluir} />
      <section className="atalhos">
        <h2>{t.inicio.atalhos}</h2>
        <div className="grade">
          {CIDADES_DO_CATALOGO.map((c) => (
            <button key={c.idGeonames} type="button" className="atalho" onClick={() => aoPartir(destino(c))}>
              <Capa lugar={lugaresDoCatalogo(c.idGeonames, idioma).find((l) => l.id === c.capa)!} />
              <span><strong>{c.nome[idioma]}</strong> <small>{c.pais[idioma]}</small></span>
            </button>
          ))}
        </div>
        <button type="button" className="texto" onClick={aoVerCreditos}>{t.creditos.titulo}</button>
      </section>
    </div>
  )
}
