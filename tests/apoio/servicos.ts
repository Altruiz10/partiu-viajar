import { readFileSync } from 'node:fs'
import type { Page, Route } from '@playwright/test'

const gravada = (nome: string) => readFileSync(`tests/apoio/respostas/${nome}.json`, 'utf8')
const json = (body: string) => ({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body })
/** Um ponto cinza, no lugar do desenho do mapa. */
const BLOCO = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkaGj4DwAEhAKAs8w6GgAAAABJRU5ErkJggg==', 'base64')
const FOTO = readFileSync('public/fotos/lagoa-1.jpg')

export interface Ajustes {
  /** Troca a resposta da busca de lugares. */
  lugares?: (rota: Route) => Promise<void>
  foto?: (rota: Route) => Promise<void>
  mapa?: (rota: Route) => Promise<void>
}

/** Simula os serviços de fora com respostas gravadas. Qualquer outro endereço é barrado e anotado. */
export async function simularServicos(page: Page, ajustes: Ajustes = {}) {
  const barrados: string[] = []
  await page.route(/^https?:\/\/(?!localhost)/, async (rota) => {
    const url = new URL(rota.request().url())
    if (url.hostname === 'query.wikidata.org') {
      if (!url.searchParams.get('query')!.includes('wikibase:around')) return rota.fulfill(json(gravada('textos')))
      return ajustes.lugares ? ajustes.lugares(rota) : rota.fulfill(json(gravada('lugares')))
    }
    if (url.hostname === 'commons.wikimedia.org' && url.pathname === '/w/api.php') return rota.fulfill(json(gravada('creditos')))
    if (/^(en|pt|es)\.wikipedia\.org$/.test(url.hostname)) return rota.fulfill(json(gravada('resumos')))
    if (url.pathname.startsWith('/wiki/Special:FilePath/')) return ajustes.foto ? ajustes.foto(rota) : rota.fulfill({ contentType: 'image/jpeg', body: FOTO })
    if (url.hostname === 'tile.openstreetmap.org') return ajustes.mapa ? ajustes.mapa(rota) : rota.fulfill({ contentType: 'image/png', body: BLOCO })
    barrados.push(url.href)
    return rota.abort()
  })
  return barrados
}
export const lugaresGravados = () => json(gravada('lugares'))
export const semLugares = () => json('{"results":{"bindings":[]}}')
