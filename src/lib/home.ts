import { cache } from 'react'
import { payload } from '@/lib/payload'
import {
  asDriver,
  asTeam,
  getCurrentSeason,
  getDriverStandings,
  getRaceResults,
  getSeasonRaces,
  getStandingsSeason,
  getTeamStandings,
} from '@/lib/f1/queries'
import { FERRARI_SLUG } from '@/lib/f1/names'
import { getWecCars, getWecEvents, getWecSeason } from '@/lib/wec/queries'

// Tudo o que os blocos da home precisam, buscado de uma vez no servidor.
// A home é estática (refeita a cada hora), então isso roda no build/revalidação, não a cada visita.

export const getHomeF1 = cache(async () => {
  // Números e última corrida vêm da temporada com pontos; a agenda, do calendário mais novo.
  // Durante o ano são a mesma; nas férias, o calendário já é o do ano seguinte.
  const [season, calendarSeason] = await Promise.all([getStandingsSeason(), getCurrentSeason()])
  const [races, calendar, driverStandings, teamStandings] = await Promise.all([
    getSeasonRaces(season),
    getSeasonRaces(calendarSeason),
    getDriverStandings(season),
    getTeamStandings(season),
  ])

  // Última corrida que já tem resultado (o robô pode levar algumas horas para trazer).
  const now = Date.now()
  const past = races.filter((r) => new Date(r.raceStart).getTime() < now).reverse()
  let lastRace = null
  for (const race of past.slice(0, 3)) {
    const { race: results } = await getRaceResults(race.id)
    if (results.length > 0) {
      lastRace = { race, results }
      break
    }
  }

  // Pódios da Ferrari na temporada (corridas, sem sprint), no total e por piloto.
  const { docs: ferrariResults } = await (await payload()).find({
    collection: 'results',
    where: {
      type: { equals: 'race' },
      race: { in: races.map((r) => r.id) },
      'team.slug': { equals: FERRARI_SLUG },
    },
    pagination: false,
    depth: 0,
  })
  const podiums = ferrariResults.filter((r) => r.position && r.position <= 3)
  const podiumsByDriver = new Map<number, number>()
  for (const r of podiums) {
    const id = typeof r.driver === 'object' ? r.driver.id : r.driver
    podiumsByDriver.set(id, (podiumsByDriver.get(id) ?? 0) + 1)
  }

  const ferrariTeam = teamStandings.find((s) => s.team.slug === FERRARI_SLUG) ?? null
  const ferrariDrivers = driverStandings.filter((s) => asTeam(s.team ?? s.driver.team)?.slug === FERRARI_SLUG)

  return {
    season,
    calendar, // GPs da agenda
    driverStandings,
    teamStandings,
    lastRace,
    ferrari: {
      team: ferrariTeam,
      podiums: podiums.length,
      drivers: ferrariDrivers.map((s) => ({
        standing: s,
        driver: s.driver,
        team: asTeam(s.team ?? s.driver.team),
        podiums: podiumsByDriver.get(s.driver.id) ?? 0,
      })),
    },
  }
})

export const getHomeWec = cache(async () => {
  const season = await getWecSeason()
  const [events, cars] = await Promise.all([getWecEvents(season), getWecCars(season)])
  return { season, events, cars }
})

// Próximas corridas da F1 e do WEC juntas, em ordem de data.
export function listUpcoming(f1: HomeF1, wec: HomeWec, limit: number, now = new Date()) {
  return [
    ...f1.calendar.map((r) => ({
      key: `f1-${r.id}`,
      series: 'F1' as const,
      name: r.name,
      country: r.country,
      raceStart: r.raceStart,
      href: `/gp/${r.slug}`,
      detail: `Etapa ${r.round}`,
    })),
    ...wec.events.map((e) => ({
      key: `wec-${e.id}`,
      series: 'WEC' as const,
      name: e.name,
      country: e.country,
      raceStart: e.raceStart,
      href: `/wec/${e.slug}`,
      detail: [e.duration, `Etapa ${e.round}`].filter(Boolean).join(' · '),
    })),
  ]
    .filter((i) => new Date(i.raceStart).getTime() > now.getTime())
    .sort((a, b) => new Date(a.raceStart).getTime() - new Date(b.raceStart).getTime())
    .slice(0, limit)
}

export type HomeF1 = Awaited<ReturnType<typeof getHomeF1>>
export type HomeWec = Awaited<ReturnType<typeof getHomeWec>>
export { FERRARI_SLUG, asDriver, asTeam }
