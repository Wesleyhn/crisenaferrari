import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/fans'
import { formatPoints, positionLabel, teamColor } from '@/lib/f1/format'
import { asDriver, asRace, asTeam, getCurrentSeason, getDriverSeason, getDriverStandings } from '@/lib/f1/queries'
import { asCar, getWecCars, getWecEvents, getWecSeason } from '@/lib/wec/queries'
import { payload } from '@/lib/payload'

// Dados do torcedor logado, para o cartão "Seu piloto" da home.
// A home é estática (igual para todo mundo); a parte pessoal vem daqui, pedida pelo navegador.
//
// "private, no-store": a resposta é de UMA pessoa. Sem isso, um cache no caminho
// (CDN, navegador) poderia mostrar o piloto de um torcedor para outro.
const headers = { 'Cache-Control': 'private, no-store' }

type OtherDriver = { slug: string; name: string; number: number | null; color: string; position: string | null; points: string | null }
type WecCarSummary = {
  number: string
  team: string | null
  model: string | null
  crew: string[]
  lastResult: { name: string; slug: string; result: string } | null
}

export type MeResponse = {
  displayName: string
  avatar: string | null
  fanSince: number | null
  otherDrivers: OtherDriver[]
  wecCar: WecCarSummary | null
  driver: {
    slug: string
    firstName: string
    lastName: string
    number: number | null
    headshotUrl: string | null
    team: string | null
    color: string
    position: string | null
    points: string | null
    wins: number
    podiums: number
    lastRace: { name: string; slug: string; result: string } | null
  } | null
}

export async function GET() {
  const user = await getAuthUser()
  if (!user) return NextResponse.json(null, { status: 401, headers })

  const { docs } = await (await payload()).find({
    collection: 'fans',
    where: { authId: { equals: user.id } },
    limit: 1,
    depth: 2, // favoriteDriver → team
  })
  const fan = docs[0]
  if (!fan) return NextResponse.json(null, { status: 404, headers })

  const season = await getCurrentSeason()
  const [otherDrivers, wecCar] = await Promise.all([
    summarizeOthers((fan.otherDrivers ?? []).map((d) => asDriver(d)).filter((d) => d !== null), season),
    summarizeWecCar(fan.wecCar ?? null),
  ])
  const profile = {
    displayName: fan.displayName,
    avatar: fan.avatar ?? null,
    fanSince: fan.fanSince ?? null,
    otherDrivers,
    wecCar,
  }

  const driver = asDriver(fan.favoriteDriver)
  if (!driver) return NextResponse.json({ ...profile, driver: null } satisfies MeResponse, { headers })

  const { results, standing, stats } = season
    ? await getDriverSeason(driver.id, season)
    : { results: [], standing: null, stats: { wins: 0, podiums: 0 } }
  const last = results.filter((r) => r.type === 'race').at(-1)
  const lastRace = asRace(last?.race)
  const team = asTeam(driver.team)

  const body: MeResponse = {
    ...profile,
    driver: {
      slug: driver.slug,
      firstName: driver.firstName,
      lastName: driver.lastName,
      number: driver.number ?? null,
      headshotUrl: driver.headshotUrl ?? null,
      team: team?.name ?? null,
      color: teamColor(team?.color),
      position: standing?.position ? `P${standing.position}` : null,
      points: standing ? formatPoints(standing.points) : null,
      wins: stats.wins,
      podiums: stats.podiums,
      lastRace: last && lastRace ? { name: lastRace.name, slug: lastRace.slug, result: positionLabel(last.positionText) } : null,
    },
  }
  return NextResponse.json(body, { headers })
}

// Os outros pilotos aparecem resumidos: posição e pontos vêm da classificação (uma consulta só).
async function summarizeOthers(drivers: NonNullable<ReturnType<typeof asDriver>>[], season: number | null) {
  if (drivers.length === 0) return []
  const standings = season ? await getDriverStandings(season) : []
  return drivers.map((d): OtherDriver => {
    const standing = standings.find((s) => s.driver.id === d.id)
    return {
      slug: d.slug,
      name: `${d.firstName} ${d.lastName}`,
      number: d.number ?? null,
      color: teamColor(asTeam(d.team)?.color),
      position: standing?.position ? `P${standing.position}` : null,
      points: standing ? formatPoints(standing.points) : null,
    }
  })
}

// O carro do WEC: dados do cadastro da temporada (se houver) e o último resultado dele.
async function summarizeWecCar(number: string | null): Promise<WecCarSummary | null> {
  if (!number) return null
  const season = await getWecSeason()
  const [cars, events] = await Promise.all([getWecCars(season), getWecEvents(season)])
  const car = cars.find((c) => String(c.number) === number) ?? null

  // Linha do resultado deste carro: ligada ao cadastro ou escrita como texto ("#51 Ferrari AF Corse").
  const isThisCar = (row: NonNullable<(typeof events)[number]['results']>[number]) =>
    (car && asCar(row.car)?.id === car.id) || (row.entrant ?? '').startsWith(`#${number} `)
  const last = [...events]
    .reverse()
    .map((event) => ({ event, row: (event.results ?? []).find(isThisCar) }))
    .find((item) => item.row)

  return {
    number,
    team: car?.team ?? null,
    model: car?.model ?? null,
    crew: (car?.drivers ?? []).map((d) => d.name),
    lastResult: last?.row
      ? { name: last.event.name, slug: last.event.slug ?? '', result: last.row.position ? `P${last.row.position}` : 'Abandonou' }
      : null,
  }
}
