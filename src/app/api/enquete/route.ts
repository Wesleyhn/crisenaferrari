import { NextResponse, type NextRequest } from 'next/server'
import { getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { getPoll, type PollView } from '@/lib/poll/db'

// Votos da enquete de um post (/api/enquete?post=12), pedidos pelo navegador: a página continua estática.
// A resposta diz qual é o SEU voto, por isso nunca vai para um cache.
const headers = { 'Cache-Control': 'private, no-store' }

export type PollResponse = PollView & { signedIn: boolean }

export async function GET(request: NextRequest) {
  const postId = Number(request.nextUrl.searchParams.get('post'))
  if (!Number.isSafeInteger(postId) || postId < 1) return NextResponse.json(null, { status: 400, headers })

  const [p, user] = await Promise.all([payload(), getAuthUser()])
  const fan = user
    ? (await p.find({ collection: 'fans', where: { authId: { equals: user.id } }, limit: 1, depth: 0 })).docs[0]
    : null
  const poll = await getPoll(p, postId, fan?.id ?? null)
  if (!poll) return NextResponse.json(null, { status: 404, headers })
  return NextResponse.json({ ...poll, signedIn: Boolean(user) } satisfies PollResponse, { headers })
}
