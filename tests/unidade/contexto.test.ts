import { describe, expect, test } from 'vitest'
import { climaDaViagem, CLIMAS } from '../../src/dados/clima'
import { feriadosDaViagem, luzDoDia } from '../../src/dominio/contexto'

const ano = (pais: string, a: number) => [0, 1].flatMap((m) => feriadosDaViagem(pais, `${a}-${m ? '07' : '01'}-01`, m ? 184 : 181)).map((f) => f.data.slice(5))

describe('FR-024: feriados nacionais, conferidos nos calendários oficiais de 2027', () => {
  test('Brasil: os 10 feriados da portaria federal', () => {
    expect(ano('BR', 2027)).toEqual(['01-01', '03-26', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'])
  })
  test('França: os 11 do service-public.fr', () => {
    expect(ano('FR', 2027)).toEqual(['01-01', '03-29', '05-01', '05-06', '05-08', '05-17', '07-14', '08-15', '11-01', '11-11', '12-25'])
  })
  test('Estados Unidos: os 11 federais, na data própria', () => {
    expect(ano('US', 2027)).toEqual(['01-01', '01-18', '02-15', '05-31', '06-19', '07-04', '09-06', '10-11', '11-11', '11-25', '12-25'])
  })
  test('a Páscoa muda a cada ano', () => {
    expect(ano('FR', 2028)).toContain('04-17') // Páscoa em 16 de abril de 2028
    expect(ano('BR', 2026)).toContain('04-03')
  })
  test('viagem que vira o ano pega os feriados dos dois', () => {
    expect(feriadosDaViagem('BR', '2027-12-24', 10).map((f) => f.data)).toEqual(['2027-12-25', '2028-01-01'])
  })
  test('país sem dado conferido fica sem feriado, e não com um palpite', () => {
    expect(feriadosDaViagem('JP', '2027-01-01', 14)).toEqual([])
  })
})

describe('FR-024: horas de luz do dia', () => {
  test('perto de 12 h no equador e nos equinócios', () => {
    expect(Math.abs(luzDoDia(0, '2027-06-21') - 727)).toBeLessThanOrEqual(5)
    expect(Math.abs(luzDoDia(48.85, '2027-03-20') - 730)).toBeLessThanOrEqual(8)
  })
  test('Paris: cerca de 16 h 10 no solstício de junho e 8 h 15 no de dezembro', () => {
    expect(Math.abs(luzDoDia(48.85, '2027-06-21') - 970)).toBeLessThanOrEqual(8)
    expect(Math.abs(luzDoDia(48.85, '2027-12-21') - 495)).toBeLessThanOrEqual(8)
  })
  test('no sul as estações se invertem', () => {
    expect(luzDoDia(-22.9, '2027-12-21')).toBeGreaterThan(luzDoDia(-22.9, '2027-06-21'))
  })
  test('sol da meia-noite e noite polar', () => {
    expect(luzDoDia(78, '2027-06-21')).toBe(1440)
    expect(luzDoDia(78, '2027-12-21')).toBe(0)
  })
})

describe('FR-024: clima típico', () => {
  test('só nas quatro cidades da tela inicial, com fonte', () => {
    expect(Object.keys(CLIMAS).map(Number).sort()).toEqual([2988507, 3448439, 3451190, 5128581].sort())
    for (const c of Object.values(CLIMAS)) {
      expect(c.fonte).toMatch(/^https:/)
      expect(c.meses).toHaveLength(12)
      for (const [max, min, chuva, dias] of c.meses) {
        expect(max).toBeGreaterThan(min)
        expect(chuva).toBeGreaterThan(0)
        expect(dias).toBeLessThanOrEqual(31)
      }
    }
    expect(climaDaViagem(1, '2027-01-01', 3)).toBeUndefined()
  })
  test('São Paulo em janeiro confere com o INMET: 28,6 °C, 19,4 °C e 292 mm', () => {
    expect(climaDaViagem(3448439, '2027-01-10', 3)!.meses).toEqual([{ mes: 1, max: 29, min: 19, chuvaMm: 292, diasDeChuva: 17 }])
  })
  test('viagem que atravessa meses mostra os dois', () => {
    expect(climaDaViagem(2988507, '2027-01-31', 3)!.meses.map((m) => m.mes)).toEqual([1, 2])
  })
})
