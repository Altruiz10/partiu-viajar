import { expect, test } from 'vitest'
import { TEXTOS } from '../../src/idiomas'
import { dataCurta, distancia, duracao, hora } from '../../src/idiomas/formatos'
import { CATEGORIAS, IDIOMAS, TIPOS_DE_LUGAR } from '../../src/dominio/tipos'

/** Lista "caminho → texto"; função vira o resultado dela com valores de exemplo. */
function folhas(valor: unknown, caminho = ''): [string, unknown][] {
  if (typeof valor === 'function') return [[caminho, (valor as (...a: unknown[]) => unknown)(2, 3, 4)]]
  if (valor && typeof valor === 'object') return Object.entries(valor).flatMap(([k, v]) => folhas(v, `${caminho}.${k}`))
  return [[caminho, valor]]
}

test.each(IDIOMAS)('FR-029: nenhum texto vazio ou faltando em %s', (idioma) => {
  const chaves = folhas(TEXTOS[idioma])
  expect(chaves.map(([c]) => c).sort()).toEqual(folhas(TEXTOS.en).map(([c]) => c).sort())
  for (const [chave, texto] of chaves) {
    expect(typeof texto, chave).toBe('string')
    expect((texto as string).trim(), chave).not.toBe('')
    expect(texto, chave).not.toMatch(/undefined|NaN|\[object/)
  }
})

test.each(IDIOMAS)('FR-029: toda categoria e todo tipo de lugar tem nome em %s', (idioma) => {
  for (const c of CATEGORIAS) expect(TEXTOS[idioma].categorias[c]).toBeTruthy()
  for (const t of TIPOS_DE_LUGAR) expect(TEXTOS[idioma].tipos[t]).toBeTruthy()
})

test('FR-031: números seguem o idioma e a distância fica em km', () => {
  expect(distancia(3.42, 'en')).toBe('3.4 km')
  expect(distancia(3.42, 'pt')).toBe('3,4 km')
  expect(distancia(3.42, 'es')).toBe('3,4 km')
  expect(distancia(0.34, 'en')).toBe('350 m')
  expect(duracao(150, 'en')).toBe('2 h 30 min')
  expect(duracao(45, 'pt')).toBe('45 min')
  expect(duracao(120, 'es')).toBe('2 h')
})

test('FR-031: datas e horas seguem o idioma', () => {
  expect([dataCurta('2027-01-31', 'en'), hora(14 * 60 + 5, 'en')]).toEqual(['Sun, Jan 31', '2:05 PM'])
  expect([dataCurta('2027-01-31', 'pt'), hora(14 * 60 + 5, 'pt')]).toEqual(['dom., 31 de jan.', '14:05'])
  expect([dataCurta('2027-01-31', 'es'), hora(9 * 60, 'es')]).toEqual(['dom, 31 ene', '9:00'])
})
