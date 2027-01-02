import { diasDaViagem, somarDias } from './datas'
import type { Data } from './tipos'

// Feriados nacionais de Brasil, França e Estados Unidos, conferidos em 2027-01-02 com os calendários de 2027:
// BR: portaria do MGI, https://agenciagov.ebc.com.br/noticias/202612/mgi-estabelece-calendario-de-feriados-e-pontos-facultativos-de-2027
// FR: https://www.service-public.gouv.fr/particuliers/vosdroits/F2405?annee=2027
// US: https://www.wied.uscourts.gov/court-holidays-2027 (feriados federais; aqui, na data própria, e não no dia da folga)
export const FERIADOS = [
  'anoNovo', 'sextaSanta', 'segundaDePascoa', 'tiradentes', 'trabalho', 'ascensao', 'vitoria1945', 'segundaDePentecostes', 'independencia',
  'festaNacionalFrancesa', 'assuncao', 'aparecida', 'finados', 'todosOsSantos', 'republica', 'armisticio', 'conscienciaNegra', 'natal',
  'martinLutherKing', 'presidentes', 'memorial', 'juneteenth', 'independenciaEUA', 'trabalhoEUA', 'colombo', 'veteranos', 'acaoDeGracas',
] as const
export type Feriado = (typeof FERIADOS)[number]

const dois = (n: number) => String(n).padStart(2, '0')

/** Domingo de Páscoa no calendário gregoriano (algoritmo de Meeus, Jones e Butcher). */
function pascoa(ano: number): Data {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return `${ano}-${dois(Math.floor(n / 31))}-${dois((n % 31) + 1)}`
}
/** A enésima segunda (1) ou quinta (4) do mês. */
function enesimo(ano: number, mes: number, diaDaSemana: number, n: number): Data {
  const primeiro = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay()
  return `${ano}-${dois(mes)}-${dois(1 + ((diaDaSemana - primeiro + 7) % 7) + (n - 1) * 7)}`
}
const ultimaSegundaDeMaio = (ano: number): Data => somarDias(`${ano}-05-31`, -((new Date(Date.UTC(ano, 4, 31)).getUTCDay() + 6) % 7))

const REGRAS: Record<string, (ano: number) => [Feriado, Data][]> = {
  BR: (a) => [
    ['anoNovo', `${a}-01-01`], ['sextaSanta', somarDias(pascoa(a), -2)], ['tiradentes', `${a}-04-21`], ['trabalho', `${a}-05-01`],
    ['independencia', `${a}-09-07`], ['aparecida', `${a}-10-12`], ['finados', `${a}-11-02`], ['republica', `${a}-11-15`],
    ['conscienciaNegra', `${a}-11-20`], ['natal', `${a}-12-25`],
  ],
  FR: (a) => [
    ['anoNovo', `${a}-01-01`], ['segundaDePascoa', somarDias(pascoa(a), 1)], ['trabalho', `${a}-05-01`], ['vitoria1945', `${a}-05-08`],
    ['ascensao', somarDias(pascoa(a), 39)], ['segundaDePentecostes', somarDias(pascoa(a), 50)], ['festaNacionalFrancesa', `${a}-07-14`],
    ['assuncao', `${a}-08-15`], ['todosOsSantos', `${a}-11-01`], ['armisticio', `${a}-11-11`], ['natal', `${a}-12-25`],
  ],
  US: (a) => [
    ['anoNovo', `${a}-01-01`], ['martinLutherKing', enesimo(a, 1, 1, 3)], ['presidentes', enesimo(a, 2, 1, 3)], ['memorial', ultimaSegundaDeMaio(a)],
    ['juneteenth', `${a}-06-19`], ['independenciaEUA', `${a}-07-04`], ['trabalhoEUA', enesimo(a, 9, 1, 1)], ['colombo', enesimo(a, 10, 1, 2)],
    ['veteranos', `${a}-11-11`], ['acaoDeGracas', enesimo(a, 11, 4, 4)], ['natal', `${a}-12-25`],
  ],
}

export function feriadosDaViagem(codigoPais: string, inicio: Data, dias: number): { data: Data; feriado: Feriado }[] {
  const regra = REGRAS[codigoPais]
  if (!regra) return []
  const datas = diasDaViagem(inicio, dias)
  const anos = [...new Set(datas.map((d) => Number(d.slice(0, 4))))]
  return anos.flatMap(regra).filter(([, data]) => datas.includes(data)).map(([feriado, data]) => ({ data, feriado })).sort((a, b) => (a.data < b.data ? -1 : 1))
}

/** Minutos entre o nascer e o pôr do sol, pela latitude e pela data. Não depende de fuso nem de fonte externa. */
export function luzDoDia(lat: number, d: Data): number {
  const rad = Math.PI / 180
  const diaDoAno = (Date.parse(`${d}T00:00:00Z`) - Date.parse(`${d.slice(0, 4)}-01-01T00:00:00Z`)) / 86_400_000 + 1
  // Modelo CBM (Forsythe e outros, 1995): considera que a Terra anda mais depressa quando está mais perto do sol.
  const orbita = 0.2163108 + 2 * Math.atan(0.9671396 * Math.tan(0.0086 * (diaDoAno - 186)))
  const declinacao = Math.asin(0.39795 * Math.cos(orbita))
  // -0,833°: o sol tem tamanho, e o ar curva a luz dele.
  const cos = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(declinacao)) / (Math.cos(lat * rad) * Math.cos(declinacao))
  return Math.round((Math.acos(Math.min(1, Math.max(-1, cos))) / rad) * 8)
}
