import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'
import type { Prediction, Race } from '@/payload-types'
import { teamColor } from '@/lib/f1/format'
import { FERRARI_SLUG } from '@/lib/f1/names'
import { duel } from './duel'
import { findOpenRace } from './save'
import { closesAt, outcomeFrom, rank, scorePick, type Pick, type Score } from './score'

const idOf = (v: number | { id: number }) => (typeof v === 'object' ? v.id : v)

export const toPick = (d: Prediction): Pick => ({
  podium: [idOf(d.first), idOf(d.second), idOf(d.third)],
  pole: idOf(d.pole),
  ferraris: [
    { driver: d.ferrariBestDriver ? idOf(d.ferrariBestDriver) : null, position: d.ferrariBest },
    { driver: d.ferrariOtherDriver ? idOf(d.ferrariOtherDriver) : null, position: d.ferrariOther },
  ],
})

// Resultado oficial de cada GP. Sem resultado ainda = fica fora do mapa e não pontua.
async function getOutcomes(p: Payload, raceIds: number[]) {
  const [results, ferrari] = await Promise.all([
    p.find({
      collection: 'results',
      where: { race: { in: raceIds }, type: { equals: 'race' } },
      pagination: false,
      depth: 0,
    }),
    p.find({ collection: 'teams', where: { slug: { equals: FERRARI_SLUG } }, limit: 1, depth: 0 }),
  ])
  return new Map(
    raceIds.flatMap((id) => {
      const lines = results.docs
        .filter((r) => idOf(r.race) === id)
        .map((r) => ({ ...r, driver: idOf(r.driver), team: idOf(r.team) }))
      return lines.length > 0 ? [[id, outcomeFrom(lines, ferrari.docs[0]?.id ?? null)] as const] : []
    }),
  )
}

export type Player = { fanId: number; name: string; avatar: string | null; founder: number | null }
export type RankRow = Player & { points: number; exact: number; races: number; position: number }
export type Entry = Player & { pick: Pick; score: Score | null }

// Tudo o que a página do bolão mostra, numa ida só.
// Regra de ouro: palpite de GP ainda aberto só sai daqui se for do próprio torcedor.
export async function getPool(p: Payload, season: number, fanId: number | null, now = new Date()) {
  const open = await findOpenRace(p, now)

  const { docs: races } = await p.find({
    collection: 'races',
    where: { season: { equals: season } },
    pagination: false,
    depth: 0,
  })
  const closed = races
    .filter((r) => new Date(closesAt(r)) <= now)
    .sort((a, b) => b.raceStart.localeCompare(a.raceStart))
  const closedIds = closed.map((r) => r.id)

  const [predictions, outcomes, mine] = await Promise.all([
    p.find({ collection: 'predictions', where: { race: { in: closedIds } }, pagination: false, depth: 0 }),
    getOutcomes(p, closedIds),
    open && fanId
      ? p.find({
          collection: 'predictions',
          where: { and: [{ race: { equals: open.id } }, { fan: { equals: fanId } }] },
          limit: 1,
          depth: 0,
        })
      : null,
  ])

  const fanIds = [...new Set(predictions.docs.map((d) => idOf(d.fan)))]
  const { docs: fans } = await p.find({
    collection: 'fans',
    where: { id: { in: fanIds }, blocked: { not_equals: true } },
    pagination: false,
    depth: 0,
    select: { handle: true, avatar: true, founderNumber: true },
  })
  const players = new Map(fans.map((f) => [f.id, { fanId: f.id, name: f.handle ? `@${f.handle}` : 'Torcedor', avatar: f.avatar ?? null, founder: f.founderNumber ?? null }]))

  const entriesByRace = new Map<number, Entry[]>()
  const totals = new Map<number, Player & { points: number; exact: number; races: number }>()
  for (const doc of predictions.docs) {
    const player = players.get(idOf(doc.fan))
    if (!player) continue // bloqueado
    const raceId = idOf(doc.race)
    const outcome = outcomes.get(raceId)
    const pick = toPick(doc)
    const score = outcome ? scorePick(pick, outcome) : null
    entriesByRace.set(raceId, [...(entriesByRace.get(raceId) ?? []), { ...player, pick, score }])
    if (!score) continue
    const total = totals.get(player.fanId) ?? { ...player, points: 0, exact: 0, races: 0 }
    totals.set(player.fanId, {
      ...total,
      points: total.points + score.total,
      exact: total.exact + score.exact,
      races: total.races + 1,
    })
  }

  // O último GP fechado em que alguém palpitou.
  const last: Race | undefined = closed.find((r) => entriesByRace.has(r.id))
  const byName = (a: Player, b: Player) => a.name.localeCompare(b.name, 'pt-BR')

  return {
    open,
    mine: mine?.docs[0] ? toPick(mine.docs[0]) : null,
    mineDoc: mine?.docs[0] ? { id: mine.docs[0].id, updatedAt: mine.docs[0].updatedAt } : null, // para o link de compartilhar
    ranking: rank([...totals.values()].sort(byName)) as RankRow[],
    last: last
      ? {
          race: last,
          outcome: outcomes.get(last.id) ?? null,
          entries: entriesByRace
            .get(last.id)!
            .sort((a, b) => (b.score?.total ?? 0) - (a.score?.total ?? 0) || byName(a, b)),
        }
      : null,
  }
}

// Quem já palpitou num GP, entre estas pessoas. Só o "já palpitou": o palpite em si não sai daqui.
export async function whoPicked(p: Payload, raceId: number, fanIds: number[]) {
  const { docs } = await p.find({
    collection: 'predictions',
    where: { and: [{ race: { equals: raceId } }, { fan: { in: fanIds } }] },
    pagination: false,
    depth: 0,
    select: { fan: true },
  })
  return new Set(docs.map((d) => idOf(d.fan)))
}

// O duelo de torcidas da temporada. Inclui palpites de GP aberto, mas só para contar gente: sem resultado, não há pontos.
// Trocou de torcida: os palpites da pessoa vão junto.
export async function getDuel(p: Payload, season: number) {
  const db = (p.db as unknown as PostgresAdapter).drizzle
  const [{ docs }, { rows }] = await Promise.all([
    p.find({ collection: 'predictions', where: { 'race.season': { equals: season } }, pagination: false, depth: 0 }),
    // Uma linha por equipe, com os ids dos torcedores dela (menos os bloqueados, que não jogam).
    db.execute(sql`
      select t.id, t.name, t.color, array_agg(f.id) as fans
      from public.fans f
      left join public.drivers d on d.id = f.favorite_driver_id
      join public.teams t on t.id = coalesce(f.favorite_team_id, d.team_id) -- sem equipe escolhida, vale a do piloto
      where f.blocked is not true
      group by t.id`),
  ])
  const teams = rows as { id: number; name: string; color: string | null; fans: number[] }[]
  const teamOf = new Map(teams.flatMap((t) => t.fans.map((fan) => [fan, t.id] as const)))
  const outcomes = await getOutcomes(p, [...new Set(docs.map((d) => idOf(d.race)))])
  return duel(
    teams.map((t) => ({ id: t.id, name: t.name, color: teamColor(t.color), fans: t.fans.length })),
    docs.flatMap((d) => {
      const fan = idOf(d.fan)
      const team = teamOf.get(fan)
      const outcome = outcomes.get(idOf(d.race))
      return team ? [{ fan, team, points: outcome ? scorePick(toPick(d), outcome).total : null }] : []
    }),
  )
}
