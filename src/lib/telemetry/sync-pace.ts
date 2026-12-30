import type { Payload } from 'payload'
import type { Race } from '@/payload-types'
import { fetchRaceControl, fetchSamples, fetchSessionDrivers, fetchSessionLaps, fetchSessionResult, fetchSessionStints } from './openf1'
import { buildPace, neutralPeriods } from './pace'
import { checkedTrace, referenceSpeed, type Trace } from './trace'

// A corrida de um GP: todas as voltas de cada piloto, e a telemetria só da mais rápida de cada um.
// Chamado por syncTelemetry (sync.ts), que escolhe o GP. null: a fonte ainda não tem a corrida.
export async function importPace(payload: Payload, race: Race, session: number) {
  const results = await fetchSessionResult(session)
  if (results.length === 0) return null
  const [openDrivers, laps, stints, messages] = [
    await fetchSessionDrivers(session),
    await fetchSessionLaps(session),
    await fetchSessionStints(session),
    await fetchRaceControl(session),
  ]
  const { docs: drivers } = await payload.find({ collection: 'drivers', pagination: false, depth: 0, select: { code: true } })
  const begins = laps.flatMap((l) => (l.date_start ? [new Date(l.date_start).getTime()] : []))
  if (begins.length === 0) return null
  const start = Math.min(...begins)
  const neutral = neutralPeriods(messages)

  // As voltas da classificação deste GP, para conferir a telemetria da corrida. Sem elas, a corrida entra sem esse gráfico.
  const { docs: quali } = await payload.find({ collection: 'telemetry-laps', where: { race: { equals: race.id } }, pagination: false, depth: 0, select: { trace: true } })
  const reference = referenceSpeed(quali.map((q) => q.trace as unknown as Trace).filter((t) => t.speed.length > 0))

  const rows = []
  const skipped: string[] = []
  for (const result of results) {
    const mine = <T extends { driver_number: number }>(list: T[]) => list.filter((x) => x.driver_number === result.driver_number)
    const info = openDrivers.find((d) => d.driver_number === result.driver_number)
    const code = info?.name_acronym
    const driver = drivers.find((d) => d.code === code)
    const own = mine(laps)
    // Quem não largou aparece no resultado, mas não tem volta para mostrar.
    if (!driver || own.filter((l) => l.lap_duration).length < 2) {
      skipped.push(code ?? String(result.driver_number))
      continue
    }

    const best = own
      .filter((l) => l.lap_number > 1 && !l.is_pit_out_lap && l.lap_duration && l.date_start && l.duration_sector_1 && l.duration_sector_2)
      .sort((a, b) => a.lap_duration! - b.lap_duration!)[0]
    let trace: Trace | null = null
    if (best && reference) {
      const from = new Date(best.date_start!)
      trace = checkedTrace(
        await fetchSamples(session, result.driver_number, from, best.lap_duration!),
        best.lap_duration!,
        best.duration_sector_1!,
        best.duration_sector_2!,
        reference,
      )
    }

    rows.push({
      apiId: `${race.season}-${race.round}-${code}`,
      race: race.id,
      driver: driver.id,
      teamName: info?.team_name ?? null,
      position: typeof result.position === 'number' ? result.position : null,
      status: result.dsq ? 'dsq' : result.dnf ? 'dnf' : null,
      laps: buildPace(own, mine(stints), neutral, start),
      bestLap: best ? Math.round(best.lap_duration! * 1000) : null,
      bestLapNumber: best?.lap_number ?? null,
      trace,
    })
  }
  if (rows.length < 2) return null

  // Só grava depois de baixar tudo, como na classificação.
  const { docs: old } = await payload.find({ collection: 'race-paces', where: { race: { equals: race.id } }, pagination: false, depth: 0, select: { apiId: true } })
  for (const data of rows) {
    const existing = old.find((o) => o.apiId === data.apiId)
    if (existing) await payload.update({ collection: 'race-paces', id: existing.id, data, depth: 0 })
    else await payload.create({ collection: 'race-paces', data, depth: 0 })
  }
  return { laps: rows.reduce((sum, r) => sum + r.laps.length, 0), skipped, noTrace: rows.filter((r) => !r.trace).map((r) => r.apiId) }
}
