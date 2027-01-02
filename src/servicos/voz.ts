import { useSyncExternalStore } from 'react'

const codigo = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()

/** A voz do Brasil; na falta dela, outra em português. O Android escreve `pt_BR`. */
export const escolherVoz = (vozes: SpeechSynthesisVoice[]) =>
  vozes.find((v) => codigo(v) === 'pt-br') ?? vozes.find((v) => /^pt(-|$)/.test(codigo(v)))

const sintese = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined)
// Em vários navegadores a lista chega vazia e se completa depois, com este evento.
const assinar = (avisar: () => void) => {
  sintese()?.addEventListener?.('voiceschanged', avisar)
  return () => sintese()?.removeEventListener?.('voiceschanged', avisar)
}
export const useTemVoz = () => useSyncExternalStore(assinar, () => !!escolherVoz(sintese()?.getVoices() ?? []))

export function falar(texto: string) {
  const s = sintese()
  const voz = escolherVoz(s?.getVoices() ?? [])
  if (!s || !voz) return
  s.cancel()
  const fala = new SpeechSynthesisUtterance(texto)
  fala.voice = voz
  fala.lang = voz.lang
  fala.rate = 0.9
  s.speak(fala)
}
export const calar = () => sintese()?.cancel()
