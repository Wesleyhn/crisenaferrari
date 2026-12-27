import type { Payload } from 'payload'
import type { Comment } from '@/payload-types'

export type CommentView = {
  id: number
  createdAt: string
  // null = apagado pelo autor ou oculto pela equipe: o texto e o autor nem saem do servidor.
  content: {
    body: string
    nickname: string
    avatar: string | null
    founder: number | null // selo Prima Ora
    profile: string | null // link, só para quem ativou o perfil público
    mine: boolean
    reported: boolean
  } | null
  replies: CommentView[]
}

const idOf = (v: number | { id: number } | null | undefined) => (v && typeof v === 'object' ? v.id : (v ?? null))

// Comentários de um post, prontos para mostrar: conversas novas em cima, respostas em ordem de chegada.
export async function getComments(p: Payload, postId: number, fanId: number | null) {
  const { docs } = await p.find({
    collection: 'comments',
    where: { post: { equals: postId } },
    sort: '-createdAt',
    limit: 500,
    depth: 0,
  })
  const fanIds = [...new Set(docs.map((c) => idOf(c.fan)).filter((id): id is number => id !== null))]
  const { docs: fans } = await p.find({
    collection: 'fans',
    where: { id: { in: fanIds }, blocked: { not_equals: true } }, // bloqueado: os comentários somem
    pagination: false,
    depth: 0,
    select: { handle: true, avatar: true, founderNumber: true, publicProfileAt: true },
  })
  const authors = new Map(fans.map((f) => [f.id, f]))

  const view = (c: Comment): CommentView => {
    const author = authors.get(idOf(c.fan) ?? 0)
    return {
      id: c.id,
      createdAt: c.createdAt,
      content:
        c.body && !c.hidden && author
          ? {
              body: c.body,
              nickname: author.handle ? `@${author.handle}` : 'Torcedor',
              avatar: author.avatar ?? null,
              founder: author.founderNumber ?? null,
              profile: author.handle && author.publicProfileAt ? `/torcedor/${author.handle}` : null,
              mine: author.id === fanId,
              reported: fanId !== null && (c.reportedBy ?? []).some((r) => idOf(r) === fanId),
            }
          : null,
      replies: [],
    }
  }

  const threads = new Map(docs.filter((c) => !c.parent).map((c) => [c.id, view(c)]))
  for (const c of docs.filter((d) => d.parent).reverse()) {
    const reply = view(c)
    if (reply.content) threads.get(idOf(c.parent)!)?.replies.push(reply)
  }
  // Lugar vazio só aparece se ainda houver respostas embaixo.
  const list = [...threads.values()].filter((t) => t.content || t.replies.length > 0)
  const count = list.reduce((n, t) => n + (t.content ? 1 : 0) + t.replies.length, 0)
  return { list, count }
}
