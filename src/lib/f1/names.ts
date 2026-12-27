import { slugifyPtBr } from '../slugify.ts'

// Nomes dos GPs em português, pelo nome que vem da API.
const GP_NAMES: Record<string, string> = {
  'Australian Grand Prix': 'GP da Austrália',
  'Chinese Grand Prix': 'GP da China',
  'Japanese Grand Prix': 'GP do Japão',
  'Bahrain Grand Prix': 'GP do Bahrein',
  'Bahrain Grand Prix in Malaysia': 'GP do Bahrein (Malásia)',
  'Saudi Arabian Grand Prix': 'GP da Arábia Saudita',
  'Miami Grand Prix': 'GP de Miami',
  'Emilia Romagna Grand Prix': 'GP da Emília-Romanha',
  'Canadian Grand Prix': 'GP do Canadá',
  'Monaco Grand Prix': 'GP de Mônaco',
  'Barcelona Grand Prix': 'GP de Barcelona',
  'Spanish Grand Prix': 'GP da Espanha',
  'Portuguese Grand Prix': 'GP de Portugal',
  'Austrian Grand Prix': 'GP da Áustria',
  'British Grand Prix': 'GP da Grã-Bretanha',
  'Belgian Grand Prix': 'GP da Bélgica',
  'Hungarian Grand Prix': 'GP da Hungria',
  'Dutch Grand Prix': 'GP da Holanda',
  'Italian Grand Prix': 'GP da Itália',
  'Azerbaijan Grand Prix': 'GP do Azerbaijão',
  'Turkish Grand Prix': 'GP da Turquia',
  'Singapore Grand Prix': 'GP de Singapura',
  'United States Grand Prix': 'GP dos Estados Unidos',
  'Mexico City Grand Prix': 'GP da Cidade do México',
  'Brazilian Grand Prix': 'GP do Brasil',
  'São Paulo Grand Prix': 'GP de São Paulo',
  'Las Vegas Grand Prix': 'GP de Las Vegas',
  'Qatar Grand Prix': 'GP do Catar',
  'Abu Dhabi Grand Prix': 'GP de Abu Dhabi',
}

// GP novo que não está na lista? Fica "GP de <nome em inglês>" até alguém traduzir aqui.
export const gpNamePt = (apiName: string) =>
  GP_NAMES[apiName] ?? `GP de ${apiName.replace(/ Grand Prix.*$/, '')}`

// "GP da Itália", 2026 → "2026-italia"
export const raceSlug = (season: number, namePt: string) =>
  `${season}-${slugifyPtBr(namePt.replace(/^GP (da|do|de|dos|das) /, ''))}`

// IDs da API usam "_" ("max_verstappen", "red_bull"); na URL fica melhor com "-".
export const apiIdToSlug = (apiId: string) => apiId.replace(/_/g, '-')

// Endereço (slug) da Ferrari na tabela de equipes.
export const FERRARI_SLUG = 'ferrari'
