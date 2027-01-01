// Gera src/dados/tipos.json: cada classe da Wikidata que interessa ao viajante e o tipo de lugar do app a que ela pertence.
// "Museu de arte" é subclasse de "museu"; seguir essa árvore no aparelho seria lento. Rode com: node scripts/gerar-tipos.mjs
import { writeFileSync } from 'node:fs'
import { setTimeout as esperar } from 'node:timers/promises'

// A ordem é a prioridade: a classe que descende de duas raízes fica com a primeira.
const RAIZES = {
  estadio: ['Q483110'], // estádio
  aquarioZoo: ['Q2281788', 'Q43501'], // aquário, zoológico
  diversao: ['Q194195'], // parque de diversões
  praia: ['Q40080'],
  cachoeira: ['Q34038'],
  museu: ['Q33506'],
  teatro: ['Q24354', 'Q153562', 'Q1060829'], // teatro, ópera, sala de concerto
  templo: ['Q1370598'], // lugar de culto
  palacio: ['Q16560', 'Q751876', 'Q879050'], // palácio, château, solar
  forte: ['Q23413', 'Q57821'], // castelo, fortificação
  ruina: ['Q109607', 'Q839954'], // ruína, sítio arqueológico
  biblioteca: ['Q7075'],
  parque: ['Q22698', 'Q167346', 'Q46169', 'Q1107656'], // parque, jardim botânico, parque nacional, jardim
  mirante: ['Q6017969', 'Q39715', 'Q12518'], // mirante, farol, torre
  ponte: ['Q12280'],
  praca: ['Q174782'],
  mercado: ['Q132510'],
  loja: ['Q11315'], // centro comercial
  restaurante: ['Q11707'],
  montanha: ['Q8502', 'Q54050'], // montanha, morro
  ilha: ['Q23442'],
  lago: ['Q23397'],
  cemiterio: ['Q39614'],
  edificio: ['Q11303'], // arranha-céu
  bairro: ['Q15243209'], // bairro histórico
  monumento: ['Q4989906', 'Q483453'], // monumento, fonte
  atracao: ['Q570116', 'Q35509', 'Q150784', 'Q177380'], // atração turística, caverna, cânion, fonte termal
}

async function classes(raizes) {
  const query = `SELECT DISTINCT ?t WHERE { VALUES ?r { ${raizes.map((r) => `wd:${r}`).join(' ')} } ?t wdt:P279* ?r }`
  for (let vez = 1; ; vez++) {
    const r = await fetch('https://query.wikidata.org/sparql', {
      method: 'POST',
      body: new URLSearchParams({ query }),
      headers: { Accept: 'text/csv', 'User-Agent': 'travel-app-build/1.0' },
    })
    if (r.ok) return (await r.text()).match(/Q\d+/g).map((q) => Number(q.slice(1)))
    if (r.status !== 429 || vez === 3) throw new Error(`Wikidata respondeu ${r.status}`)
    await esperar(1000 * (Number(r.headers.get('retry-after')) || 10))
  }
}

const vistos = new Set()
const saida = {}
for (const [tipo, raizes] of Object.entries(RAIZES)) {
  const novas = (await classes(raizes)).filter((q) => !vistos.has(q)).sort((a, b) => a - b)
  novas.forEach((q) => vistos.add(q))
  saida[tipo] = novas
  console.log(tipo, novas.length)
}
writeFileSync(new URL('../src/dados/tipos.json', import.meta.url), `{\n${Object.entries(saida).map(([t, c]) => `"${t}":${JSON.stringify(c)}`).join(',\n')}\n}\n`)
