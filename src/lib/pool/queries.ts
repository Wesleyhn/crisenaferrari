import type { Payload } from 'payload'
import type { Prediction, Race } from '@/payload-types'
import { FERRARI_SLUG } from '@/lib/f1/names'
import { findOpenRace } from './save'
import { closesAt, outcomeFrom, rank, scorePick, type Pick, type Score } from './score'

const idOf = (v: number | { id: number }) => (typeof v === 'object' ? v.id : v)

const toPick = (d: Prediction): Pick => ({
  podium: [idOf(d.first), idOf(d.second), idOf(d.third)],
  pole: idOf(d.pole),
  ferraris: [
    { driver: d.ferrariBestDriver ? idOf(d.ferrariBestDriver) : null, position: d.ferrariBest },
    { driver: d.ferrariOtherDriver ? idOf(d.ferrariOtherDriver) : null, position: d.ferrariOther },
  ],
})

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

  const [predictions, results, ferrari, mine] = await Promise.all([
    p.find({ collection: 'predictions', where: { race: { in: closedIds } }, pagination: false, depth: 0 }),
    p.find({
      collection: 'results',
      where: { race: { in: closedIds }, type: { equals: 'race' } },
      pagination: false,
      depth: 0,
    }),
    p.find({ collection: 'teams', where: { slug: { equals: FERRARI_SLUG } }, limit: 1, depth: 0 }),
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

  // Resultado oficial de cada GP. Sem resultado ainda = fica fora do mapa e não pontua.
  const outcomes = new Map(
    closedIds.flatMap((id) => {
      const lines = results.docs
        .filter((r) => idOf(r.race) === id)
        .map((r) => ({ ...r, driver: idOf(r.driver), team: idOf(r.team) }))
      return lines.length > 0 ? [[id, outcomeFrom(lines, ferrari.docs[0]?.id ?? null)] as const] : []
    }),
  )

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
