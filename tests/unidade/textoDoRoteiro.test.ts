import { expect, test } from 'vitest'
import { textoDoRoteiro } from '../../src/dominio/textoDoRoteiro'
import { lugar } from '../apoio/fabrica'

test('FR-025: o roteiro vira texto com dias, horários e nomes, na ordem', () => {
  const texto = textoDoRoteiro(
    'Ouro Preto, 2 dias',
    [
      { titulo: 'Dia 1 · seg., 1 de fev.', lugares: [lugar('a', { nome: 'Igreja' }), lugar('b', { nome: 'Museu' })] },
      { titulo: 'Dia 2 · ter., 2 de fev.', lugares: [] },
    ],
    { hora: (m) => `${Math.floor(m / 60)}h${m % 60 || ''}`, vazio: 'Sem paradas', rodape: 'Horários estimados.' },
  )
  expect(texto).toBe('Ouro Preto, 2 dias\n\nDia 1 · seg., 1 de fev.\n9h Igreja\n10h Museu\n\nDia 2 · ter., 2 de fev.\nSem paradas\n\nHorários estimados.')
})
