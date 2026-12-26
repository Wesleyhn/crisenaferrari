import { NextResponse } from 'next/server'
import { buildFanProfile } from '@/lib/fan-profile'
import { getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'

// Dados do torcedor logado, para o cartão "Seu piloto" da home.
// A home é estática (igual para todo mundo); a parte pessoal vem daqui, pedida pelo navegador.
//
// "private, no-store": a resposta é de UMA pessoa. Sem isso, um cache no caminho
// (CDN, navegador) poderia mostrar o piloto de um torcedor para outro.
const headers = { 'Cache-Control': 'private, no-store' }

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

  return NextResponse.json(await buildFanProfile(fan), { headers })
}
