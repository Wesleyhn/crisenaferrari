// Tradução e formatação dos dados da F1 para as páginas (a API vem em inglês).

const COUNTRIES: Record<string, [string, string]> = {
  // país na API → [nome em português, bandeira]
  Australia: ['Austrália', '🇦🇺'],
  Austria: ['Áustria', '🇦🇹'],
  Azerbaijan: ['Azerbaijão', '🇦🇿'],
  Bahrain: ['Bahrein', '🇧🇭'],
  Belgium: ['Bélgica', '🇧🇪'],
  Brazil: ['Brasil', '🇧🇷'],
  Canada: ['Canadá', '🇨🇦'],
  China: ['China', '🇨🇳'],
  France: ['França', '🇫🇷'],
  Hungary: ['Hungria', '🇭🇺'],
  Italy: ['Itália', '🇮🇹'],
  Japan: ['Japão', '🇯🇵'],
  Malaysia: ['Malásia', '🇲🇾'],
  Mexico: ['México', '🇲🇽'],
  Monaco: ['Mônaco', '🇲🇨'],
  Netherlands: ['Holanda', '🇳🇱'],
  Portugal: ['Portugal', '🇵🇹'],
  Qatar: ['Catar', '🇶🇦'],
  'Saudi Arabia': ['Arábia Saudita', '🇸🇦'],
  Singapore: ['Singapura', '🇸🇬'],
  Spain: ['Espanha', '🇪🇸'],
  Turkey: ['Turquia', '🇹🇷'],
  UAE: ['Emirados Árabes', '🇦🇪'],
  UK: ['Reino Unido', '🇬🇧'],
  USA: ['Estados Unidos', '🇺🇸'],
}

// Lista para campos de escolha no painel (ex.: país da etapa do WEC), em ordem alfabética.
export const countryOptions = Object.entries(COUNTRIES)
  .sort(([, [a]], [, [b]]) => a.localeCompare(b, 'pt-BR'))
  .map(([value, [label, flag]]) => ({ value, label: `${flag} ${label}` }))

export const countryPt = (country?: string | null) => (country ? (COUNTRIES[country]?.[0] ?? country) : '')
export const countryFlag = (country?: string | null) => (country ? (COUNTRIES[country]?.[1] ?? '🏁') : '🏁')

const NATIONALITIES: Record<string, [string, string]> = {
  Argentine: ['Argentino', '🇦🇷'],
  Australian: ['Australiano', '🇦🇺'],
  Austrian: ['Austríaco', '🇦🇹'],
  Belgian: ['Belga', '🇧🇪'],
  Brazilian: ['Brasileiro', '🇧🇷'],
  British: ['Britânico', '🇬🇧'],
  Canadian: ['Canadense', '🇨🇦'],
  Chinese: ['Chinês', '🇨🇳'],
  Danish: ['Dinamarquês', '🇩🇰'],
  Dutch: ['Holandês', '🇳🇱'],
  Finnish: ['Finlandês', '🇫🇮'],
  French: ['Francês', '🇫🇷'],
  German: ['Alemão', '🇩🇪'],
  Italian: ['Italiano', '🇮🇹'],
  Japanese: ['Japonês', '🇯🇵'],
  Mexican: ['Mexicano', '🇲🇽'],
  Monegasque: ['Monegasco', '🇲🇨'],
  'New Zealander': ['Neozelandês', '🇳🇿'],
  Spanish: ['Espanhol', '🇪🇸'],
  Swiss: ['Suíço', '🇨🇭'],
  Thai: ['Tailandês', '🇹🇭'],
  American: ['Americano', '🇺🇸'],
}

export const nationalityPt = (n?: string | null) => (n ? (NATIONALITIES[n]?.[0] ?? n) : '')
export const nationalityFlag = (n?: string | null) => (n ? (NATIONALITIES[n]?.[1] ?? '') : '')

const STATUS: Record<string, string> = {
  Finished: 'Completou',
  Lapped: 'Retardatário',
  Retired: 'Abandonou',
  Disqualified: 'Desclassificado',
  'Did not start': 'Não largou',
}
export const statusPt = (status?: string | null) => (status ? (STATUS[status] ?? status) : '')

// Posição como aparece na tabela: "1", "2"... ou a sigla quando não terminou.
export function positionLabel(positionText?: string | null) {
  switch (positionText) {
    case 'R':
      return 'AB' // abandonou
    case 'D':
      return 'DSQ'
    case 'W':
      return 'NL' // não largou (withdrawn)
    default:
      return positionText ?? '–'
  }
}

// Datas sempre no horário de Brasília, que é o do público do site.
const TZ = 'America/Sao_Paulo'

export const formatDay = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: TZ }).replace('.', '') : ''

export const formatDayLong = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', timeZone: TZ })
    : ''

// "sex"
export const formatWeekday = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { weekday: 'short', timeZone: TZ }).replace('.', '') : ''

export const formatTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: TZ }) : ''

export const formatBirth = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''

export const ageFrom = (iso?: string | null, now = new Date()) => {
  if (!iso) return null
  const birth = new Date(iso)
  let age = now.getUTCFullYear() - birth.getUTCFullYear()
  const beforeBirthday =
    now.getUTCMonth() < birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate())
  if (beforeBirthday) age--
  return age
}

// Cor da equipe ("ED1131") vira cor CSS; sem cor, usa um cinza neutro.
export const teamColor = (hex?: string | null) => (hex ? `#${hex}` : '#a7a7ac')

// "1:25:42.123" → fica igual; pontos "18" → "18", "0.5" → "0,5"
export const formatPoints = (points?: number | null) =>
  (points ?? 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
