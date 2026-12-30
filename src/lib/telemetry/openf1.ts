// Cliente da OpenF1 para a telemetria. Documentação: https://openf1.org
// Licença não comercial: a página é grátis, para todos, com o crédito à fonte. Não coloque atrás de assinatura.

import { CLOCK_SLACK, type Sample } from './trace'

const API = 'https://api.openf1.org/v1'
// O plano grátis aceita 30 pedidos por minuto. Um a cada 2,1 segundos fica logo abaixo disso.
const SPACING_MS = 2100
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
let lastCall = 0

async function get<T>(path: string): Promise<T[]> {
  for (let attempt = 1; ; attempt++) {
    await wait(Math.max(0, lastCall + SPACING_MS - Date.now()))
    lastCall = Date.now()
    const res = await fetch(`${API}/${path}`, { cache: 'no-store', signal: AbortSignal.timeout(30_000) })
    if (res.ok) return (await res.json()) as T[]
    if (res.status === 404) return [] // a OpenF1 responde 404 quando a busca não acha nada
    if (attempt === 3 || (res.status !== 429 && res.status < 500)) throw new Error(`OpenF1 respondeu ${res.status} em ${path.split('?')[0]}`)
    await wait(10_000 * attempt)
  }
}

export type OpenSession = { session_key: number; session_name: string; date_start: string; is_cancelled?: boolean }
export type OpenResult = { position: number | string | null; driver_number: number; duration: (number | null)[] | number | null; dnf?: boolean; dsq?: boolean }
export type OpenDriver = { driver_number: number; name_acronym: string; team_name: string | null }
export type OpenLap = {
  driver_number: number
  date_start: string | null
  lap_number: number
  is_pit_out_lap: boolean
  lap_duration: number | null
  duration_sector_1: number | null
  duration_sector_2: number | null
  duration_sector_3: number | null
}
export type OpenStint = { driver_number: number; lap_start: number; lap_end: number; compound: string | null; tyre_age_at_start: number | null }
export type OpenMessage = { date: string; category: string; flag: string | null; message: string }
export type OpenCarData = { date: string; speed: number; throttle: number; brake: number }

export const fetchSessions = (season: number, name: 'Qualifying' | 'Race') => get<OpenSession>(`sessions?year=${season}&session_name=${name}`)
export const fetchSessionResult = (session: number) => get<OpenResult>(`session_result?session_key=${session}`)
export const fetchSessionDrivers = (session: number) => get<OpenDriver>(`drivers?session_key=${session}`)
export const fetchSessionLaps = (session: number) => get<OpenLap>(`laps?session_key=${session}`)
export const fetchSessionStints = (session: number) => get<OpenStint>(`stints?session_key=${session}`)
export const fetchRaceControl = (session: number) => get<OpenMessage>(`race_control?session_key=${session}`)

// Só as medições daquela volta: a sessão inteira de um piloto passa de 15 mil linhas.
function fetchCarData(session: number, driver: number, from: Date, to: Date) {
  const iso = (date: Date) => date.toISOString().replace('Z', '')
  return get<OpenCarData>(`car_data?session_key=${session}&driver_number=${driver}&date%3E=${iso(from)}&date%3C=${iso(to)}`)
}

// As medições de uma volta, com o tempo contado a partir do início dela e uma folga dos dois lados.
export async function fetchSamples(session: number, driver: number, start: Date, seconds: number): Promise<Sample[]> {
  const from = start.getTime()
  const data = await fetchCarData(session, driver, new Date(from - CLOCK_SLACK * 1000), new Date(from + (seconds + CLOCK_SLACK) * 1000))
  return data.map((d) => ({ ...d, t: (new Date(d.date).getTime() - from) / 1000 }))
}
