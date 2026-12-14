// Cliente da OpenWEC (https://www.openwec.com): API gratuita que organiza os dados
// oficiais de cronometragem do WEC (Al Kamel Systems). Projeto independente, não oficial.
// Usamos só os endereços públicos, que não pedem chave: etapas, sessões e resultados.
// Documentação: https://api.openwec.com/docs

const BASE = 'https://api.openwec.com/api/v1'
const TIMEOUT_MS = 20_000

export type OwEvent = { id: number; name: string; round: number }

export type OwSession = {
  id: number
  name: string
  session_type: string // "Practice", "Qualifying", "Race"...
  session_at: string | null // "2026-06-13 16:00:00+00"
}

export type OwResult = {
  position: number | null // posição GERAL (todas as classes juntas)
  car_number: string
  car_class: string // "HYPERCAR", "LMGT3", "LMP2"
  vehicle: string | null // "Ferrari 499P"
  team: string | null // "Ferrari AF Corse"
  status: string | null // "Classified", "Retired"...
  laps_completed: number | null
  drivers: { first_name: string; last_name: string }[]
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function get<T>(path: string, attempt = 1): Promise<T | null> {
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { 'User-Agent': 'crisenaferrari-site/1.0 (+https://crisenaferrari.com.br)', Accept: 'application/json' },
  })

  // 404 aqui é normal: "essa temporada/etapa ainda não tem dados".
  if (res.status === 404) return null
  // Servidor ocupado ou fora do ar por um instante: espera e tenta de novo (até 3 vezes).
  if ((res.status === 429 || res.status >= 500) && attempt <= 3) {
    await sleep(3000 * attempt)
    return get<T>(path, attempt + 1)
  }
  if (!res.ok) throw new Error(`OpenWEC respondeu ${res.status} em ${path}`)
  return (await res.json()) as T
}

export async function fetchSeasonEvents(season: number): Promise<OwEvent[]> {
  return (await get<OwEvent[]>(`/series/wec/seasons/${season}/events`)) ?? []
}

export async function fetchEvent(eventId: number) {
  return get<OwEvent & { sessions: OwSession[] }>(`/events/${eventId}`)
}

// A corrida é a última sessão do tipo "Race" (algumas etapas têm sessões de teste antes).
export const findRaceSession = (sessions: OwSession[]) =>
  sessions.filter((s) => s.session_type === 'Race').at(-1) ?? null

export async function fetchSessionResults(sessionId: number): Promise<OwResult[]> {
  const results: OwResult[] = []
  for (let page = 1; page <= 5; page++) {
    const data = await get<{ results: OwResult[]; has_more: boolean }>(
      `/sessions/${sessionId}/results?page=${page}&page_size=100`,
    )
    if (!data) break
    results.push(...data.results)
    if (!data.has_more) break
  }
  return results
}
