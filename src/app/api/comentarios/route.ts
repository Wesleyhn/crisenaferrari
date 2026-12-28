import { NextResponse, type NextRequest } from 'next/server'
import { getComments } from '@/lib/comments/queries'
import { getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'

// Comentários de um post (/api/comentarios?post=12), pedidos pelo navegador: a página do post
// continua estática e rápida. A resposta diz quais são SEUS, por isso nunca vai para um cache.
const headers = { 'Cache-Control': 'private, no-store' }

export type CommentsResponse = Awaited<ReturnType<typeof getComments>> & {
  // Você, para o campo de comentar já mostrar o seu capacete e o seu nickname. null = visitante.
  me: { nickname: string | null; blocked: boolean; avatar: string | null; founder: number | null } | null
}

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
    {
      ...(await getComments(p, postId, fan?.id ?? null)),
      me: user
        ? { nickname: fan?.handle ?? null, blocked: Boolean(fan?.blocked), avatar: fan?.avatar ?? null, founder: fan?.founderNumber ?? null }
        : null,
    } satisfies CommentsResponse,
    { headers },
  )
}
