import { expect, test } from 'vitest'
import { dataLocal, dataValida, diasDaViagem, somarDias } from '../../src/dominio/datas'

test('caso de borda: a viagem atravessa mês e ano com dias seguidos', () => {
  expect(diasDaViagem('2026-12-30', 4)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  expect(somarDias('2028-02-28', 1)).toBe('2028-02-29')
  expect(somarDias('2027-02-28', 1)).toBe('2027-03-01')
})

test('caso de borda: horário de verão não repete nem pula dia', () => {
  // Nova York adianta o relógio em 14/3/2027 e atrasa em 7/11/2027.
  expect(diasDaViagem('2027-03-13', 3)).toEqual(['2027-03-13', '2027-03-14', '2027-03-15'])
  expect(diasDaViagem('2027-11-06', 3)).toEqual(['2027-11-06', '2027-11-07', '2027-11-08'])
})

test('a data de hoje é a do aparelho, não a de Greenwich', () => {
  expect(dataLocal(new Date(2027, 0, 1, 23, 50))).toBe('2027-01-01')
  expect(dataLocal(new Date(2027, 0, 1, 0, 10))).toBe('2027-01-01')
})

test('FR-042: data impossível é recusada', () => {
  expect(dataValida('2027-02-28')).toBe(true)
  for (const ruim of ['2027-02-29', '2027-13-01', '2027-1-1', 'amanhã', '', null, 20270101]) expect(dataValida(ruim)).toBe(false)
})
