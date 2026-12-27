import type { Payload, Where } from 'payload'
import { ferrariLineup } from './lineup'
import { closesAt, parsePick } from './score'

export type PickState = { ok?: boolean; error?: string }

// Os palpites abertos são sempre os do próximo GP: o primeiro que ainda não fechou.
export async function findOpenRace(p: Payload, now = new Date()) {
  const { docs } = await p.find({
    collection: 'races',
    where: { raceStart: { greater_than: now.toISOString() } },
    sort: 'raceStart',
    limit: 5,
    depth: 0,
  })
  return docs.find((race) => new Date(closesAt(race)) > now) ?? null
}

// Grava (ou troca) o palpite de um torcedor. Tudo o que vem do formulário é conferido aqui,
// inclusive o prazo: o relógio que vale é o do servidor, não o do celular de quem joga.
export async function savePick(p: Payload, fan: { id: number; blocked?: boolean | null; handle?: string | null }, form: FormData, now = new Date()): Promise<PickState> {
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  if (!fan.handle) return { error: 'Escolha o seu nickname em Minha conta antes de palpitar.' } // é o nome no ranking

  const race = await findOpenRace(p, now)
  // A página pode ter ficado aberta desde antes do prazo: o GP do formulário precisa ser o aberto agora.
  if (!race || String(race.id) !== form.get('race')) {
    return { error: 'Os palpites deste GP já fecharam. Atualize a página.' }
  }

  const { docs: drivers } = await p.find({ collection: 'drivers', pagination: false, depth: 1, select: { slug: true, lastName: true, team: true } })
  const pick = parsePick(
    { podium: form.getAll('podium'), pole: form.get('pole'), ferraris: ferrariLineup(drivers).map((d) => ({ driver: d.id, position: form.get(`ferrari-${d.id}`) })) },
    drivers.map((d) => d.id),
  )
  if (typeof pick === 'string') return { error: pick }

  const data = {
    first: pick.podium[0],
    second: pick.podium[1],
    third: pick.podium[2],
    pole: pick.pole,
    ferrariBest: pick.ferraris[0].position,
    ferrariBestDriver: pick.ferraris[0].driver,
    ferrariOther: pick.ferraris[1].position,
    ferrariOtherDriver: pick.ferraris[1].driver,
  }
  const mine: Where = { and: [{ fan: { equals: fan.id } }, { race: { equals: race.id } }] }
  const update = async () => (await p.update({ collection: 'predictions', where: mine, data, depth: 0 })).docs.length > 0

  if (await update()) return { ok: true }
  try {
    await p.create({ collection: 'predictions', data: { ...data, fan: fan.id, race: race.id }, depth: 0 })
  } catch (err) {
    // Dois cliques ao mesmo tempo: o outro já criou (fan + race é único). Então atualiza.
    if (!(await update())) throw err
  }
  return { ok: true }
}
