import { ArrowLeft, Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { filtrarPorNome } from '../dominio/busca'
import type { Destino } from '../dominio/tipos'
import { lerPaises, lerRegioes, type Pais, type Regioes } from '../servicos/destinos'
import { useTextos } from './contexto'
import type { Passo } from './navegacao'
import { Painel } from './Painel'

const MAXIMO = 300
export interface Escolha {
  pais?: Pais
  /** Posição do estado na lista do país; -1 são as cidades sem estado informado. */
  estado?: { posicao: number; nome: string }
}
interface Props {
  passo: Passo
  escolha: Escolha
  aoEscolher: (escolha: Escolha, proximo: Passo) => void
  aoConcluir: (destino: Destino) => void
  aoFechar: () => void
}

/** País, estado e cidade, um depois do outro, com busca por nome em cada lista (FR-001). */
export function Lista({ passo, escolha, aoEscolher, aoConcluir, aoFechar }: Props) {
  const { idioma, t } = useTextos()
  const [paises, setPaises] = useState<Pais[]>()
  const [regioes, setRegioes] = useState<{ de: string; dados: Regioes }>()
  /** Qual lista falhou: a falha de um país não aparece em outro. */
  const [listaComFalha, setListaComFalha] = useState<string>()
  const [tentativa, setTentativa] = useState(0)
  const [texto, setTexto] = useState('')
  const [ativo, setAtivo] = useState(-1)
  const campo = useRef<HTMLInputElement>(null)
  const idLista = useId()
  // Ao abrir, a janela põe o foco no primeiro botão; aqui ele vai para a busca, para quem usa teclado já digitar.
  useEffect(() => campo.current?.focus(), [])
  const codigo = escolha.pais?.codigo
  const qual = [idioma, passo === 'pais' ? '' : codigo].join()
  const falhou = listaComFalha === qual

  useEffect(() => {
    let vale = true
    const pedido =
      passo === 'pais' || !codigo
        ? lerPaises(idioma).then((p) => vale && setPaises(p))
        : lerRegioes(idioma, codigo).then((dados) => vale && setRegioes({ de: codigo, dados }))
    pedido.catch(() => vale && setListaComFalha(qual))
    return () => {
      vale = false
    }
  }, [passo, codigo, idioma, qual, tentativa])

  const doPais = regioes && regioes.de === codigo ? regioes.dados : undefined
  const semEstados = doPais?.estados.length === 0
  // País sem estados na lista pula direto para a cidade.
  const mostrar: Passo = passo === 'estado' && semEstados ? 'cidade' : passo

  const itens = useMemo((): { chave: string; nome: string; escolher: () => void }[] | undefined => {
    const limpar = () => {
      setTexto('')
      setAtivo(-1)
      campo.current?.focus()
    }
    if (mostrar === 'pais') {
      return paises?.map((p) => ({ chave: p.codigo, nome: p.nome, escolher: () => { limpar(); aoEscolher({ pais: p }, 'estado') } }))
    }
    if (!doPais) return undefined
    if (mostrar === 'estado') {
      const estados = doPais.estados.map((nome, posicao) => ({ nome, posicao }))
      if (doPais.cidades.some((c) => c.estado === -1)) estados.push({ nome: t.lista.outras, posicao: -1 })
      return estados.map((e) => ({ chave: String(e.posicao), nome: e.nome, escolher: () => { limpar(); aoEscolher({ ...escolha, estado: e }, 'cidade') } }))
    }
    const { pais, estado } = escolha
    return doPais.cidades.filter((c) => semEstados || c.estado === estado?.posicao).map((c) => ({
      chave: String(c.id),
      nome: c.nome,
      escolher: () =>
        aoConcluir({
          idGeonames: c.id, nome: c.nome, ...(c.estado >= 0 && { estado: doPais.estados[c.estado] }),
          pais: pais!.nome, codigoPais: pais!.codigo, lat: c.lat, lng: c.lng,
        }),
    }))
  }, [mostrar, paises, doPais, semEstados, escolha, aoEscolher, aoConcluir, t])

  const achados = useMemo(() => itens && filtrarPorNome(itens, texto), [itens, texto])
  const visiveis = achados?.slice(0, MAXIMO)
  const titulo = { pais: t.inicio.escolherPais, estado: t.inicio.escolherEstado, cidade: t.inicio.escolherCidade }[mostrar]
  const idOpcao = (i: number) => `${idLista}-${i}`

  const mover = (i: number) => {
    setAtivo(i)
    document.getElementById(idOpcao(i))?.scrollIntoView({ block: 'nearest' })
  }
  const voltarPasso = mostrar === 'cidade' && !semEstados ? 'estado' : mostrar !== 'pais' ? 'pais' : undefined

  return (
    <Painel titulo={titulo} classe="lista" aoFechar={aoFechar}>
      <header>
        {voltarPasso && (
          <button type="button" className="redondo" aria-label={t.comum.voltar} onClick={() => { setTexto(''); setAtivo(-1); aoEscolher(escolha, voltarPasso) }}>
            <ArrowLeft aria-hidden="true" />
          </button>
        )}
        <div>
          <h2>{titulo}</h2>
          {mostrar !== 'pais' && <p>{[escolha.pais?.nome, mostrar === 'cidade' && !semEstados && escolha.estado?.nome].filter(Boolean).join(', ')}</p>}
        </div>
        <button type="button" className="redondo" aria-label={t.comum.fechar} onClick={aoFechar}><X aria-hidden="true" /></button>
      </header>
      <label className="busca">
        <Search aria-hidden="true" size={20} />
        <input
          ref={campo}
          role="combobox"
          aria-label={t.lista.buscar}
          aria-expanded={!!visiveis?.length}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={ativo >= 0 ? idOpcao(ativo) : undefined}
          autoComplete="off"
          placeholder={t.lista.buscar}
          value={texto}
          onChange={(e) => { setTexto(e.target.value); setAtivo(-1) }}
          onKeyDown={(e) => {
            const n = visiveis?.length ?? 0
            if (n === 0) return
            if (e.key === 'ArrowDown') mover((ativo + 1) % n)
            else if (e.key === 'ArrowUp') mover(ativo <= 0 ? n - 1 : ativo - 1)
            else if (e.key === 'Enter' && (ativo >= 0 || texto.trim())) visiveis![Math.max(ativo, 0)]!.escolher()
            else return
            e.preventDefault()
          }}
        />
      </label>
      <p className="apoio" role="status">
        {!achados ? (falhou ? t.lista.falha : t.comum.carregando)
          : achados.length === 0 ? t.lista.nada
          : achados.length > MAXIMO ? t.lista.mostrando(MAXIMO, achados.length)
          : t.lista.encontrados(achados.length)}
      </p>
      {!achados && falhou && (
        <button type="button" className="botao" onClick={() => { setListaComFalha(undefined); setTentativa((n) => n + 1) }}>{t.comum.tentarDeNovo}</button>
      )}
      <ul id={idLista} role="listbox" aria-label={titulo} tabIndex={-1}>
        {visiveis?.map((item, i) => (
          <li key={item.chave} id={idOpcao(i)} role="option" aria-selected={i === ativo} onClick={item.escolher}>{item.nome}</li>
        ))}
      </ul>
    </Painel>
  )
}
