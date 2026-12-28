import { NextResponse, type NextRequest } from 'next/server'
import { getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { getReactions, type ReactionsView } from '@/lib/reactions/db'

// Reações de um post (/api/reacoes?post=12), pedidas pelo navegador: a página continua estática.
// A resposta diz qual é a SUA, por isso nunca vai para um cache.
const headers = { 'Cache-Control': 'private, no-store' }

export type ReactionsResponse = ReactionsView & { signedIn: boolean }

export async function GET(request: NextRequest) {
  const postId = Number(request.nextUrl.searchParams.get('post'))
  if (!Number.isSafeInteger(postId) || postId < 1) return NextResponse.json(null, { status: 400, headers })

  const p = await payload()
  const [user, post] = await Promise.all([
    getAuthUser(),
    p.count({ collection: 'posts', where: { id: { equals: postId }, _status: { equals: 'published' } } }),
  ])
  if (post.totalDocs === 0) return NextResponse.json(null, { status: 404, headers })

  const fan = user
    ? (await p.find({ collection: 'fans', where: { authId: { equals: user.id } }, limit: 1, depth: 0 })).docs[0]
    : null
  return NextResponse.json(
    { ...(await getReactions(p, postId, fan?.id ?? null)), signedIn: Boolean(user) } satisfies ReactionsResponse,
    { headers },
  )
}
