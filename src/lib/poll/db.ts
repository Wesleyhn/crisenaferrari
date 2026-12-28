import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload, Where } from 'payload'
import { teamColor } from '@/lib/f1/format'
import { pollOf, tally, type PollResults, type VoteRow } from './rules'

// results = null: a pessoa ainda não votou. O resultado só sai do servidor depois do voto, para não influenciar.
export type PollView = { total: number; mine: string | null; results: PollResults | null }
export type VoteResult = { view?: PollView; error?: string }

const voteOf = (postId: number, fanId: number): Where => ({ and: [{ post: { equals: postId } }, { fan: { equals: fanId } }] })

async function findPoll(p: Payload, postId: number) {
  const { docs } = await p.find({
    collection: 'posts',
    where: { id: { equals: postId }, _status: { equals: 'published' } },
    limit: 1,
    depth: 0,
    select: { poll: true },
  })
  return pollOf(docs[0]?.poll)
}

async function viewOf(p: Payload, postId: number, optionIds: string[], fanId: number | null): Promise<PollView> {
  const [{ rows }, vote] = await Promise.all([
    // A equipe de cada um segue a regra do duelo de torcidas: a escolhida ou, sem escolha, a do piloto principal.
    (p.db as unknown as PostgresAdapter).drizzle.execute(sql`
      select v.option, t.name as team, t.color, count(*) as count
      from public.poll_votes v
      join public.fans f on f.id = v.fan_id and f.blocked is not true
      left join public.drivers d on d.id = f.favorite_driver_id
      left join public.teams t on t.id = coalesce(f.favorite_team_id, d.team_id)
      where v.post_id = ${postId}
      group by v.option, t.id`),
    fanId ? p.find({ collection: 'poll-votes', where: voteOf(postId, fanId), limit: 1, depth: 0 }) : null,
  ])
  const results = tally(
    optionIds,
    (rows as (Omit<VoteRow, 'color' | 'count'> & { color: string | null; count: unknown })[]).map((r) => ({
      ...r,
      color: teamColor(r.color),
      count: Number(r.count),
    })),
  )
  const chosen = vote?.docs[0]?.option
  const mine = chosen && optionIds.includes(chosen) ? chosen : null // a resposta dela saiu da enquete: pode votar de novo
  return { total: results.total, mine, results: mine ? results : null }
}

// null = o post não está no ar ou não tem enquete.
export async function getPoll(p: Payload, postId: number, fanId: number | null) {
  const poll = await findPoll(p, postId)
  return poll && viewOf(p, postId, poll.options.map((o) => o.id), fanId)
}

// Grava ou troca o voto. Tudo o que vem do navegador é conferido aqui.
export async function saveVote(
  p: Payload,
  fan: { id: number; blocked?: boolean | null },
  post: unknown,
  option: unknown,
): Promise<VoteResult> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  if (typeof post !== 'number' || !Number.isSafeInteger(post) || post < 1) return { error: 'Post inválido.' }
  const ids = (await findPoll(p, post))?.options.map((o) => o.id) ?? []
  // A página pode ter ficado aberta enquanto a equipe mexia na enquete.
  if (typeof option !== 'string' || !ids.includes(option)) return { error: 'A enquete mudou. Atualize a página.' }

  const update = async () =>
    (await p.update({ collection: 'poll-votes', where: voteOf(post, fan.id), data: { option }, depth: 0 })).docs.length > 0
  if (!(await update())) {
    try {
      await p.create({ collection: 'poll-votes', data: { post, fan: fan.id, option }, depth: 0 })
    } catch (err) {
      // Dois aparelhos ao mesmo tempo: o outro já criou (post + fan é único). Então troca.
      if (!(await update())) throw err
    }
  }
  return { view: await viewOf(p, post, ids, fan.id) }
}
