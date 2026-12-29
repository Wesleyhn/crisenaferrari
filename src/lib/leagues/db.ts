import { randomInt } from 'node:crypto'
import type { Payload, PayloadRequest, Where } from 'payload'
import type { League } from '@/payload-types'
import { isSubscriber } from '../subscriber'
import { CODE_ALPHABET, CODE_LENGTH, MAX_LEAGUES, MAX_MEMBERS, cleanLeagueName, isLeagueCode, leagueNameProblem } from './rules'

// Tudo o que mexe nas ligas. Quem chama já conferiu a sessão; aqui se confere se a pessoa PODE fazer aquilo.
export type LeagueFan = { id: number; blocked?: boolean | null; handle?: string | null; subscriberUntil?: string | null }
export type LeagueState = { ok?: string; error?: string }
type Result<T> = { value: T; error?: undefined } | { value?: undefined; error: string }

const BLOCKED = 'Sua conta está bloqueada. Fale com os ADMs.'
const NOT_OWNER = 'Só quem cuida da liga pode fazer isso.'
const idOf = (v: number | { id: number }) => (typeof v === 'object' ? v.id : v)

// Quem tem o código entra: por isso ele é sorteado (32^10 combinações) e nunca adivinhável.
const newCode = () => Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')

const membership = (league: number, fan: number): Where => ({ and: [{ league: { equals: league } }, { fan: { equals: fan } }] })

export const ownerOf = (league: League) => idOf(league.owner)

export async function findLeague(p: Payload, code: unknown): Promise<League | null> {
  if (!isLeagueCode(code)) return null
  const { docs } = await p.find({ collection: 'leagues', where: { code: { equals: code } }, limit: 1, depth: 0 })
  return docs[0] ?? null
}

// Os membros de várias ligas numa ida só, por ordem de chegada. Bloqueados não aparecem, como no ranking geral.
// Só nickname, capacete e selo: o nome da pessoa nunca é lido.
export async function membersOf(p: Payload, leagueIds: number[]) {
  const result = new Map(leagueIds.map((id) => [id, [] as { fanId: number; name: string; avatar: string | null; founder: number | null }[]]))
  if (leagueIds.length === 0) return result
  const { docs } = await p.find({ collection: 'league-members', where: { league: { in: leagueIds } }, sort: 'createdAt', pagination: false, depth: 0 })
  const { docs: fans } = await p.find({
    collection: 'fans',
    where: { id: { in: [...new Set(docs.map((d) => idOf(d.fan)))] }, blocked: { not_equals: true } },
    pagination: false,
    depth: 0,
    select: { handle: true, avatar: true, founderNumber: true },
  })
  const byId = new Map(fans.map((f) => [f.id, f]))
  for (const doc of docs) {
    const fan = byId.get(idOf(doc.fan))
    if (fan) result.get(idOf(doc.league))?.push({ fanId: fan.id, name: fan.handle ? `@${fan.handle}` : 'Torcedor', avatar: fan.avatar ?? null, founder: fan.founderNumber ?? null })
  }
  return result
}

// As ligas de uma pessoa, da mais antiga para a mais nova, com os membros de cada uma.
export async function leaguesOf(p: Payload, fanId: number) {
  const { docs } = await p.find({ collection: 'league-members', where: { fan: { equals: fanId } }, sort: 'createdAt', pagination: false, depth: 0 })
  const ids = docs.map((d) => idOf(d.league))
  if (ids.length === 0) return []
  const [{ docs: leagues }, members] = await Promise.all([
    p.find({ collection: 'leagues', where: { id: { in: ids } }, pagination: false, depth: 0 }),
    membersOf(p, ids),
  ])
  return ids.flatMap((id) => {
    const league = leagues.find((l) => l.id === id)
    return league ? [{ id, name: league.name, code: league.code, members: members.get(id) ?? [] }] : []
  })
}

const countLeagues = async (p: Payload, fanId: number) => (await p.count({ collection: 'league-members', where: { fan: { equals: fanId } } })).totalDocs
const TOO_MANY = `Dá para participar de até ${MAX_LEAGUES} ligas. Saia de uma para entrar em outra.`

// Criar é para assinante; entrar por convite é de todos.
export async function createLeague(p: Payload, fan: LeagueFan, rawName: unknown): Promise<Result<string>> {
  if (fan.blocked) return { error: BLOCKED }
  if (!isSubscriber(fan)) return { error: 'Criar ligas é para assinantes. Para entrar numa, use o link do convite.' }
  if (!fan.handle) return { error: 'Escolha o seu nickname em Minha conta antes de criar uma liga.' }
  const name = cleanLeagueName(rawName)
  const problem = leagueNameProblem(name)
  if (problem) return { error: problem }
  if ((await countLeagues(p, fan.id)) >= MAX_LEAGUES) return { error: TOO_MANY }

  const league = await p.create({ collection: 'leagues', data: { name, code: newCode(), owner: fan.id }, depth: 0 })
  try {
    await p.create({ collection: 'league-members', data: { league: league.id, fan: fan.id }, depth: 0 })
  } catch (err) {
    await p.delete({ collection: 'leagues', id: league.id }) // não deixa uma liga sem ninguém
    throw err
  }
  return { value: league.code }
}

export async function joinLeague(p: Payload, fan: LeagueFan, code: unknown): Promise<LeagueState> {
  if (fan.blocked) return { error: BLOCKED }
  if (!fan.handle) return { error: 'Escolha o seu nickname para entrar.' }
  const league = await findLeague(p, code)
  if (!league) return { error: 'Este convite não vale mais. Peça o link novo.' }

  const isMember = async () => (await p.count({ collection: 'league-members', where: membership(league.id, fan.id) })).totalDocs > 0
  if (await isMember()) return { ok: 'Você já está nesta liga.' }
  if ((await countLeagues(p, fan.id)) >= MAX_LEAGUES) return { error: TOO_MANY }
  const { totalDocs } = await p.count({ collection: 'league-members', where: { league: { equals: league.id } } })
  if (totalDocs >= MAX_MEMBERS) return { error: `Esta liga já tem ${MAX_MEMBERS} pessoas, o máximo.` }
  try {
    await p.create({ collection: 'league-members', data: { league: league.id, fan: fan.id }, depth: 0 })
  } catch (err) {
    if (!(await isMember())) throw err // dois toques no botão: o outro já entrou
  }
  return { ok: 'Você entrou na liga.' }
}

// Sai da liga. Se era quem cuidava, passa para o membro mais antigo; se não sobra ninguém, a liga acaba.
// req: na exclusão da conta, tudo corre na mesma transação.
export async function leaveLeague(p: Payload, league: League, fanId: number, req?: PayloadRequest) {
  await p.delete({ collection: 'league-members', where: membership(league.id, fanId), req })
  if (ownerOf(league) !== fanId) return
  const { docs } = await p.find({
    collection: 'league-members',
    where: { and: [{ league: { equals: league.id } }, { 'fan.blocked': { not_equals: true } }] },
    sort: 'createdAt',
    limit: 1,
    depth: 0,
    req,
  })
  if (docs[0]) await p.update({ collection: 'leagues', id: league.id, data: { owner: idOf(docs[0].fan) }, depth: 0, req })
  else await p.delete({ collection: 'leagues', id: league.id, req })
}

// Conta apagada: sai de todas.
export async function leaveAllLeagues(p: Payload, fanId: number, req: PayloadRequest) {
  const { docs } = await p.find({ collection: 'league-members', where: { fan: { equals: fanId } }, pagination: false, depth: 0, req })
  const { docs: leagues } = await p.find({
    collection: 'leagues',
    where: { or: [{ id: { in: docs.map((d) => idOf(d.league)) } }, { owner: { equals: fanId } }] },
    pagination: false,
    depth: 0,
    req,
  })
  for (const league of leagues) await leaveLeague(p, league, fanId, req)
}

// Daqui para baixo, só quem cuida da liga.
async function owned(p: Payload, fan: LeagueFan, code: unknown): Promise<Result<League>> {
  if (fan.blocked) return { error: BLOCKED }
  const league = await findLeague(p, code)
  return league && ownerOf(league) === fan.id ? { value: league } : { error: NOT_OWNER }
}

export async function renameLeague(p: Payload, fan: LeagueFan, code: unknown, rawName: unknown): Promise<LeagueState> {
  const { value: league, error } = await owned(p, fan, code)
  if (!league) return { error }
  const name = cleanLeagueName(rawName)
  const problem = leagueNameProblem(name)
  if (problem) return { error: problem }
  await p.update({ collection: 'leagues', id: league.id, data: { name }, depth: 0 })
  return { ok: 'Nome salvo.' }
}

// O link antigo para de valer na hora. Quem já está na liga continua.
export async function renewCode(p: Payload, fan: LeagueFan, code: unknown): Promise<Result<string>> {
  const { value: league, error } = await owned(p, fan, code)
  if (!league) return { error: error ?? NOT_OWNER }
  const saved = await p.update({ collection: 'leagues', id: league.id, data: { code: newCode() }, depth: 0 })
  return { value: saved.code }
}

export async function removeMember(p: Payload, fan: LeagueFan, code: unknown, member: unknown): Promise<LeagueState> {
  const { value: league, error } = await owned(p, fan, code)
  if (!league) return { error }
  if (typeof member !== 'number' || !Number.isSafeInteger(member) || member === fan.id) return { error: 'Pessoa inválida.' }
  await p.delete({ collection: 'league-members', where: membership(league.id, member) })
  return { ok: 'Pessoa removida.' }
}

export async function deleteLeague(p: Payload, fan: LeagueFan, code: unknown): Promise<LeagueState> {
  const { value: league, error } = await owned(p, fan, code)
  if (!league) return { error }
  await p.delete({ collection: 'leagues', id: league.id }) // os membros saem juntos (beforeDelete)
  return { ok: 'Liga apagada.' }
}
