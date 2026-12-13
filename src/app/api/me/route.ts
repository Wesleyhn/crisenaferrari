import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/fans'
import { formatPoints, positionLabel, teamColor } from '@/lib/f1/format'
import { asDriver, asRace, asTeam, getCurrentSeason, getDriverSeason } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'

// Dados do torcedor logado, para o cartão "Seu piloto" da home.
// A home é estática (igual para todo mundo); a parte pessoal vem daqui, pedida pelo navegador.
//
// "private, no-store": a resposta é de UMA pessoa. Sem isso, um cache no caminho
// (CDN, navegador) poderia mostrar o piloto de um torcedor para outro.
const headers = { 'Cache-Control': 'private, no-store' }

export type MeResponse = {
  displayName: string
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

  const driver = asDriver(fan.favoriteDriver)
  if (!driver) return NextResponse.json({ displayName: fan.displayName, driver: null } satisfies MeResponse, { headers })

  const season = await getCurrentSeason()
  const { results, standing, stats } = season
    ? await getDriverSeason(driver.id, season)
    : { results: [], standing: null, stats: { wins: 0, podiums: 0 } }
  const last = results.filter((r) => r.type === 'race').at(-1)
  const lastRace = asRace(last?.race)
  const team = asTeam(driver.team)

  const body: MeResponse = {
    displayName: fan.displayName,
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
