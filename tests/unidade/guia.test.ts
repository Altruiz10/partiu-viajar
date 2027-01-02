import { expect, test } from 'vitest'
import { FRASES } from '../../src/dados/frases'
import { ASSUNTOS, AGUARDANDO_REVISAO, EMERGENCIA, GUIA } from '../../src/dados/guiaBrasil'
import { dataValida } from '../../src/dominio/datas'
import { IDIOMAS } from '../../src/dominio/tipos'

test('FR-032: o guia tem todos os assuntos pedidos; só espera a dica que depende da revisão do Ruiz', () => {
  expect([...ASSUNTOS].sort()).toEqual(['dinheiro', 'energia', 'entrada', 'internet', 'saude', 'seguranca', 'transporte'])
  expect([...GUIA.map((a) => a.id), ...AGUARDANDO_REVISAO].sort()).toEqual([...ASSUNTOS].sort())
  expect(AGUARDANDO_REVISAO.filter((a) => a !== 'energia')).toEqual([])
  expect(EMERGENCIA.telefones.map((t) => t.numero)).toEqual(['190', '192', '193', '180'])
})

test('FR-033: todo assunto tem fonte com link e data da conferência', () => {
  for (const a of [EMERGENCIA, ...GUIA]) {
    expect(a.fontes.length).toBeGreaterThan(0)
    for (const f of a.fontes) {
      expect(f.nome).toBeTruthy()
      expect(new URL(f.url).protocol).toBe('https:')
    }
    expect(dataValida(a.conferidoEm)).toBe(true)
  }
})

test.each(IDIOMAS)('FR-029 e FR-032: guia e frases completos em %s', (idioma) => {
  const quantos = GUIA.map((a) => a.textos[idioma].itens.length)
  expect(quantos).toEqual(GUIA.map((a) => a.textos.en.itens.length))
  for (const a of GUIA) {
    expect(a.textos[idioma].titulo).toBeTruthy()
    expect(a.textos[idioma].itens.every((i) => i.trim().length > 10)).toBe(true)
  }
  for (const t of EMERGENCIA.telefones) expect(t.nome[idioma]).toBeTruthy()
  for (const f of FRASES) expect(f[idioma]).toBeTruthy()
})
