import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CIDADES_DO_CATALOGO, lugaresDoCatalogo } from '../../src/dados/catalogo'
import { CATEGORIAS, IDIOMAS, TIPOS_DE_LUGAR } from '../../src/dominio/tipos'

const todos = (idioma: (typeof IDIOMAS)[number]) => CIDADES_DO_CATALOGO.flatMap((c) => lugaresDoCatalogo(c.idGeonames, idioma))

test('FR-009: Rio, São Paulo, Paris e Nova York somam 83 lugares com dica própria', () => {
  expect(CIDADES_DO_CATALOGO.map((c) => c.nome.en)).toEqual(['Rio de Janeiro', 'São Paulo', 'Paris', 'New York City'])
  expect(todos('pt')).toHaveLength(83)
  expect(new Set(todos('pt').map((l) => l.id)).size).toBe(83)
})

test.each(IDIOMAS)('FR-009: nome, descrição e dica existem em %s', (idioma) => {
  for (const l of todos(idioma)) {
    expect(l.nome.trim(), l.id).not.toBe('')
    expect(l.descricao?.trim(), l.id).toBeTruthy()
    expect(l.dica?.trim(), l.id).toBeTruthy()
  }
})

test('FR-035: o lugar do catálogo guarda o nome em português em qualquer idioma', () => {
  expect(todos('en').map((l) => l.nomePt)).toEqual(todos('pt').map((l) => l.nome))
})

test('FR-040: toda foto do catálogo existe no app e tem autor, licença e página da fonte', () => {
  const fotos = todos('en').flatMap((l) => l.fotos)
  expect(fotos).toHaveLength(143)
  for (const f of fotos) {
    expect(existsSync(`public${f.url}`), f.url).toBe(true)
    expect(f.autor, f.url).toBeTruthy()
    expect(f.licenca, f.url).toBeTruthy()
    expect(f.pagina).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
  }
})

test('FR-006: só 10 lugares do catálogo ficam sem foto', () => {
  expect(todos('en').filter((l) => l.fotos.length === 0)).toHaveLength(10)
})

test('data-model.md: tipo, categorias, localização e preço do catálogo são válidos', () => {
  for (const c of CIDADES_DO_CATALOGO) {
    for (const l of lugaresDoCatalogo(c.idGeonames, 'en')) {
      expect(TIPOS_DE_LUGAR).toContain(l.tipo)
      expect(l.categorias.length).toBeGreaterThan(0)
      for (const cat of l.categorias) expect(CATEGORIAS).toContain(cat)
      expect(Math.hypot(l.lat - c.lat, l.lng - c.lng), l.id).toBeLessThan(0.3)
      expect([0, 1, 2, 3]).toContain(l.preco)
    }
  }
})

test('cidade sem catálogo próprio não tem lugares do catálogo', () => {
  expect(lugaresDoCatalogo(1, 'en')).toEqual([])
})
