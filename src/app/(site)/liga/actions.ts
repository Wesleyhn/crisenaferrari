'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { createLeague, deleteLeague, findLeague, joinLeague, leaveLeague, removeMember, renameLeague, renewCode, type LeagueState } from '@/lib/leagues/db'
import { isLeagueCode } from '@/lib/leagues/rules'
import { setNickname } from '@/lib/nickname-db'
import { payload } from '@/lib/payload'

// Quem é a pessoa vem da SESSÃO. O que ela pode fazer em cada liga é conferido em lib/leagues/db.ts.
async function currentFan(back: string) {
  const user = await getAuthUser()
  if (!user) redirect(`/entrar?next=${encodeURIComponent(back)}`)
  return ensureFan(user)
}

const pathOf = (code: unknown) => (isLeagueCode(code) ? `/liga/${code}` : '/bolao')

export async function create(_prev: LeagueState, form: FormData): Promise<LeagueState> {
  const { value: code, error } = await createLeague(await payload(), await currentFan('/bolao'), form.get('name'))
  if (!code) return { error }
  redirect(`/liga/${code}`)
}

// Quem ainda não tem nickname escolhe aqui mesmo, e já entra.
export async function join(code: string, _prev: LeagueState, form: FormData): Promise<LeagueState> {
  const fan = await currentFan(pathOf(code))
  const p = await payload()
  let handle = fan.handle
  if (!handle && !fan.blocked && (await findLeague(p, code))) {
    const saved = await setNickname(p, fan.id, form.get('nickname'))
    if (!saved.fan) return { error: saved.error }
    handle = saved.fan.handle
  }
  const state = await joinLeague(p, { ...fan, handle }, code)
  refresh()
  return state
}

export async function leave(code: string): Promise<LeagueState> {
  const fan = await currentFan(pathOf(code))
  const p = await payload()
  const league = await findLeague(p, code)
  if (league) await leaveLeague(p, league, fan.id)
  redirect('/bolao#ligas')
}

export async function rename(code: string, _prev: LeagueState, form: FormData): Promise<LeagueState> {
  const state = await renameLeague(await payload(), await currentFan(pathOf(code)), code, form.get('name'))
  if (state.ok) refresh()
  return state
}

export async function renew(code: string): Promise<LeagueState> {
  const { value, error } = await renewCode(await payload(), await currentFan(pathOf(code)), code)
  if (!value) return { error }
  redirect(`/liga/${value}`)
}

export async function remove(code: string, member: number): Promise<LeagueState> {
  const state = await removeMember(await payload(), await currentFan(pathOf(code)), code, member)
  if (state.ok) refresh()
  return state
}

export async function destroy(code: string): Promise<LeagueState> {
  const state = await deleteLeague(await payload(), await currentFan(pathOf(code)), code)
  if (state.error) return state
  redirect('/bolao#ligas')
}
