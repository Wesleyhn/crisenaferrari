import { NextResponse } from 'next/server'
import { buildFanProfile, type FanProfile } from '@/lib/fan-profile'
import { getAuthUser } from '@/lib/fans'
import { asDriver, asTeam } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import { partnersFor, type Partner } from '@/lib/x-partners'

// Dados do torcedor logado, para o cartão "Seu piloto" da home.
// A home é estática (igual para todo mundo); a parte pessoal vem daqui, pedida pelo navegador.
//
// "private, no-store": a resposta é de UMA pessoa. Sem isso, um cache no caminho
// (CDN, navegador) poderia mostrar o piloto de um torcedor para outro.
const headers = { 'Cache-Control': 'private, no-store' }

// firstName: só para o "Forza, …!" de quem está logado. Nunca entra no perfil público.
export type MeResponse = FanProfile & { firstName: string; partners: Partner[] }

export async function GET() {
  const user = await getAuthUser()
  if (!user) return NextResponse.json(null, { status: 401, headers })

  const { docs } = await (await payload()).find({
    collection: 'fans',
    where: { authId: { equals: user.id } },
    limit: 1,
    depth: 2, // pilotos → equipe
  })
  const fan = docs[0]
  if (!fan) return NextResponse.json(null, { status: 404, headers })

  const asDrivers = (list: Parameters<typeof asDriver>[0][]) => list.map((d) => asDriver(d)).filter((d) => d !== null)
  const team = asTeam(fan.favoriteTeam)
  const chosen = [...asDrivers([fan.favoriteDriver]), ...(team ? [{ lastName: team.name, team }] : []), ...asDrivers(fan.otherDrivers ?? [])]
  return NextResponse.json(
    { ...(await buildFanProfile(fan)), firstName: fan.displayName.split(' ')[0], partners: partnersFor(chosen) } satisfies MeResponse,
    { headers },
  )
}
