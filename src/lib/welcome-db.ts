import type { Payload } from 'payload'
import { findOpenRace } from '@/lib/pool/save'
import type { Fan } from '@/payload-types'
import type { Welcome } from './welcome'

// O que esta conta já fez, e o GP com palpites abertos.
export async function getWelcome(p: Payload, fan: Fan) {
  const race = fan.blocked ? null : await findOpenRace(p)
  const picked = race
    ? (await p.count({ collection: 'predictions', where: { and: [{ race: { equals: race.id } }, { fan: { equals: fan.id } }] } })).totalDocs > 0
    : false
  const state: Welcome = { hasDriver: Boolean(fan.favoriteDriver), hasNickname: Boolean(fan.handle), canPick: Boolean(race), picked }
  return { race, state }
}
