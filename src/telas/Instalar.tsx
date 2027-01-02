import { Download } from 'lucide-react'
import { useState } from 'react'
import { dataLocal } from '../dominio/datas'
import { comoInstalar, mostrarAviso, riscoNoSafari, type Modo } from '../dominio/instalacao'
import { adiarInstalacao, instalarDireto, lerAdiamento, useInstalacao } from '../servicos/instalacao'
import { useTextos } from './contexto'
import { Escolher } from './Escolher'
import { Marca } from './Icone'

/** Aviso na tela inicial; depois de "Agora não", fica só o botão (FR-036 e FR-046). */
export function Instalar({ aoMostrarPassos }: { aoMostrarPassos: () => void }) {
  const { t } = useTextos()
  const situacao = useInstalacao()
  const [visivel, setVisivel] = useState(() => mostrarAviso(lerAdiamento(), dataLocal(new Date())))
  const modo = comoInstalar(situacao)
  if (!modo) return null
  const instalar = () => (modo === 'direto' ? void instalarDireto() : aoMostrarPassos())
  if (!visivel) {
    return <div className="instalar-depois"><button type="button" className="botao neutro" onClick={instalar}><Download aria-hidden="true" size={18} /> {t.instalar.botao}</button></div>
  }
  const adiar = () => {
    adiarInstalacao(dataLocal(new Date()))
    setVisivel(false)
  }
  return (
    <section className="instalar" aria-labelledby="instalar-titulo">
      <div className="topo"><Marca /><h2 id="instalar-titulo">{t.instalar.titulo}</h2></div>
      <p>{t.instalar.texto}</p>
      {riscoNoSafari(situacao) && <p><strong>{t.instalar.safari}</strong> {t.instalar.outraGaveta}</p>}
      <div className="lado-a-lado">
        <button type="button" className="botao neutro" onClick={adiar}>{t.instalar.depois}</button>
        <button type="button" className="botao cheio" onClick={instalar}>{t.instalar.instalar}</button>
      </div>
    </section>
  )
}

/** Passo a passo onde o navegador não instala sozinho (FR-037). */
export function PassosParaInstalar({ aoFechar }: { aoFechar: () => void }) {
  const { t } = useTextos()
  const situacao = useInstalacao()
  const modo = comoInstalar(situacao)
  if (!modo) return null
  const passos = t.instalar.passos[({ direto: 'android', ios: 'ios', android: 'android', mac: 'mac' } as const satisfies Record<Modo, string>)[modo]]
  return (
    <Escolher titulo={t.instalar.botao} aoFechar={aoFechar}>
      <ol className="passo-a-passo">{Object.values(passos).map((p) => <li key={p}>{p}</li>)}</ol>
      {riscoNoSafari(situacao) && <p className="dica">{t.instalar.outraGaveta}</p>}
    </Escolher>
  )
}
