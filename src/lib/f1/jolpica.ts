// Cliente da API Jolpica (sucessora da antiga Ergast): calendário, resultados e classificação.
// Documentação: https://github.com/jolpica/jolpica-f1
//
// Limites da API: cerca de 4 requisições por segundo e 500 por hora. Por isso:
// 1. o site NUNCA chama a API quando alguém visita uma página: o robô copia os dados
//    para o nosso banco uma vez por dia e as páginas leem do banco;
// 2. aqui esperamos um pouco entre uma chamada e outra.

const BASE = 'https://api.jolpi.ca/ergast/f1'
const PAUSE_MS = 350
const PAGE_SIZE = 100 // máximo que a API aceita por página

// --- Formato do JSON que a API devolve (só os campos que usamos) ---

export type ApiDriver = {
  driverId: string
  permanentNumber?: string
  code?: string
  givenName: string
  familyName: string
  dateOfBirth?: string
  nationality?: string
}

export type ApiConstructor = { constructorId: string; name: string; nationality?: string }

type ApiDateTime = { date: string; time?: string }

export type ApiRace = {
  season: string
  round: string
  raceName: string
  date: string
  time?: string
  Circuit: { circuitId: string; circuitName: string; Location: { locality: string; country: string } }
  FirstPractice?: ApiDateTime
  SecondPractice?: ApiDateTime
  ThirdPractice?: ApiDateTime
  Qualifying?: ApiDateTime
  Sprint?: ApiDateTime
  SprintQualifying?: ApiDateTime
}

export type ApiResult = {
  position: string
  positionText: string
  points: string
  grid?: string
  laps?: string
  status?: string
  Driver: ApiDriver
  Constructor: ApiConstructor
  Time?: { time: string }
  FastestLap?: { rank?: string; Time?: { time: string } }
}

export type ApiDriverStanding = {
  position?: string
  positionText: string
  points: string
  wins: string
  Driver: ApiDriver
  Constructors: ApiConstructor[]
}

export type ApiConstructorStanding = {
  position?: string
  positionText: string
  points: string
  wins: string
  Constructor: ApiConstructor
}

// --- Chamadas ---

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function get<T>(path: string, attempt = 1): Promise<T> {
  await sleep(PAUSE_MS)
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    // Boa educação com APIs gratuitas: dizer quem está chamando.
    headers: { 'User-Agent': 'crisenaferrari-site/1.0 (+https://crisenaferrari.com.br)', Accept: 'application/json' },
  })

  // 429 = "muitas requisições"; 403 = o firewall da API (Cloudflare) barrou uma
  // rajada de chamadas. Nos dois casos: espera cada vez mais e tenta de novo (até 3 vezes).
  if ((res.status === 429 || res.status === 403) && attempt <= 3) {
    await sleep(5000 * attempt)
    return get<T>(path, attempt + 1)
  }
  if (!res.ok) throw new Error(`Jolpica respondeu ${res.status} em ${path}`)

  const json = (await res.json()) as { MRData: T }
  return json.MRData
}

// A API divide listas grandes em páginas (limit/offset). Esta função busca todas.
async function getAllPages<T>(
  path: string,
  pick: (data: Record<string, unknown>) => { items: T[]; total: number },
): Promise<T[]> {
  const items: T[] = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const sep = path.includes('?') ? '&' : '?'
    const data = await get<Record<string, unknown>>(`${path}${sep}limit=${PAGE_SIZE}&offset=${offset}`)
    const page = pick(data)
    items.push(...page.items)
    if (offset + PAGE_SIZE >= page.total) return items
  }
}

type RaceTable = { RaceTable: { Races: ApiRace[] }; total: string }

// Calendário da temporada ("current" = a temporada atual, segundo a API).
export async function fetchCalendar(season: string | number = 'current') {
  const data = await get<RaceTable>(`/${season}.json?limit=${PAGE_SIZE}`)
  return data.RaceTable.Races
}

// Resultados de uma corrida (ou sprint) específica.
export async function fetchResults(season: number, round: number, type: 'race' | 'sprint') {
  const endpoint = type === 'race' ? 'results' : 'sprint'
  const key = type === 'race' ? 'Results' : 'SprintResults'
  const data = await get<{ RaceTable: { Races: Record<string, ApiResult[]>[] } }>(
    `/${season}/${round}/${endpoint}.json?limit=${PAGE_SIZE}`,
  )
  return data.RaceTable.Races[0]?.[key] ?? []
}

// Todos os resultados da temporada de uma vez (usado na carga inicial).
export async function fetchSeasonResults(season: number, type: 'race' | 'sprint') {
  const endpoint = type === 'race' ? 'results' : 'sprint'
  const key = type === 'race' ? 'Results' : 'SprintResults'
  // Cada "página" traz linhas de resultado; uma corrida pode vir dividida entre duas páginas.
  const races = await getAllPages<Record<string, unknown>>(`/${season}/${endpoint}.json`, (data) => {
    const table = data.RaceTable as { Races: Record<string, unknown>[] }
    return { items: table.Races, total: Number(data.total) }
  })
  // Junta as partes de uma mesma corrida.
  const byRound = new Map<number, ApiResult[]>()
  for (const race of races) {
    const round = Number(race.round)
    byRound.set(round, [...(byRound.get(round) ?? []), ...((race[key] as ApiResult[]) ?? [])])
  }
  return byRound
}

export async function fetchDriverStandings(season: number) {
  const data = await get<{
    StandingsTable: { StandingsLists: { round: string; DriverStandings: ApiDriverStanding[] }[] }
  }>(`/${season}/driverstandings.json?limit=${PAGE_SIZE}`)
  return data.StandingsTable.StandingsLists[0] ?? null
}

export async function fetchConstructorStandings(season: number) {
  const data = await get<{
    StandingsTable: { StandingsLists: { round: string; ConstructorStandings: ApiConstructorStanding[] }[] }
  }>(`/${season}/constructorstandings.json?limit=${PAGE_SIZE}`)
  return data.StandingsTable.StandingsLists[0] ?? null
}

// Junta data e hora da API ("2026-11-08" + "17:00:00Z") numa data ISO.
export const toIso = (dt?: ApiDateTime) =>
  dt ? new Date(`${dt.date}T${dt.time ?? '00:00:00Z'}`).toISOString() : null
