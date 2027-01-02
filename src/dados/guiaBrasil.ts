import type { Data, Idioma } from '../dominio/tipos'

/** Os assuntos pedidos no FR-032, na ordem da tela. */
export const ASSUNTOS = ['entrada', 'dinheiro', 'internet', 'energia', 'transporte', 'seguranca', 'saude'] as const
export type Assunto = (typeof ASSUNTOS)[number]

interface Conferido {
  fontes: { nome: string; url: string }[]
  /** Dia em que os textos foram comparados com as fontes. Mudou um texto: conferir de novo e trocar a data. */
  conferidoEm: Data
}
const SEGURANCA_UK = { nome: 'GOV.UK', url: 'https://www.gov.uk/foreign-travel-advice/brazil/safety-and-security' }
const SMARTRAVELLER = { nome: 'Smartraveller', url: 'https://www.smartraveller.gov.au/destinations/brazil' }
const conferidoEm = '2027-01-02'

export const EMERGENCIA: Conferido & { telefones: { numero: string; nome: Record<Idioma, string> }[]; turista: Record<Idioma, string> } = {
  telefones: [
    { numero: '190', nome: { en: 'Police', pt: 'Polícia', es: 'Policía' } },
    { numero: '192', nome: { en: 'Ambulance', pt: 'Ambulância (SAMU)', es: 'Ambulancia' } },
    { numero: '193', nome: { en: 'Fire and rescue', pt: 'Bombeiros', es: 'Bomberos' } },
    { numero: '180', nome: { en: 'Violence against women', pt: 'Violência contra a mulher', es: 'Violencia contra la mujer' } },
  ],
  turista: {
    en: 'Rio de Janeiro, São Paulo and some large airports have tourist police who speak English.',
    pt: 'Rio de Janeiro, São Paulo e alguns aeroportos grandes têm polícia para turistas, com atendimento em inglês.',
    es: 'Río de Janeiro, São Paulo y algunos aeropuertos grandes tienen policía para turistas, con atención en inglés.',
  },
  fontes: [
    { nome: 'GOV.UK', url: 'https://www.gov.uk/foreign-travel-advice/brazil/getting-help' },
    { nome: 'gov.br', url: 'https://www.gov.br/pt-br/servicos/denunciar-e-buscar-ajuda-a-vitimas-de-violencia-contra-mulheres' },
    SMARTRAVELLER,
  ],
  conferidoEm,
}

export const GUIA: (Conferido & { id: Assunto; textos: Record<Idioma, { titulo: string; itens: string[] }> })[] = [
  {
    id: 'entrada',
    textos: {
      en: { titulo: 'Visa and documents', itens: [
        'With a US, Canadian or Australian passport, you need an e-visa. Apply online before the trip.',
        'For other passports, the rule depends on the country. Ask the Brazilian consulate.',
        'Carry a copy of your passport and, if you have one, another photo ID.',
      ] },
      pt: { titulo: 'Visto e documentos', itens: [
        'Com passaporte dos Estados Unidos, do Canadá ou da Austrália, é preciso ter visto eletrônico. Peça pela internet antes da viagem.',
        'Para outros passaportes, a regra depende do país. Consulte o consulado do Brasil.',
        'Ande com uma cópia do passaporte e, se tiver, outro documento com foto.',
      ] },
      es: { titulo: 'Visa y documentos', itens: [
        'Con pasaporte de Estados Unidos, Canadá o Australia, necesitas visa electrónica. Pídela por internet antes del viaje.',
        'Para otros pasaportes, la regla depende del país. Consulta al consulado de Brasil.',
        'Lleva una copia del pasaporte y, si tienes, otro documento con foto.',
      ] },
    },
    fontes: [{ nome: 'eVisa Brazil', url: 'https://brazil.vfsevisa.com/' }, SEGURANCA_UK],
    conferidoEm,
  },
  {
    id: 'dinheiro',
    textos: {
      en: { titulo: 'Money and payments', itens: [
        'Pix is Brazil’s instant payment. It works inside the app of a bank or payment company where you have an account.',
        'Some foreign wallets also pay Pix QR codes: Mercado Pago does it for customers from Argentina. Ask yours before the trip.',
        'Check the amount on the card machine before you pay, and keep your card in sight.',
        'The 10% service charge in restaurants is optional.',
      ] },
      pt: { titulo: 'Dinheiro e pagamentos', itens: [
        'Pix é o pagamento instantâneo do Brasil. Ele funciona no aplicativo do banco ou da empresa de pagamento em que você tem conta.',
        'Algumas carteiras estrangeiras também pagam QR Code de Pix: o Mercado Pago faz isso para clientes da Argentina. Pergunte à sua antes da viagem.',
        'Confira o valor na maquininha antes de pagar e não perca o cartão de vista.',
        'A taxa de serviço de 10% nos restaurantes é opcional.',
      ] },
      es: { titulo: 'Dinero y pagos', itens: [
        'Pix es el pago instantáneo de Brasil. Funciona en la aplicación del banco o de la empresa de pagos donde tienes cuenta.',
        'Algunas billeteras extranjeras también pagan códigos QR de Pix: Mercado Pago lo hace para clientes de Argentina. Pregunta a la tuya antes del viaje.',
        'Revisa el monto en la terminal antes de pagar y no pierdas de vista tu tarjeta.',
        'El cargo por servicio del 10% en los restaurantes es opcional.',
      ] },
    },
    fontes: [
      { nome: 'Banco Central do Brasil', url: 'https://www.bcb.gov.br/content/cidadaniafinanceira/documentos_cidadania/Cartilha_Migrantes_Refugiados/cartilha_BC_INGLES.pdf' },
      { nome: 'Panrotas', url: 'https://www.panrotas.com.br/mercado/tecnologia/2025/12/comercio-no-brasil-comecara-a-aceitar-pagamento-via-pix-de-turistas-argentinos-veja-como_224005.html' },
      { nome: 'Idec', url: 'https://idec.org.br/node/19969' },
      SEGURANCA_UK,
    ],
    conferidoEm,
  },
  {
    id: 'internet',
    textos: {
      en: { titulo: 'Phone and internet', itens: [
        'Registering a regular prepaid SIM asks for a CPF, the Brazilian tax number.',
        'There are plans for visitors: Vivo sells an eSIM with just your passport number, and you can sign up before you arrive.',
      ] },
      pt: { titulo: 'Celular e internet', itens: [
        'O cadastro do chip pré-pago comum pede CPF.',
        'Há planos para visitantes: a Vivo vende um eSIM só com o número do passaporte, e dá para contratar antes de chegar.',
      ] },
      es: { titulo: 'Celular e internet', itens: [
        'El registro del chip prepago común pide el CPF, el número fiscal brasileño.',
        'Hay planes para visitantes: Vivo vende una eSIM solo con el número de pasaporte, y puedes contratarla antes de llegar.',
      ] },
    },
    fontes: [
      { nome: 'Anatel', url: 'https://www.gov.br/anatel/pt-br/dados/utilidade-publica/cadastro-pre-pago' },
      { nome: 'Canaltech', url: 'https://canaltech.com.br/telecom/com-mais-estrangeiros-vindo-ao-brasil-vivo-lanca-plano-5g-para-quem-nao-tem-cpf/' },
    ],
    conferidoEm,
  },
  {
    // Texto revisado pelo Ruiz em 2027-01-02, sem citar cidades. Mudou uma palavra: nova revisão antes de publicar (FR-033).
    id: 'energia',
    textos: {
      en: { titulo: 'Plugs and voltage', itens: [
        'Brazil uses type N sockets, with three round holes. Slim European plugs with two round pins (type C) fit. For other plugs, bring an adapter.',
        'Voltage changes from city to city, and one building can have two voltages. Ask at your hotel before plugging in.',
        'Read the label on your charger. If it says 100–240 V, an adapter is enough.',
        'An adapter does not change the voltage. A device made only for 110 or 127 V can burn out on 220 V.',
      ] },
      pt: { titulo: 'Tomada e voltagem', itens: [
        'O Brasil usa a tomada tipo N, com três furos redondos. O plugue europeu fino, de dois pinos redondos (tipo C), encaixa. Para os outros, traga um adaptador.',
        'A voltagem muda de cidade para cidade, e um mesmo imóvel pode ter duas voltagens. Pergunte no hotel antes de ligar algo.',
        'Leia a etiqueta do carregador. Se ela disser 100–240 V, basta o adaptador.',
        'O adaptador não muda a voltagem. Um aparelho feito só para 110 ou 127 V pode queimar em 220 V.',
      ] },
      es: { titulo: 'Enchufes y voltaje', itens: [
        'Brasil usa el enchufe tipo N, con tres orificios redondos. El enchufe europeo fino, de dos clavijas redondas (tipo C), encaja. Para los demás, trae un adaptador.',
        'El voltaje cambia de ciudad en ciudad, y un mismo edificio puede tener dos voltajes. Pregunta en tu hotel antes de enchufar algo.',
        'Lee la etiqueta del cargador. Si dice 100–240 V, basta con el adaptador.',
        'El adaptador no cambia el voltaje. Un aparato hecho solo para 110 o 127 V puede quemarse en 220 V.',
      ] },
    },
    fontes: [
      { nome: 'World Standards', url: 'https://www.worldstandards.eu/electricity/plug-voltage-by-country/brazil' },
      { nome: 'Neoenergia', url: 'https://www.neoenergia.com/w/110v-ou-220v-curiosidades-diferencas-e-como-escolher-a-ideal' },
      { nome: 'Electrical Safety First', url: 'https://www.electricalsafetyfirst.org.uk/guides-and-advice/for-travelling/travel-adaptor-for-brazil/' },
    ],
    conferidoEm,
  },
  {
    id: 'transporte',
    textos: {
      en: { titulo: 'Getting around', itens: [
        'Book rides in the official app. At airports, watch out for people posing as app drivers.',
        'Most airports have authorized taxi booths. Do not hail taxis on the street.',
        'In your itinerary, open a stop and tap “Show to driver” to display its name in Portuguese.',
      ] },
      pt: { titulo: 'Como se locomover', itens: [
        'Peça corridas pelo aplicativo oficial. Nos aeroportos, desconfie de quem se apresenta como motorista de aplicativo.',
        'A maioria dos aeroportos tem guichê de táxi autorizado. Não chame táxi na rua.',
        'No roteiro, abra uma parada e toque em “Mostrar ao motorista” para exibir o nome dela em português.',
      ] },
      es: { titulo: 'Cómo moverse', itens: [
        'Pide viajes en la aplicación oficial. En los aeropuertos, desconfía de quien dice ser conductor de aplicación.',
        'La mayoría de los aeropuertos tiene puestos de taxi autorizados. No pares taxis en la calle.',
        'En tu itinerario, abre una parada y toca “Mostrar al conductor” para ver su nombre en portugués.',
      ] },
    },
    fontes: [SEGURANCA_UK],
    conferidoEm,
  },
  {
    id: 'seguranca',
    textos: {
      en: { titulo: 'Safety', itens: [
        'Phones are a common target for thieves. Avoid using yours on the street.',
        'If someone tries to rob you, do not resist. Hand over your things.',
        'Stay off city beaches after dark, and leave valuables and your passport behind when you go by day.',
        'Buy your own drinks and keep them in sight. Be careful with spirits: some have been contaminated with methanol, which can kill.',
        'Criminals have used dating apps to target foreigners. Be careful when you meet someone.',
      ] },
      pt: { titulo: 'Segurança', itens: [
        'O celular é alvo comum de ladrões. Evite usar o seu na rua.',
        'Em um assalto, não reaja. Entregue o que pedirem.',
        'Não vá a praias urbanas depois que escurece. De dia, não leve objetos de valor nem o passaporte.',
        'Compre a sua própria bebida e não a perca de vista. Cuidado com destilados: houve casos de contaminação por metanol, que pode matar.',
        'Criminosos já usaram aplicativos de encontro para atrair estrangeiros. Tenha cuidado ao encontrar alguém.',
      ] },
      es: { titulo: 'Seguridad', itens: [
        'El celular es un blanco común de los ladrones. Evita usar el tuyo en la calle.',
        'En un asalto, no te resistas. Entrega lo que te pidan.',
        'No vayas a playas urbanas cuando oscurece. De día, no lleves objetos de valor ni el pasaporte.',
        'Compra tu propia bebida y no la pierdas de vista. Cuidado con los destilados: hubo casos de contaminación con metanol, que puede matar.',
        'Hubo delincuentes que usaron aplicaciones de citas para atraer a extranjeros. Ten cuidado al encontrarte con alguien.',
      ] },
    },
    fontes: [SEGURANCA_UK, SMARTRAVELLER],
    conferidoEm,
  },
  {
    id: 'saude',
    textos: {
      en: { titulo: 'Health', itens: [
        'Brazil does not ask for proof of vaccination to enter.',
        'The yellow fever vaccine is recommended for some areas. Take it at least 10 days before the trip.',
        'Foreigners are entitled to emergency care in public hospitals. Waits can be long.',
      ] },
      pt: { titulo: 'Saúde', itens: [
        'O Brasil não exige comprovante de vacina para entrar.',
        'A vacina de febre amarela é recomendada para algumas áreas. Tome pelo menos 10 dias antes da viagem.',
        'Estrangeiros têm direito a atendimento de emergência nos hospitais públicos. A espera pode ser longa.',
      ] },
      es: { titulo: 'Salud', itens: [
        'Brasil no exige comprobante de vacunación para entrar.',
        'La vacuna contra la fiebre amarilla se recomienda para algunas zonas. Póntela al menos 10 días antes del viaje.',
        'Los extranjeros tienen derecho a atención de emergencia en hospitales públicos. La espera puede ser larga.',
      ] },
    },
    fontes: [
      { nome: 'Ministério da Saúde', url: 'https://www.gov.br/saude/pt-br/vacinacao/viajantes' },
      { nome: 'GOV.UK', url: 'https://www.gov.uk/foreign-travel-advice/brazil/health' },
    ],
    conferidoEm,
  },
]
