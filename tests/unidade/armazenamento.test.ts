import { beforeEach, expect, test } from 'vitest'
import { criarArmazenamento } from '../../src/servicos/armazenamento'
import { lugar, viagem } from '../apoio/fabrica'

class Memoria {
  dados = new Map<string, string>()
  get length() { return this.dados.size }
  key(i: number) { return [...this.dados.keys()][i] ?? null }
  getItem(k: string) { return this.dados.get(k) ?? null }
  setItem(k: string, v: string) { this.dados.set(k, v) }
  removeItem(k: string) { this.dados.delete(k) }
  clear() { this.dados.clear() }
}
let fundo: Memoria
beforeEach(() => { fundo = new Memoria() })

const chave = (id: string) => `partiu-viajar:v1:viagem:${id}`

test('FR-026: guarda várias viagens, da mais recente para a mais antiga', () => {
  const a = criarArmazenamento(() => fundo)
  a.salvar(viagem({ id: 'a' }))
  a.salvar(viagem({ id: 'b' }))
  a.salvar(viagem({ id: 'a', nota: 'mudou' }))
  const lido = criarArmazenamento(() => fundo).ler()
  expect(lido.viagens.map((v) => v.id)).toEqual(['a', 'b'])
  expect(lido.viagens[0]!.nota).toBe('mudou')
  expect(lido.descartadas).toBe(0)
})

test('FR-027: os lugares encontrados voltam iguais', () => {
  const v = viagem({ lugares: [lugar('Q1', { preco: 2, dica: 'x', nomePt: 'Um' })], votos: [{ lugarId: 'Q1', valor: 'quero' }] })
  criarArmazenamento(() => fundo).salvar(v)
  expect(criarArmazenamento(() => fundo).ler().viagens).toEqual([v])
})

test('FR-026: excluir tira só a viagem pedida', () => {
  const a = criarArmazenamento(() => fundo)
  a.salvar(viagem({ id: 'a' }))
  a.salvar(viagem({ id: 'b' }))
  a.excluir('a')
  expect(a.ler().viagens.map((v) => v.id)).toEqual(['b'])
  expect(fundo.getItem(chave('a'))).toBeNull()
})

test('FR-023: sobras e a marca de ajuste à mão voltam iguais', () => {
  const v = viagem({ roteiro: { dias: [{ paradas: [] }], sobras: [{ lugarId: 'Q1', origem: 'sugestao' }], ajustado: true } })
  criarArmazenamento(() => fundo).salvar(v)
  expect(criarArmazenamento(() => fundo).ler().viagens).toEqual([v])
})

const estragos: [string, (v: Record<string, unknown>) => unknown][] = [
  ['versão desconhecida', (v) => ({ ...v, versao: 2 })],
  ['id trocado', (v) => ({ ...v, id: 'outro' })],
  ['data impossível', (v) => ({ ...v, inicio: '2027-02-31' })],
  ['zero dias', (v) => ({ ...v, dias: 0 })],
  ['15 dias', (v) => ({ ...v, dias: 15 })],
  ['dias quebrados', (v) => ({ ...v, dias: 2.5 })],
  ['companhia desconhecida', (v) => ({ ...v, companhia: 'gato' })],
  ['nenhum interesse', (v) => ({ ...v, interesses: [] })],
  ['orçamento desconhecido', (v) => ({ ...v, orcamento: 'infinito' })],
  ['idioma desconhecido', (v) => ({ ...v, idiomaLugares: 'fr' })],
  ['destino sem localização', (v) => ({ ...v, destino: { nome: 'X' } })],
  ['voto inválido', (v) => ({ ...v, votos: [{ lugarId: 'Q1', valor: 'talvez' }] })],
  ['dois votos no mesmo lugar', (v) => ({ ...v, votos: [{ lugarId: 'Q1', valor: 'quero' }, { lugarId: 'Q1', valor: 'passo' }] })],
  ['foto de fora da Wikimedia', (v) => ({ ...v, lugares: [lugar('Q1', { fotos: [{ url: 'https://exemplo.com/a.jpg', pagina: 'https://commons.wikimedia.org/wiki/File:A.jpg' }] })] })],
  ['link de foto que executa código', (v) => ({ ...v, lugares: [lugar('Q1', { fotos: [{ url: 'https://upload.wikimedia.org/a.jpg', pagina: 'javascript:alert(1)' }] })] })],
  ['link de texto que executa código', (v) => ({ ...v, lugares: [lugar('Q1', { paginaTexto: 'javascript:alert(1)' })] })],
  ['código de lugar que não é da Wikidata', (v) => ({ ...v, lugares: [lugar('Q1 } DELETE {', { origem: 'wikidata' })] })],
  ['lugar repetido', (v) => ({ ...v, lugares: [lugar('Q1'), lugar('Q1')] })],
  ['roteiro sem paradas', (v) => ({ ...v, roteiro: { dias: [{}] } })],
  ['tarefa sem texto', (v) => ({ ...v, tarefas: [{ feita: true }] })],
  ['não é viagem', () => 7],
]
test.each(estragos)('FR-042: registro com %s é descartado e as outras viagens continuam', (_, estragar) => {
  const a = criarArmazenamento(() => fundo)
  a.salvar(viagem({ id: 'boa' }))
  a.salvar(viagem({ id: 'ruim' }))
  fundo.setItem(chave('ruim'), JSON.stringify(estragar(JSON.parse(fundo.getItem(chave('ruim'))!))))
  const lido = criarArmazenamento(() => fundo).ler()
  expect(lido.viagens.map((v) => v.id)).toEqual(['boa'])
  expect(lido.descartadas).toBe(1)
  // O aviso aparece uma vez só.
  expect(criarArmazenamento(() => fundo).ler().descartadas).toBe(0)
})

test('FR-042: texto que não é JSON e lista estragada não derrubam o app', () => {
  const a = criarArmazenamento(() => fundo)
  a.salvar(viagem({ id: 'boa' }))
  fundo.setItem(chave('x'), '{quebrado')
  fundo.setItem('partiu-viajar:v1:viagens', 'nada disso')
  // A lista se perdeu, mas a viagem boa ainda está lá: nada some.
  const lido = criarArmazenamento(() => fundo).ler()
  expect(lido.viagens.map((v) => v.id)).toEqual(['boa'])
  expect(lido.descartadas).toBe(1)
})

test('caso de borda: sem espaço, a viagem continua na memória e o app fica sabendo', () => {
  const a = criarArmazenamento(() => fundo)
  a.salvar(viagem({ id: 'a' }))
  fundo.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError') }
  expect(a.salvar(viagem({ id: 'b' }))).toBe(false)
  expect(a.ler().viagens.map((v) => v.id)).toEqual(['b', 'a'])
})

test('caso de borda: navegador que bloqueia o armazenamento não derruba o app', () => {
  const a = criarArmazenamento(() => { throw new DOMException('bloqueado', 'SecurityError') })
  expect(a.ler()).toEqual({ viagens: [], descartadas: 0 })
  expect(a.salvar(viagem({ id: 'a' }))).toBe(false)
  expect(a.ler().viagens.map((v) => v.id)).toEqual(['a'])
})

test('as chaves não se misturam com as de outro app', () => {
  fundo.setItem('partiu:viagens', '[1]')
  criarArmazenamento(() => fundo).salvar(viagem())
  expect([...fundo.dados.keys()].filter((k) => !k.startsWith('partiu-viajar:v1:'))).toEqual(['partiu:viagens'])
})
