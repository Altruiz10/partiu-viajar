import { expect, test } from 'vitest'
import { filtrarPorNome } from '../../src/dominio/busca'

const nomes = (texto: string) => filtrarPorNome(['São Paulo', 'Paulínia', 'Ouro Preto', 'Östersund'].map((nome) => ({ nome })), texto).map((x) => x.nome)

test('FR-001: a busca ignora acento e maiúscula, e quem começa com o texto vem antes', () => {
  expect(nomes('sao')).toEqual(['São Paulo'])
  expect(nomes('PAUL')).toEqual(['Paulínia', 'São Paulo'])
  expect(nomes('ost')).toEqual(['Östersund'])
  expect(nomes('  ')).toHaveLength(4)
  expect(nomes('xyz')).toEqual([])
})
