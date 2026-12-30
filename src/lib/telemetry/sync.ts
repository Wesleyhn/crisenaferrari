import type { Payload } from 'payload'
import type { Race } from '@/payload-types'
import { fetchSamples, fetchSessionDrivers, fetchSessionLaps, fetchSessionResult, fetchSessions, type OpenSession } from './openf1'
import { importPace } from './sync-pace'
import { buildTrace, checkedTrace, referenceSpeed, type Trace } from './trace'

// Robô da telemetria: depois da classificação, guarda a melhor volta de cada piloto; depois da corrida, todas as voltas.
// Cada sessão pede uns 26 dados à OpenF1, com pausa entre eles: leva cerca de 1 minuto. Por isso o robô diário
// (/api/cron/sync-f1) faz só uma classificação e uma corrida por vez, começando pela mais recente.

export type TelemetryReport = { imported: { race: string; laps: number; skipped: string[]; noTrace: string[] }[]; empty: string[]; ms: number }

const HOUR = 60 * 60 * 1000
// A OpenF1 libera os dados grátis 30 minutos depois do fim da sessão. Damos folga, e mais ainda para a corrida, que dura mais.
const KINDS = {
  qualifying: { table: 'telemetry-laps', session: 'Qualifying', date: 'sessions.qualifying', readyAfter: 3 * HOUR, run: importRace },
  race: { table: 'race-paces', session: 'Race', date: 'raceStart', readyAfter: 5 * HOUR, run: importPace },
} as const
export type Kind = keyof typeof KINDS
const ms = (seconds: number) => Math.round(seconds * 1000)

type Options = {
  kind?: Kind // classificação (padrão) ou corrida
  limit?: number // quantos GPs importar nesta rodada
  slug?: string // um GP só, mesmo que já tenha voltas (refaz)
  now?: Date
}

export async function syncTelemetry(payload: Payload, { kind = 'qualifying', limit = 1, slug, now = new Date() }: Options = {}): Promise<TelemetryReport> {
  const started = Date.now()
  const report: TelemetryReport = { imported: [], empty: [], ms: 0 }

  const races = await pendingRaces(payload, kind, now, slug)
  const sessions = new Map<number, OpenSession[]>()

  for (const race of races) {
    if (report.imported.length >= limit) break
    if (!sessions.has(race.season)) sessions.set(race.season, await fetchSessions(race.season, KINDS[kind].session))
    const session = sessions.get(race.season)!.find((s) => !s.is_cancelled && sameDay(s.date_start, kind === 'race' ? race.raceStart : race.sessions?.qualifying))
    const result = session ? await KINDS[kind].run(payload, race, session.session_key) : null
    if (result) report.imported.push({ race: race.name, ...result })
    else report.empty.push(race.name) // a fonte ainda não publicou, ou não tem este GP
  }

  report.ms = Date.now() - started
  return report
}

// GPs da temporada mais recente com a sessão já disputada e sem voltas guardadas, do mais novo para o mais antigo.
async function pendingRaces(payload: Payload, kind: Kind, now: Date, slug?: string): Promise<Race[]> {
  if (slug) return (await payload.find({ collection: 'races', where: { slug: { equals: slug } }, depth: 0, limit: 1 })).docs

  const { table, date, readyAfter } = KINDS[kind]
  const { docs: races } = await payload.find({
    collection: 'races',
    where: { [date]: { less_than: new Date(now.getTime() - readyAfter).toISOString() } },
    sort: '-raceStart',
    pagination: false,
    depth: 0,
  })
  const season = races[0]?.season
  const recent = races.filter((r) => r.season === season)
  const { docs: laps } = await payload.find({
    collection: table,
    where: { race: { in: recent.map((r) => r.id) } },
    pagination: false,
    depth: 0,
    select: { race: true },
  })
  const done = new Set(laps.map((l) => l.race))
  return recent.filter((r) => !done.has(r.id))
}

async function importRace(payload: Payload, race: Race, session: number) {
  const results = await fetchSessionResult(session)
  if (results.length === 0) return null
  const [openDrivers, laps] = [await fetchSessionDrivers(session), await fetchSessionLaps(session)]
  const { docs: drivers } = await payload.find({ collection: 'drivers', pagination: false, depth: 0, select: { code: true } })

  const found = []
  const skipped: string[] = []
  for (const result of results) {
    const info = openDrivers.find((d) => d.driver_number === result.driver_number)
    const code = info?.name_acronym
    // Pela sigla, e não pelo número: o número do carro muda de um ano para o outro.
    const driver = drivers.find((d) => d.code === code)
    // O tempo oficial de cada parte (Q1, Q2 e Q3). Ele já desconta volta anulada por limite de pista.
    const times = [result.duration].flat()
    const best = Math.min(...times.filter((t): t is number => typeof t === 'number' && t > 0))
    const lap = laps.find((l) => l.driver_number === result.driver_number && l.lap_duration === best)
    const [s1, s2, s3] = [lap?.duration_sector_1, lap?.duration_sector_2, lap?.duration_sector_3]
    if (!driver || !lap?.date_start || !s1 || !s2 || !s3) {
      skipped.push(code ?? String(result.driver_number))
      continue
    }

    const start = new Date(lap.date_start)
    const samples = await fetchSamples(session, result.driver_number, start, best)
    const data = {
      apiId: `${race.season}-${race.round}-${code}`,
      race: race.id,
      driver: driver.id,
      teamName: info?.team_name ?? null,
      position: typeof result.position === 'number' ? result.position : null, // às vezes vem um texto, como "RT"
      phase: times.indexOf(best) + 1,
      lapTime: ms(best),
      sector1: ms(s1),
      sector2: ms(s2),
      sector3: ms(s3),
    }
    found.push({ samples, best, s1, s2, data })
  }
  if (found.length < 2) return null

  const reference = referenceSpeed(found.flatMap((f) => buildTrace(f.samples, f.best, f.s1, f.s2) ?? []))
  const rows = found.map(({ samples, best, s1, s2, data }) => {
    const trace = reference ? checkedTrace(samples, best, s1, s2, reference) : null
    return { ...data, trace: trace ?? NO_TRACE }
  })

  // Só grava depois de baixar tudo: um GP pela metade pareceria pronto e nunca seria completado.
  const { docs: old } = await payload.find({ collection: 'telemetry-laps', where: { race: { equals: race.id } }, pagination: false, depth: 0, select: { apiId: true } })
  for (const data of rows) {
    const existing = old.find((o) => o.apiId === data.apiId)
    if (existing) await payload.update({ collection: 'telemetry-laps', id: existing.id, data, depth: 0 })
    else await payload.create({ collection: 'telemetry-laps', data, depth: 0 })
  }
  return { laps: rows.length, skipped, noTrace: rows.filter((r) => r.trace === NO_TRACE).map((r) => r.apiId) }
}

// Sem medições confiáveis: os tempos e os setores continuam valendo, e a página esconde o gráfico.
const NO_TRACE: Trace = { speed: [], throttle: [], brake: [], sectors: [0, 0] }

// A sessão da OpenF1 e o GP do nosso banco se encontram pelo horário.
const sameDay = (a: string, b?: string | null) => Boolean(b) && Math.abs(new Date(a).getTime() - new Date(b!).getTime()) < 12 * HOUR
