import { Heart, House, Layers, Route, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { lugaresDoCatalogo, repetidosDoCatalogo } from '../dados/catalogo'
import { mudarPlano } from '../dominio/ajustes'
import { baralho, desfazerUltimo, desfazerVoto, matches, votar } from '../dominio/baralho'
import { dataLocal } from '../dominio/datas'
import type { Destino, Lugar, Viagem, Voto } from '../dominio/tipos'
import { novaViagem } from '../dominio/viagem'
import { criarArmazenamento } from '../servicos/armazenamento'
import { protegerDados } from '../servicos/instalacao'
import { buscarLugares, completarLugares } from '../servicos/lugares'
import { buscarTraducao } from '../servicos/traducao'
import { useTextos } from './contexto'
import { Creditos } from './Creditos'
import { Deslizar, type Busca } from './Deslizar'
import { Detalhes } from './Detalhes'
import { DeuMatch } from './DeuMatch'
import { EditarViagem } from './EditarViagem'
import { GuiaBrasil } from './GuiaBrasil'
import { Inicio } from './Inicio'
import { PassosParaInstalar } from './Instalar'
import { Lista, type Escolha } from './Lista'
import { Matches } from './Matches'
import { Motorista } from './Motorista'
import { useNavegacao, type Passo, type Tela } from './navegacao'
import { TelaRoteiro } from './TelaRoteiro'

interface Aviso {
  texto: string
  desfazer?: () => void
}
const armazenamento = criarArmazenamento()
const guardado = armazenamento.ler()
const SEM_LUGARES: Lugar[] = []

/** As viagens, sempre iguais na tela e no aparelho. A primeira é a que está aberta. */
function useViagens(aoNaoGuardar: () => void) {
  const [viagens, setViagens] = useState(guardado.viagens)
  const agora = useRef(viagens)
  const guardar = useCallback((v: Viagem) => {
    if (!armazenamento.salvar(v)) aoNaoGuardar()
    agora.current = armazenamento.ler().viagens
    setViagens(agora.current)
  }, [aoNaoGuardar])
  /** Parte sempre da versão mais nova: um voto dado durante a busca não se perde. */
  const mudar = useCallback((id: string, f: (v: Viagem) => Viagem) => {
    const v = agora.current.find((x) => x.id === id)
    if (v) guardar(f(v))
  }, [guardar])
  const excluir = useCallback((id: string) => {
    armazenamento.excluir(id)
    agora.current = armazenamento.ler().viagens
    setViagens(agora.current)
  }, [])
  return { viagens, guardar, mudar, excluir }
}

export function App() {
  const { idioma, t } = useTextos()
  const { local, ir, voltar } = useNavegacao()
  const [escolha, setEscolha] = useState<Escolha>({})
  const [aviso, setAviso] = useState<Aviso | undefined>(() => (guardado.descartadas > 0 ? { texto: t.avisos.descartadas(guardado.descartadas) } : undefined))
  const avisarSemGuardar = useCallback(() => setAviso({ texto: t.avisos.semGuardar }), [t])
  const { viagens, guardar, mudar, excluir } = useViagens(avisarSemGuardar)
  const [buscas, setBuscas] = useState<Record<string, Busca>>({})
  const emCurso = useRef(new Set<string>())
  const principal = useRef<HTMLElement>(null)

  const viagem = viagens[0]
  const tela: Tela = viagem ? local.tela : 'inicio'
  const painel = local.painel

  const procurar = useCallback(async (v: Viagem) => {
    if (emCurso.current.has(v.id)) return
    emCurso.current.add(v.id)
    const marcar = (b: Busca) => setBuscas((x) => ({ ...x, [v.id]: b }))
    try {
      let { lugares } = v
      if (lugares.length === 0) {
        marcar('buscando')
        lugares = await buscarLugares(v.destino, v.idiomaLugares, undefined, repetidosDoCatalogo(v.destino.idGeonames))
        mudar(v.id, (x) => ({ ...x, lugares }))
      }
      marcar('pronta')
      const completos = await completarLugares(lugares, v.idiomaLugares)
      // Se o idioma mudou durante a espera, estes textos já são velhos.
      if (completos !== lugares) mudar(v.id, (x) => (x.idiomaLugares === v.idiomaLugares ? { ...x, lugares: completos } : x))
    } catch {
      marcar('falha')
    } finally {
      emCurso.current.delete(v.id)
    }
  }, [mudar])

  // Ao abrir o app ou trocar de viagem, busca o que ainda falta dela.
  useEffect(() => {
    const aberta = armazenamento.ler().viagens[0]
    if (aberta) void procurar(aberta)
  }, [viagem?.id, procurar])

  // Textos que o app montou no idioma anterior não fazem mais sentido.
  const idiomaAnterior = useRef(idioma)
  useEffect(() => {
    if (idiomaAnterior.current === idioma) return
    idiomaAnterior.current = idioma
    setAviso(undefined)
    setEscolha({})
  }, [idioma])

  // Lugares salvos em outro idioma são traduzidos assim que der: agora, quando a rede voltar ou na próxima abertura (FR-030).
  const [rede, setRede] = useState(0)
  useEffect(() => {
    const voltou = () => setRede((n) => n + 1)
    window.addEventListener('online', voltou)
    return () => window.removeEventListener('online', voltou)
  }, [])
  const aTraduzir = viagem && viagem.idiomaLugares !== idioma && buscas[viagem.id] && buscas[viagem.id] !== 'buscando' ? viagem.id : undefined
  useEffect(() => {
    const v = aTraduzir && armazenamento.ler().viagens.find((x) => x.id === aTraduzir)
    if (!v) return
    let vale = true
    buscarTraducao(v, idioma).then(
      (traduzir) => vale && mudar(v.id, traduzir),
      () => vale && setAviso({ texto: t.avisos.semTraducao }),
    )
    return () => { vale = false }
  }, [aTraduzir, idioma, rede, mudar, t])

  // Quem usa leitor de tela ouve o título da tela nova.
  const telaAnterior = useRef(tela)
  useEffect(() => {
    if (telaAnterior.current === tela) return
    telaAnterior.current = tela
    window.scrollTo(0, 0)
    principal.current?.querySelector('h1')?.focus()
  }, [tela])

  const doCatalogo = useMemo(() => (viagem ? lugaresDoCatalogo(viagem.destino.idGeonames, idioma) : SEM_LUGARES), [viagem, idioma])
  const todos = useMemo(() => [...doCatalogo, ...(viagem?.lugares ?? [])], [doCatalogo, viagem])
  const deck = useMemo(() => (viagem ? baralho(viagem, doCatalogo, viagem.lugares) : SEM_LUGARES), [viagem, doCatalogo])
  const escolhidos = useMemo(() => (viagem ? matches(viagem, todos) : SEM_LUGARES), [viagem, todos])

  const navegar = (para: Tela) => {
    setAviso(undefined)
    ir({ tela: para })
  }
  const partir = useCallback((destino: Destino, trocar = false) => {
    // Cidade que já tem viagem continua de onde parou, com os votos dados.
    const existente = armazenamento.ler().viagens.find((v) => v.destino.idGeonames === destino.idGeonames)
    setAviso(undefined)
    guardar(existente ?? novaViagem(destino, idioma, dataLocal(new Date()), crypto.randomUUID()))
    void protegerDados()
    ir({ tela: 'deslizar' }, trocar)
  }, [guardar, idioma, ir])
  const concluir = useCallback((d: Destino) => partir(d, true), [partir])
  const escolher = useCallback((e: Escolha, proximo: Passo) => {
    setEscolha(e)
    ir({ tela: 'inicio', painel: { tipo: 'lista', passo: proximo } }, true)
  }, [ir])

  const darVoto = (lugar: Lugar, valor: Voto['valor'], noPainel = false) => {
    if (!viagem) return
    setAviso(undefined) // Antes de guardar, para não apagar o aviso de que não deu para guardar.
    mudar(viagem.id, (v) => votar(v, lugar.id, valor))
    if (valor === 'quero' && escolhidos.length === 0) ir({ ...local, painel: { tipo: 'match', lugarId: lugar.id } }, noPainel)
    else if (noPainel) voltar()
  }
  const tirarMatch = (lugar: Lugar) => {
    if (!viagem) return
    const { votos, roteiro } = viagem
    mudar(viagem.id, (v) => desfazerVoto(v, lugar.id))
    setAviso({
      texto: t.matches.removido(lugar.nome),
      desfazer: () => {
        mudar(viagem.id, (v) => ({ ...v, votos, roteiro }))
        setAviso(undefined)
      },
    })
  }

  const noBrasil = viagem?.destino.codigoPais === 'BR'
  const lugarDoPainel = painel && 'lugarId' in painel ? todos.find((l) => l.id === painel.lugarId) : undefined
  const excluirViagem = (v: Viagem) => {
    const aberta = viagens[0]!
    excluir(v.id)
    setAviso({
      texto: t.viagem.excluida(v.destino.nome),
      desfazer: () => {
        setAviso(undefined)
        guardar(v)
        if (aberta.id !== v.id) guardar(aberta) // A que estava aberta continua sendo a primeira.
      },
    })
  }
  const abrirViagem = (v: Viagem) => {
    guardar(v)
    navegar(v.roteiro ? 'roteiro' : 'deslizar')
  }
  const detalhar = (l: Lugar) => ir({ ...local, painel: { tipo: 'detalhes', lugarId: l.id } })
  const abas = [
    { tela: 'inicio', nome: t.abas.inicio, Icone: House },
    { tela: 'deslizar', nome: t.abas.deslizar, Icone: Layers },
    { tela: 'matches', nome: t.abas.matches, Icone: Heart },
    { tela: 'roteiro', nome: t.abas.roteiro, Icone: Route },
  ] as const

  return (
    <div className="app">
      <main ref={principal} className={tela}>
        {tela === 'inicio' && (
          <Inicio
            escolha={escolha}
            atual={viagem}
            viagens={viagens}
            aoAbrirViagem={abrirViagem}
            aoExcluir={excluirViagem}
            aoAbrirLista={(passo) => ir({ tela: 'inicio', painel: { tipo: 'lista', passo } })}
            aoPartir={partir}
            aoContinuar={() => navegar('deslizar')}
            aoInstalar={() => ir({ tela: 'inicio', painel: { tipo: 'instalar' } })}
            aoVerCreditos={() => ir({ tela: 'inicio', painel: { tipo: 'creditos' } })}
          />
        )}
        {tela === 'deslizar' && viagem && (
          <Deslizar
            key={viagem.id}
            viagem={viagem}
            deck={deck}
            total={todos.length}
            busca={buscas[viagem.id] ?? 'buscando'}
            quantosMatches={escolhidos.length}
            ativa={!painel}
            aoVotar={darVoto}
            aoDesfazer={() => mudar(viagem.id, desfazerUltimo)}
            aoDetalhar={detalhar}
            aoTentar={() => void procurar(viagem)}
            aoVerMatches={() => navegar('matches')}
            aoPlanejar={() => navegar('roteiro')}
            aoTrocarCidade={() => navegar('inicio')}
            aoEditar={() => ir({ ...local, painel: { tipo: 'editar' } })}
          />
        )}
        {tela === 'matches' && (
          <Matches
            cidade={viagem?.destino.nome}
            lugares={escolhidos}
            aoAbrir={detalhar}
            aoDesfazer={tirarMatch}
            aoDeslizar={() => navegar('deslizar')}
            aoPlanejar={() => navegar('roteiro')}
          />
        )}
        {tela === 'roteiro' && viagem && (
          <TelaRoteiro
            key={viagem.id}
            viagem={viagem}
            doCatalogo={doCatalogo}
            lugares={todos}
            quantosMatches={escolhidos.length}
            local={local}
            ir={ir}
            voltar={voltar}
            aoMudar={(f) => mudar(viagem.id, f)}
            avisar={(texto, desfazer) => setAviso({ texto, ...(desfazer && { desfazer: () => { setAviso(undefined); desfazer() } }) })}
            aoAbrir={detalhar}
            aoDeslizar={() => navegar('deslizar')}
          />
        )}
      </main>

      <div className="avisos" role="status">
        {aviso && (
          <div className="aviso">
            <span>{aviso.texto}</span>
            {aviso.desfazer && <button type="button" onClick={aviso.desfazer}>{t.comum.desfazer}</button>}
            <button type="button" aria-label={t.comum.fechar} onClick={() => setAviso(undefined)}><X aria-hidden="true" size={18} /></button>
          </div>
        )}
      </div>

      <nav className="abas" aria-label={t.abas.rotulo}>
        {abas.map(({ tela: destino, nome, Icone }) => (
          <button key={destino} type="button" aria-current={tela === destino ? 'page' : undefined} disabled={destino !== 'inicio' && !viagem} onClick={() => tela !== destino && navegar(destino)}>
            <Icone aria-hidden="true" /> {nome}
          </button>
        ))}
      </nav>

      {painel?.tipo === 'lista' && tela === 'inicio' && <Lista passo={escolha.pais ? painel.passo : 'pais'} escolha={escolha} aoEscolher={escolher} aoConcluir={concluir} aoFechar={voltar} />}
      {painel?.tipo === 'detalhes' && lugarDoPainel && viagem && (
        <Detalhes
          lugar={lugarDoPainel}
          destino={viagem.destino}
          aoVotar={viagem.votos.some((x) => x.lugarId === lugarDoPainel.id) ? undefined : (valor) => darVoto(lugarDoPainel, valor, true)}
          aoMostrar={noBrasil ? () => ir({ ...local, painel: { tipo: 'motorista', lugarId: lugarDoPainel.id } }) : undefined}
          aoFechar={voltar}
        />
      )}
      {painel?.tipo === 'motorista' && lugarDoPainel && noBrasil && <Motorista lugar={lugarDoPainel} aoFechar={voltar} />}
      {painel?.tipo === 'creditos' && <Creditos aoFechar={voltar} />}
      {painel?.tipo === 'instalar' && <PassosParaInstalar aoFechar={voltar} />}
      {painel?.tipo === 'guia' && noBrasil && <GuiaBrasil aoFechar={voltar} />}
      {painel?.tipo === 'editar' && viagem && (
        <EditarViagem
          viagem={viagem}
          aoSalvar={(plano) => { mudar(viagem.id, (v) => mudarPlano(v, plano, doCatalogo, v.lugares)); voltar() }}
          aoFechar={voltar}
        />
      )}
      {painel?.tipo === 'match' && lugarDoPainel && <DeuMatch lugar={lugarDoPainel} aoContinuar={voltar} aoVerMatches={() => ir({ tela: 'matches' }, true)} />}
    </div>
  )
}
