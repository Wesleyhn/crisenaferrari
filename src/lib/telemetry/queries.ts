import { cache } from 'react'
import { asDriver, getRaceBySlug } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import type { Driver, RacePace, TelemetryLap } from '@/payload-types'
import type { PaceLap } from './pace'
import type { Trace } from './trace'

// trace null: a fonte não tem medições confiáveis daquela volta.
export type Lap = Omit<TelemetryLap, 'driver' | 'trace'> & { driver: Driver; trace: Trace | null }

export type Pace = Omit<RacePace, 'driver' | 'laps' | 'trace'> & { driver: Driver; laps: PaceLap[]; trace: Trace | null }

// GPs com telemetria da classificação (ou da corrida), do mais recente para o mais antigo.
export const getTelemetryRaces = cache(async (collection: 'telemetry-laps' | 'race-paces' = 'telemetry-laps') => {
  const p = await payload()
  const { docs: laps } = await p.find({ collection, pagination: false, depth: 0, select: { race: true } })
  const ids = [...new Set(laps.map((l) => l.race as number))]
  if (ids.length === 0) return []
  const { docs } = await p.find({ collection: 'races', where: { id: { in: ids } }, sort: '-raceStart', pagination: false, depth: 0 })
  return docs
})

// As voltas de um GP, na ordem da classificação.
export const getRaceLaps = cache(async (raceId: number): Promise<Lap[]> => {
  const { docs } = await (await payload()).find({
    collection: 'telemetry-laps',
    where: { race: { equals: raceId } },
    sort: 'position',
    pagination: false,
    depth: 1,
  })
  return docs.flatMap((doc) => {
    const driver = asDriver(doc.driver)
    const trace = doc.trace as unknown as Trace
    return driver ? [{ ...doc, driver, trace: trace.speed.length ? trace : null }] : []
  })
})

export async function getDuel(raceSlug: string, slugA: string, slugB: string) {
  const race = await getRaceBySlug(raceSlug)
  const laps = race ? await getRaceLaps(race.id) : []
  if (!race || laps.length < 2) return null
  const find = (slug: string) => laps.find((l) => l.driver.slug === slug)
  return { race, laps, a: find(slugA), b: find(slugB) }
}

// A corrida de cada piloto em um GP, na ordem de chegada.
export const getRacePaces = cache(async (raceId: number): Promise<Pace[]> => {
  const { docs } = await (await payload()).find({
    collection: 'race-paces',
    where: { race: { equals: raceId } },
    sort: 'position',
    pagination: false,
    depth: 1,
  })
  return docs.flatMap((doc) => {
    const driver = asDriver(doc.driver)
    return driver ? [{ ...doc, driver, laps: doc.laps as unknown as PaceLap[], trace: doc.trace as unknown as Trace | null }] : []
  })
})

export async function getPaceDuel(raceSlug: string, slugA: string, slugB: string) {
  const race = await getRaceBySlug(raceSlug)
  const paces = race ? await getRacePaces(race.id) : []
  if (!race || paces.length < 2) return null
  const find = (slug: string) => paces.find((p) => p.driver.slug === slug)
  return { race, paces, a: find(slugA), b: find(slugB) }
}

export const racer = (pace: Pace) => ({ name: pace.driver.lastName, laps: pace.laps, position: pace.position, status: pace.status })

// O que a comparação precisa saber de uma volta.
export const timed = (lap: Lap) => ({ name: lap.driver.lastName, lapTime: lap.lapTime, sector1: lap.sector1, sector2: lap.sector2, sector3: lap.sector3 })
