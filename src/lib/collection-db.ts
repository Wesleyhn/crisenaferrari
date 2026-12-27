import type { Payload } from 'payload'
import { EDITIONS, helmetOf, isPartnerHelmet, raceOf } from '@/lib/avatars'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { closesAt } from '@/lib/pool/score'
import { editionStatus, wonEditions, type EditionStatus } from '@/lib/collection'
import { FIRST_LOCK_SEASON, driverLock, seasonOf } from '@/lib/driver-lock'
import type { Driver, Fan } from '@/payload-types'

export type CollectionItem = { value: string; label: string; status: EditionStatus; note: string }

// A coleção de um torcedor. Quem ganhou pelo bolão sai dos próprios palpites (não precisa gravar nada);
// fan.helmets guarda o que a equipe liberou à mão no painel e o que veio pelo link de um parceiro.
export async function getCollection(p: Payload, fan: Pick<Fan, 'id' | 'helmets'>, now = new Date()) {
  const slugs = EDITIONS.map((e) => raceOf(e.value)).filter((slug) => slug !== undefined)
  const { docs: races } = await p.find({ collection: 'races', where: { slug: { in: slugs } }, pagination: false, depth: 0 })
  const { docs: picks } = await p.find({
    collection: 'predictions',
    where: { and: [{ fan: { equals: fan.id } }, { race: { in: races.map((r) => r.id) } }] },
    pagination: false,
    depth: 0,
  })
  const picked = new Set(picks.map((d) => (typeof d.race === 'object' ? d.race.id : d.race)))
  const mine = races.map((r) => ({ slug: r.slug, closed: new Date(closesAt(r)) <= now, picked: picked.has(r.id) }))
  const granted: string[] = fan.helmets ?? []

  const items = EDITIONS.flatMap((e): CollectionItem[] => {
    const status = editionStatus(e.value, granted, mine)
    if (!status) return []
    const race = races.find((r) => r.slug === raceOf(e.value))
    const until = race ? `${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))}` : ''
    const note = {
      won:
        race && !granted.includes(e.value)
          ? `Você ganhou no bolão: ${race.name}.`
          : isPartnerHelmet(e.value)
            ? 'Exclusivo de quem veio por uma parceria.'
            : 'Liberado para você pelos ADMs.',
      waiting: `Garantido! Liberado quando os palpites fecharem: ${until}.`,
      open: `Palpite no ${race?.name} até ${until}.`,
      missed: `Foi de quem palpitou no ${race?.name}.`,
    }[status]
    return [{ value: e.value, label: e.label, status, note }]
  })
  return { won: wonEditions(granted, mine), items }
}

// O torcedor pode trocar de piloto principal? lockAt é quando fecham os palpites do 1º GP do ano.
export async function getDriverLock(p: Payload, fan: Pick<Fan, 'driverChangedAt'>, driver: Pick<Driver, 'slug'> | null, now = new Date()) {
  const season = Math.max(seasonOf(now), FIRST_LOCK_SEASON)
  const { docs } = await p.find({ collection: 'races', where: { season: { equals: season } }, sort: 'raceStart', limit: 1, depth: 0 })
  const lockAt = docs[0] ? closesAt(docs[0]) : null
  const status = driverLock({ now, lockAt, changedAt: fan.driverChangedAt, hasDriver: Boolean(driver), onGrid: Boolean(helmetOf(driver?.slug)) })
  return { status, season, until: lockAt ? `${formatDayLong(lockAt)}, ${formatTime(lockAt)}` : null, started: lockAt !== null && new Date(lockAt) <= now }
}
