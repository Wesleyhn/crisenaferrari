import 'server-only'
import { cache } from 'react'
import { getAllDrivers } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import { toPick } from './queries'
import { closesAt, ferrariText } from './score'
import { pickVersion, readPickToken } from './share'

// O palpite de quem compartilhou o link, com os nomes prontos para a página e para a imagem.
// null = link inventado, palpite apagado ou conta bloqueada. Do torcedor, só sai o que já é público no bolão.
export const getSharedPick = cache(async (token: string) => {
  const id = readPickToken(token)
  if (!id) return null
  const p = await payload()
  const { docs } = await p.find({ collection: 'predictions', where: { id: { equals: id }, 'fan.blocked': { not_equals: true } }, limit: 1, depth: 0 })
  if (!docs[0]) return null
  const [fan, race, drivers] = await Promise.all([
    p.findByID({ collection: 'fans', id: docs[0].fan as number, depth: 0, select: { handle: true, avatar: true } }),
    p.findByID({ collection: 'races', id: docs[0].race as number, depth: 0 }),
    getAllDrivers(),
  ])
  const nameOf = (driver?: number | null) => drivers.find((d) => d.id === driver)?.lastName ?? '–'
  const pick = toPick(docs[0])
  return {
    name: fan.handle ? `@${fan.handle}` : 'Torcedor',
    avatar: fan.avatar ?? null,
    race,
    open: new Date(closesAt(race)) > new Date(),
    podium: pick.podium.map(nameOf),
    pole: nameOf(pick.pole),
    ferraris: pick.ferraris.map((f) => ferrariText(f, nameOf)),
    version: pickVersion(docs[0].updatedAt),
  }
})
