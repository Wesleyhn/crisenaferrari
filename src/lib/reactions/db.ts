import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload, Where } from 'payload'
import { isReaction, toCounts, type ReactionCounts, type ReactionKind } from './kinds'

export type ReactionsView = { counts: ReactionCounts; mine: ReactionKind | null }
export type ReactionResult = { view?: ReactionsView; error?: string }

const reactionOf = (postId: number, fanId: number): Where => ({
  and: [{ post: { equals: postId } }, { fan: { equals: fanId } }],
})

// Só os totais saem daqui, nunca quem reagiu. Conta bloqueada não entra na soma.
export async function getReactions(p: Payload, postId: number, fanId: number | null): Promise<ReactionsView> {
  const [{ rows }, mine] = await Promise.all([
    (p.db as unknown as PostgresAdapter).drizzle.execute(sql`
      select r.kind::text as kind, count(*) as count
      from public.reactions r join public.fans f on f.id = r.fan_id and f.blocked is not true
      where r.post_id = ${postId} group by r.kind`),
    fanId ? p.find({ collection: 'reactions', where: reactionOf(postId, fanId), limit: 1, depth: 0 }) : null,
  ])
  return { counts: toCounts(rows as { kind: unknown; count: unknown }[]), mine: mine?.docs[0]?.kind ?? null }
}

// Grava, troca ou tira (kind = null) a reação. O navegador manda como ela deve FICAR,
// e não "inverta": assim, um pedido repetido não desfaz o anterior.
export async function saveReaction(
  p: Payload,
  fan: { id: number; blocked?: boolean | null },
  post: unknown,
  kind: unknown,
): Promise<ReactionResult> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  if (typeof post !== 'number' || !Number.isSafeInteger(post) || post < 1) return { error: 'Post inválido.' }
  if (kind !== null && !isReaction(kind)) return { error: 'Reação inválida.' }
  const found = await p.count({ collection: 'posts', where: { id: { equals: post }, _status: { equals: 'published' } } })
  if (found.totalDocs === 0) return { error: 'Este post não está mais no ar.' }

  const where = reactionOf(post, fan.id)
  if (kind === null) await p.delete({ collection: 'reactions', where, depth: 0 })
  else {
    const update = async () => (await p.update({ collection: 'reactions', where, data: { kind }, depth: 0 })).docs.length > 0
    if (!(await update())) {
      try {
        await p.create({ collection: 'reactions', data: { post, fan: fan.id, kind }, depth: 0 })
      } catch (err) {
        // Dois aparelhos ao mesmo tempo: o outro já criou (post + fan é único). Então troca.
        if (!(await update())) throw err
      }
    }
  }
  return { view: await getReactions(p, post, fan.id) }
}
