import type { Payload, PayloadRequest, Where } from 'payload'
import { cleanComment, commentProblem } from './text'

export type CommentResult = { ok?: boolean; error?: string }
type Author = { id: number; blocked?: boolean | null; handle?: string | null }

const MAX_IN_WINDOW = 5
const WINDOW_MS = 5 * 60_000

const idOf = (v: number | { id: number } | null | undefined) => (v && typeof v === 'object' ? v.id : (v ?? null))
const validId = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0

// Publica um comentário ou uma resposta. Tudo o que vem do navegador é conferido aqui.
export async function saveComment(
  p: Payload,
  fan: Author,
  input: { post: unknown; parent: unknown; text: unknown },
): Promise<CommentResult> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  if (!fan.handle) return { error: 'Escolha o seu nickname em Minha conta antes de comentar.' }

  const body = cleanComment(input.text)
  const problem = commentProblem(body)
  if (problem) return { error: problem }

  if (!validId(input.post)) return { error: 'Post inválido.' }
  const post = await p.count({ collection: 'posts', where: { id: { equals: input.post }, _status: { equals: 'published' } } })
  if (post.totalDocs === 0) return { error: 'Este post não está mais no ar.' }

  let parent: number | null = null
  if (input.parent !== null) {
    const { docs } = validId(input.parent)
      ? await p.find({ collection: 'comments', where: { id: { equals: input.parent } }, limit: 1, depth: 0 })
      : { docs: [] }
    const target = docs[0]
    // Precisa ser do mesmo post e ainda estar no ar.
    if (!target?.body || target.hidden || idOf(target.post) !== input.post) {
      return { error: 'O comentário que você ia responder não está mais no ar.' }
    }
    parent = idOf(target.parent) ?? target.id // um nível só: resposta de resposta entra na mesma conversa
  }

  // Freio contra enxurrada (e contra dois cliques no botão).
  const { docs: recent } = await p.find({
    collection: 'comments',
    where: { fan: { equals: fan.id }, createdAt: { greater_than: new Date(Date.now() - WINDOW_MS).toISOString() } },
    limit: MAX_IN_WINDOW,
    depth: 0,
  })
  if (recent.some((c) => c.body === body && idOf(c.post) === input.post && idOf(c.parent) === parent)) return { ok: true }
  if (recent.length >= MAX_IN_WINDOW) return { error: 'Calma, tifosi! Espere alguns minutos para comentar de novo.' }

  await p.create({ collection: 'comments', data: { post: input.post, fan: fan.id, parent, body }, depth: 0 })
  return { ok: true }
}

// Apagar sem destruir a conversa: se outras pessoas responderam, o texto e o autor somem do banco,
// mas o lugar fica, para as respostas continuarem fazendo sentido.
async function removeOne(p: Payload, id: number, req?: PayloadRequest) {
  const replies = await p.count({ collection: 'comments', where: { parent: { equals: id } }, req })
  if (replies.totalDocs === 0) await p.delete({ collection: 'comments', id, req })
  else await p.update({ collection: 'comments', id, data: { body: null, fan: null, reportedBy: [] }, req })
}

export async function removeOwnComment(p: Payload, fan: { id: number }, id: unknown): Promise<CommentResult> {
  if (!validId(id)) return { error: 'Comentário inválido.' }
  const mine: Where = { id: { equals: id }, fan: { equals: fan.id } }
  if ((await p.count({ collection: 'comments', where: mine })).totalDocs === 0) return { error: 'Comentário não encontrado.' }
  await removeOne(p, id)
  return { ok: true }
}

// Conta apagada (LGPD): somem todos os comentários da pessoa.
export async function removeAllFrom(p: Payload, fanId: number, req: PayloadRequest) {
  // Primeiro as respostas: assim um comentário que só tinha respostas da própria pessoa sai inteiro.
  await p.delete({ collection: 'comments', where: { fan: { equals: fanId }, parent: { exists: true } }, req })
  const { docs } = await p.find({ collection: 'comments', where: { fan: { equals: fanId } }, pagination: false, depth: 0, req })
  for (const c of docs) await removeOne(p, c.id, req)
}

export async function reportComment(p: Payload, fan: Author, id: unknown): Promise<CommentResult> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  const { docs } = validId(id)
    ? await p.find({ collection: 'comments', where: { id: { equals: id }, body: { exists: true } }, limit: 1, depth: 0 })
    : { docs: [] }
  const comment = docs[0]
  if (!comment || idOf(comment.fan) === fan.id) return { error: 'Comentário não encontrado.' }
  const reporters = (comment.reportedBy ?? []).map(idOf).filter((v): v is number => v !== null)
  if (!reporters.includes(fan.id)) {
    await p.update({ collection: 'comments', id: comment.id, data: { reportedBy: [...reporters, fan.id] }, depth: 0 })
  }
  return { ok: true }
}
