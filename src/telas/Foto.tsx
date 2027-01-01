import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import type { Lugar } from '../dominio/tipos'
import { useTextos } from './contexto'
import { ICONES } from './Icone'

/** Endereços que já falharam nesta visita: não vale tentar de novo a cada cartão. */
const quebradas = new Set<string>()

/** Fotos que dá para mostrar, e o que fazer quando uma falha. */
export function useFotos(lugar: Lugar) {
  const [, refazer] = useState(0)
  return {
    fotos: lugar.fotos.filter((f) => !quebradas.has(f.url)),
    falhou: (url: string) => {
      quebradas.add(url)
      refazer((n) => n + 1)
    },
  }
}

/** Desenho no lugar da foto, com aviso escrito (FR-006). */
export function SemFoto({ lugar }: { lugar: Lugar }) {
  const { t } = useTextos()
  const Icone = ICONES[lugar.tipo]
  return (
    <div className="sem-foto">
      <Icone aria-hidden="true" strokeWidth={1.25} />
      <span className="selo"><ImageOff aria-hidden="true" size={14} /> {t.deslizar.semFoto}</span>
    </div>
  )
}

/** A primeira foto que carregar, ou o desenho. É decorativa: o nome do lugar sempre está escrito ao lado. */
export function Capa({ lugar }: { lugar: Lugar }) {
  const { fotos, falhou } = useFotos(lugar)
  const foto = fotos[0]
  return foto ? <img src={foto.url} alt="" draggable={false} onError={() => falhou(foto.url)} /> : <SemFoto lugar={lugar} />
}
