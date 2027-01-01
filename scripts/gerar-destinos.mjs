// Gera public/destinos/{en,pt,es}/: a lista de países e um arquivo por país, com estados e cidades.
// Dados do GeoNames (CC BY 4.0), pelo pacote i18n-cities. Rode com: npm run destinos
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { loadCities } from 'i18n-cities/1000'

const saida = new URL('../public/destinos/', import.meta.url)
const { version } = JSON.parse(readFileSync(new URL('../node_modules/i18n-cities/package.json', import.meta.url), 'utf8'))
// Muda quando os dados ou este formato mudam; igual, não há o que refazer.
const marca = `i18n-cities ${version}, formato 2`
const arquivoMarca = new URL('versao.txt', saida)
if (existsSync(arquivoMarca) && readFileSync(arquivoMarca, 'utf8') === marca) process.exit(0)

rmSync(saida, { recursive: true, force: true })
const locales = { pt: () => import('i18n-cities/locales/pt'), es: () => import('i18n-cities/locales/es') }

// O pacote deixa alguns nomes em inglês ("United States" em português); o Node conhece todos os países.
const nomeDoPais = { en: 'en', pt: 'pt-BR', es: 'es' }
// O GeoNames usa a grafia de Portugal; no Brasil se escreve assim.
const NO_BRASIL = { 'Nova Iorque': 'Nova York' }

for (const idioma of ['en', 'pt', 'es']) {
  const pasta = new URL(`${idioma}/`, saida)
  mkdirSync(pasta, { recursive: true })
  const lista = await loadCities({ locale: idioma, locales })
  const traduzido = new Intl.DisplayNames([nomeDoPais[idioma]], { type: 'region', fallback: 'none' })
  const noBrasil = (nome) => (idioma === 'pt' && NO_BRASIL[nome]) || nome
  const paises = lista
    .countries()
    .map(({ code, name }) => ({ code, name: traduzido.of(code) ?? name }))
    .sort((a, b) => a.name.localeCompare(b.name, nomeDoPais[idioma]))
  writeFileSync(new URL('paises.json', pasta), JSON.stringify(paises.map((p) => [p.code, p.name])))
  for (const { code } of paises) {
    const estados = lista.regions({ country: code })
    const posicao = new Map(estados.map((e, i) => [e.code, i]))
    const cidades = lista
      .list({ country: code, limit: Infinity })
      .sort((a, b) => b.population - a.population || a.id - b.id)
      // -1: a cidade não tem estado na lista. A tela avisa e a busca continua a encontrá-la.
      .map((c) => [c.id, noBrasil(c.name), posicao.get(c.regionCode) ?? -1, c.latitude, c.longitude])
    writeFileSync(new URL(`${code}.json`, pasta), JSON.stringify({ estados: estados.map((e) => noBrasil(e.name)), cidades }))
  }
  console.log(idioma, paises.length, 'países')
}
writeFileSync(arquivoMarca, marca)
