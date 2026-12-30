import { cache } from 'react'
import { asDriver, getRaceBySlug } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import type { Driver, TelemetryLap } from '@/payload-types'
import type { Trace } from './trace'

export type Lap = Omit<TelemetryLap, 'driver' | 'trace'> & { driver: Driver; trace: Trace }

// GPs com telemetria, do mais recente para o mais antigo.
export const getTelemetryRaces = cache(async () => {
  const p = await payload()
  const { docs: laps } = await p.find({ collection: 'telemetry-laps', pagination: false, depth: 0, select: { race: true } })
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
    return driver ? [{ ...doc, driver, trace: doc.trace as unknown as Trace }] : []
  })
})

export async function getDuel(raceSlug: string, slugA: string, slugB: string) {
  const race = await getRaceBySlug(raceSlug)
  const laps = race ? await getRaceLaps(race.id) : []
  if (!race || laps.length < 2) return null
  const find = (slug: string) => laps.find((l) => l.driver.slug === slug)
  return { race, laps, a: find(slugA), b: find(slugB) }
}

// O que a comparação precisa saber de uma volta.
export const timed = (lap: Lap) => ({ name: lap.driver.lastName, lapTime: lap.lapTime, sector1: lap.sector1, sector2: lap.sector2, sector3: lap.sector3 })
