import { cache } from 'react'
import { payload } from '@/lib/payload'
import type { Driver, DriverStanding, Race, Result, Team, TeamStanding } from '@/payload-types'

// Consultas que as páginas da F1 fazem no NOSSO banco (nunca nas APIs externas:
// quem fala com as APIs é o robô em sync.ts).
//
// `cache` do React: se duas partes da mesma página pedirem a mesma coisa
// (ex.: generateMetadata e a página), o banco é consultado uma vez só.

// Relações chegam como objeto quando a consulta usa depth >= 1.
// Estes helpers deixam o TypeScript seguro de que é objeto mesmo.
export const asDriver = (v: number | Driver | null | undefined) => (v && typeof v === 'object' ? v : null)
export const asTeam = (v: number | Team | null | undefined) => (v && typeof v === 'object' ? v : null)
export const asRace = (v: number | Race | null | undefined) => (v && typeof v === 'object' ? v : null)

// Temporada do CALENDÁRIO: a mais recente com GPs no banco. Vira o ano assim que as datas
// novas entram, meses antes da 1ª corrida. Para pontos e resultados, use getStandingsSeason.
export const getCurrentSeason = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'races',
    sort: '-season',
    limit: 1,
    depth: 0,
  })
  return docs[0]?.season ?? new Date().getFullYear()
})

// Temporada da CLASSIFICAÇÃO: a mais recente que já tem pontos. Entre o fim de um campeonato
// e a 1ª corrida do seguinte, continua no que terminou, em vez de mostrar tudo vazio.
export const getStandingsSeason = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'driver-standings',
    sort: '-season',
    limit: 1,
    depth: 0,
  })
  return docs[0]?.season ?? getCurrentSeason()
})

// Todas as temporadas com GPs no banco, da mais nova para a mais antiga.
export const getAllSeasons = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'races',
    where: { round: { equals: 1 } }, // uma linha por temporada
    sort: '-season',
    pagination: false,
    depth: 0,
    select: { season: true },
  })
  return docs.map((race) => race.season)
})

// ---------- GPs ----------

export const getSeasonRaces = cache(async (season: number) => {
  const { docs } = await (await payload()).find({
    collection: 'races',
    where: { season: { equals: season } },
    sort: 'round',
    pagination: false,
    depth: 0,
  })
  return docs
})

export const getRaceBySlug = cache(async (slug: string) => {
  const { docs } = await (await payload()).find({
    collection: 'races',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
})

export async function getAllRaceSlugs() {
  const { docs } = await (await payload()).find({
    collection: 'races',
    pagination: false,
    depth: 0,
    select: { slug: true },
  })
  return docs.map((race) => race.slug)
}

// Um GP continua "acontecendo" até 3 horas depois da largada.
const RACE_LENGTH_MS = 3 * 60 * 60 * 1000

// Próximo GP (ou o que está acontecendo agora). null = temporada encerrada.
export function findNextRace(races: Race[], now = new Date()) {
  return races.find((race) => new Date(race.raceStart).getTime() + RACE_LENGTH_MS > now.getTime()) ?? null
}

// Vencedor de cada GP da temporada: GP id → piloto e equipe.
export const getSeasonWinners = cache(async (season: number) => {
  const races = await getSeasonRaces(season)
  const { docs } = await (await payload()).find({
    collection: 'results',
    where: {
      type: { equals: 'race' },
      position: { equals: 1 },
      race: { in: races.map((r) => r.id) },
    },
    pagination: false,
    depth: 1,
  })
  return new Map(
    docs.map((result) => [
      typeof result.race === 'object' ? result.race.id : result.race,
      { driver: asDriver(result.driver), team: asTeam(result.team) },
    ]),
  )
})

// Resultados de um GP, separados em corrida e sprint, na ordem de chegada.
export const getRaceResults = cache(async (raceId: number) => {
  const { docs } = await (await payload()).find({
    collection: 'results',
    where: { race: { equals: raceId } },
    pagination: false,
    depth: 1,
  })
  const sorted = docs.sort(byPosition)
  return {
    race: sorted.filter((r) => r.type === 'race'),
    sprint: sorted.filter((r) => r.type === 'sprint'),
  }
})

// Quem não tem posição (desclassificado) vai para o fim, mantendo a ordem da API.
const byPosition = (a: Result, b: Result) => (a.position ?? 999) - (b.position ?? 999)

// ---------- Classificação ----------

export const getDriverStandings = cache(async (season: number) => {
  const { docs } = await (await payload()).find({
    collection: 'driver-standings',
    where: { season: { equals: season } },
    sort: 'position',
    pagination: false,
    depth: 1,
  })
  return docs as (DriverStanding & { driver: Driver })[]
})

export const getTeamStandings = cache(async (season: number) => {
  const { docs } = await (await payload()).find({
    collection: 'team-standings',
    where: { season: { equals: season } },
    sort: 'position',
    pagination: false,
    depth: 1,
  })
  return docs as (TeamStanding & { team: Team })[]
})

// ---------- Pilotos ----------

// Todos os pilotos do banco, para os formulários (/conta e bolão).
// Não use a classificação para isso: antes da 1ª corrida do ano ela está vazia, e quem
// salvasse o perfil nessa época perderia os pilotos escolhidos.
export const getAllDrivers = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'drivers',
    sort: 'firstName',
    pagination: false,
    depth: 1, // traz a equipe junto
  })
  return docs
})

export const getDriverBySlug = cache(async (slug: string) => {
  const { docs } = await (await payload()).find({
    collection: 'drivers',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1, // traz a equipe junto
  })
  return docs[0] ?? null
})

export async function getAllDriverSlugs() {
  const { docs } = await (await payload()).find({
    collection: 'drivers',
    pagination: false,
    depth: 0,
    select: { slug: true },
  })
  return docs.map((driver) => driver.slug)
}

// Resultados do piloto numa temporada, em ordem de etapa.
export async function getDriverSeason(driverId: number, season: number) {
  const races = await getSeasonRaces(season)
  const [{ docs }, standings] = await Promise.all([
    (await payload()).find({
      collection: 'results',
      where: { driver: { equals: driverId }, race: { in: races.map((r) => r.id) } },
      pagination: false,
      depth: 1,
    }),
    getDriverStandings(season),
  ])

  const results = docs.sort(
    (a, b) => (asRace(a.race)?.round ?? 0) - (asRace(b.race)?.round ?? 0) || (a.type === 'sprint' ? -1 : 1),
  )
  const raceResults = results.filter((r) => r.type === 'race')

  return {
    results,
    standing: standings.find((s) => s.driver.id === driverId) ?? null,
    stats: {
      starts: raceResults.filter((r) => r.positionText !== 'W').length,
      wins: raceResults.filter((r) => r.position === 1).length,
      podiums: raceResults.filter((r) => r.position && r.position <= 3).length,
      bestFinish: Math.min(...raceResults.map((r) => r.position ?? Infinity)),
      fastestLaps: raceResults.filter((r) => r.fastestLapRank === 1).length,
    },
  }
}
