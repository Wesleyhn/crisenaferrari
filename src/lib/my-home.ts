import 'server-only'
import { cache } from 'react'
import { editionForRace } from '@/lib/avatars'
import { getCollection } from '@/lib/collection-db'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { asDriver, asTeam, getCurrentSeason, getSeasonRaces } from '@/lib/f1/queries'
import { weekendOf } from '@/lib/f1/weekend'
import { homeNotice, type Notice } from '@/lib/home-notice'
import { payload } from '@/lib/payload'
import { getPool } from '@/lib/pool/queries'
import { closesAt } from '@/lib/pool/score'
import type { Fan } from '@/payload-types'

// Dados da home pessoal. `fan` vem sempre com depth 2 (piloto → equipe).

const NEW_HELMET_MS = 7 * 24 * 60 * 60 * 1000 // por quanto tempo um capacete ganho é novidade

// O aviso e o cartão do bolão usam os mesmos dados: com cache(), a busca acontece uma vez por visita.
export const getMyPool = cache(async (fanId: number) => getPool(await payload(), await getCurrentSeason(), fanId))

// O GP deste fim de semana, ou null. Muda o alto da home (RaceWeekend).
export const getWeekend = cache(async () => weekendOf(await getSeasonRaces(await getCurrentSeason()), new Date()))

export const driversOf = (fan: Fan) => [fan.favoriteDriver, ...(fan.otherDrivers ?? [])].map((d) => asDriver(d)).filter((d) => d !== null)

// A torcida: a equipe escolhida ou, sem escolha, a do piloto principal.
export const teamOf = (fan: Fan) => asTeam(fan.favoriteTeam) ?? asTeam(asDriver(fan.favoriteDriver)?.team)

export async function getNotice(fan: Fan, now = new Date()): Promise<Notice | null> {
  const p = await payload()
  const [{ open, mine }, { won }, { docs: closed }, weekend] = await Promise.all([
    getMyPool(fan.id),
    getCollection(p, fan, now),
    // Os últimos GPs que já largaram ou estão para largar: um deles pode ter dado um capacete.
    p.find({ collection: 'races', where: { raceStart: { less_than: new Date(now.getTime() + NEW_HELMET_MS).toISOString() } }, sort: '-raceStart', limit: 4, depth: 0 }),
    getWeekend(),
  ])
  const fresh = closed.find((race) => {
    const age = now.getTime() - new Date(closesAt(race)).getTime()
    const edition = editionForRace(race.slug)?.value
    return age >= 0 && age < NEW_HELMET_MS && edition && won.includes(edition) && fan.avatar !== edition
  })
  const team = teamOf(fan)
  // Até a corrida, quem cobra o palpite é o cartão do fim de semana: dois pedidos iguais, um acima do outro, cansam.
  const race = weekend?.phase === 'before' ? null : open
  return homeNotice({
    blocked: Boolean(fan.blocked),
    hasDriver: Boolean(asDriver(fan.favoriteDriver)),
    hasNickname: Boolean(fan.handle),
    race: race && { name: race.name, until: `${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))}`, picked: Boolean(mine) },
    newHelmet: (fresh && editionForRace(fresh.slug)?.label) ?? null,
    team: team && { name: team.name, chosen: Boolean(fan.favoriteTeam) },
  })
}
