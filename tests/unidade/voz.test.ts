import { expect, test } from 'vitest'
import { escolherVoz } from '../../src/servicos/voz'

const voz = (lang: string) => ({ lang }) as SpeechSynthesisVoice

test('FR-035: prefere a voz do Brasil, aceita outra em português e recusa outro idioma', () => {
  expect(escolherVoz([voz('en-US'), voz('pt-PT'), voz('pt-BR')])?.lang).toBe('pt-BR')
  expect(escolherVoz([voz('pt-PT'), voz('pt_BR')])?.lang).toBe('pt_BR')
  expect(escolherVoz([voz('en-US'), voz('pt-PT')])?.lang).toBe('pt-PT')
  expect(escolherVoz([voz('en-US'), voz('es-ES')])).toBeUndefined()
  expect(escolherVoz([])).toBeUndefined()
})
