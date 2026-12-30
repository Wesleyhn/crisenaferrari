import type { Payload } from 'payload'
import type { Race } from '@/payload-types'
import { fetchCarData, fetchQualifyings, fetchSessionDrivers, fetchSessionLaps, fetchSessionResult, type OpenSession } from './openf1'
import { buildTrace } from './trace'

// Robô da telemetria: depois de cada classificação, guarda a melhor volta de cada piloto.
// Um GP pede uns 26 dados à OpenF1, com pausa entre eles: leva cerca de 1 minuto. Por isso o robô diário
// (/api/cron/sync-f1) faz só um GP por vez, começando pelo mais recente.

export type TelemetryReport = { imported: { race: string; laps: number; skipped: string[] }[]; empty: string[]; ms: number }

const HOUR = 60 * 60 * 1000
// A OpenF1 libera os dados grátis 30 minutos depois do fim da sessão. Damos folga.
const READY_AFTER_MS = 3 * HOUR
const ms = (seconds: number) => Math.round(seconds * 1000)

type Options = {
  limit?: number // quantos GPs importar nesta rodada
  slug?: string // um GP só, mesmo que já tenha voltas (refaz)
  now?: Date
}

export async function syncTelemetry(payload: Payload, { limit = 1, slug, now = new Date() }: Options = {}): Promise<TelemetryReport> {
  const started = Date.now()
  const report: TelemetryReport = { imported: [], empty: [], ms: 0 }

  const races = await pendingRaces(payload, now, slug)
  const sessions = new Map<number, OpenSession[]>()

  for (const race of races) {
    if (report.imported.length >= limit) break
    if (!sessions.has(race.season)) sessions.set(race.season, await fetchQualifyings(race.season))
    const session = sessions.get(race.season)!.find((s) => !s.is_cancelled && sameDay(s.date_start, race.sessions?.qualifying))
    const result = session ? await importRace(payload, race, session.session_key) : null
    if (result) report.imported.push({ race: race.name, ...result })
    else report.empty.push(race.name) // a fonte ainda não publicou, ou não tem este GP
  }

  report.ms = Date.now() - started
  return report
}

// GPs da temporada mais recente com a classificação já disputada e sem voltas guardadas, do mais novo para o mais antigo.
async function pendingRaces(payload: Payload, now: Date, slug?: string): Promise<Race[]> {
  if (slug) return (await payload.find({ collection: 'races', where: { slug: { equals: slug } }, depth: 0, limit: 1 })).docs

  const { docs: races } = await payload.find({
    collection: 'races',
    where: { 'sessions.qualifying': { less_than: new Date(now.getTime() - READY_AFTER_MS).toISOString() } },
    sort: '-raceStart',
    pagination: false,
    depth: 0,
  })
  const season = races[0]?.season
  const recent = races.filter((r) => r.season === season)
  const { docs: laps } = await payload.find({
    collection: 'telemetry-laps',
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

  const rows = []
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
    const data = await fetchCarData(session, result.driver_number, start, new Date(start.getTime() + best * 1000))
    const trace = buildTrace(
      data.map((d) => ({ ...d, t: (new Date(d.date).getTime() - start.getTime()) / 1000 })),
      best,
      s1,
      s2,
    )
    if (!trace) {
      skipped.push(code!)
      continue
    }
    rows.push({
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
      trace,
    })
  }
  if (rows.length < 2) return null

  // Só grava depois de baixar tudo: um GP pela metade pareceria pronto e nunca seria completado.
  const { docs: old } = await payload.find({ collection: 'telemetry-laps', where: { race: { equals: race.id } }, pagination: false, depth: 0, select: { apiId: true } })
  for (const data of rows) {
    const existing = old.find((o) => o.apiId === data.apiId)
    if (existing) await payload.update({ collection: 'telemetry-laps', id: existing.id, data, depth: 0 })
    else await payload.create({ collection: 'telemetry-laps', data, depth: 0 })
  }
  return { laps: rows.length, skipped }
}

// A sessão da OpenF1 e o GP do nosso banco se encontram pelo horário da classificação.
const sameDay = (a: string, b?: string | null) => Boolean(b) && Math.abs(new Date(a).getTime() - new Date(b!).getTime()) < 12 * HOUR
