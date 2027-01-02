import { CATALOGO_DE, CIDADES_DO_CATALOGO, lugaresDoCatalogo } from '../dados/catalogo'
import { dataInteira } from '../idiomas/formatos'
import { useTextos } from './contexto'
import { Credito, Link } from './Credito'
import { Escolher } from './Escolher'

/** De onde vêm os dados, e autor e licença de cada foto que vem com o app (FR-040). */
export function Creditos({ aoFechar }: { aoFechar: () => void }) {
  const { idioma, t } = useTextos()
  return (
    <Escolher titulo={t.creditos.titulo} aoFechar={aoFechar}>
      <ul className="pontos">
        <li>{t.creditos.lugares} <Link para="https://www.wikidata.org/">Wikidata</Link> (CC0), <Link para="https://www.wikipedia.org/">Wikipedia</Link> (CC BY-SA 4.0)</li>
        <li>{t.creditos.cidades} <Link para="https://www.geonames.org/">GeoNames</Link> (CC BY 4.0)</li>
        <li>{t.creditos.mapas} © <Link para="https://www.openstreetmap.org/copyright">OpenStreetMap</Link> (ODbL)</li>
      </ul>
      <p className="apoio">{t.creditos.catalogo(dataInteira(CATALOGO_DE, idioma))}</p>
      {CIDADES_DO_CATALOGO.map((c) => (
        <details key={c.idGeonames}>
          <summary>{t.creditos.fotosDe(c.nome[idioma])}</summary>
          <ul className="creditos apoio">
            {lugaresDoCatalogo(c.idGeonames, idioma).flatMap((l) => l.fotos.map((f) => <li key={f.url}>{l.nome}: <Credito foto={f} /></li>))}
          </ul>
        </details>
      ))}
    </Escolher>
  )
}
