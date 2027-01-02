import type { Idioma } from '../dominio/tipos'

/** Frases para mostrar ao motorista. A pessoa lê no idioma dela; o motorista, em português (FR-035). */
export const FRASES: Record<Idioma, string>[] = [
  { pt: 'Por favor, me leve a este lugar.', en: 'Please take me to this place.', es: 'Por favor, lléveme a este lugar.' },
  { pt: 'Quanto custa a corrida, mais ou menos?', en: 'About how much is the ride?', es: '¿Cuánto cuesta el viaje, más o menos?' },
  { pt: 'Pode ligar o taxímetro, por favor?', en: 'Could you turn on the meter, please?', es: '¿Puede encender el taxímetro, por favor?' },
  { pt: 'Aceita cartão?', en: 'Do you take cards?', es: '¿Acepta tarjeta?' },
  { pt: 'Pode parar aqui, por favor.', en: 'You can stop here, please.', es: 'Puede parar aquí, por favor.' },
  { pt: 'Não falo português.', en: 'I don’t speak Portuguese.', es: 'No hablo portugués.' },
]
