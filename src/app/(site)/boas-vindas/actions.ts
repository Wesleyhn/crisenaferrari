'use server'

import { redirect } from 'next/navigation'
import { DEFAULT_AVATAR, helmetOf, isDriverHelmet } from '@/lib/avatars'
import { getDriverLock } from '@/lib/collection-db'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { cleanNickname, nicknameProblem } from '@/lib/nickname'
import { nicknameTaken, takenMessage } from '@/lib/nickname-db'
import { payload } from '@/lib/payload'
import type { PickState } from '@/lib/pool/save'
import { PATH, nextStep, returnTo, stepHref } from '@/lib/welcome'
import { getWelcome } from '@/lib/welcome-db'
import type { Fan } from '@/payload-types'
import { submitPick } from '../bolao/actions'

// Cada passo grava só o seu campo e leva ao próximo. Como toda Server Action, confere de novo
// quem está logado e o que chegou.
export type StepState = { error?: string }

async function currentFan() {
  const user = await getAuthUser()
  if (!user) redirect(`/entrar?next=${PATH}`)
  return ensureFan(user)
}

// redirect() funciona lançando um erro: por isso fica fora de qualquer try/catch.
async function goAfter(step: number, fan: Fan): Promise<never> {
  const { state } = await getWelcome(await payload(), fan)
  redirect(stepHref(nextStep(step, state)))
}

export async function saveDriver(_prev: StepState, form: FormData): Promise<StepState> {
  const fan = await currentFan()
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  const p = await payload()

  const id = Number(form.get('driver'))
  if (!Number.isInteger(id) || id <= 0) return { error: 'Escolha um piloto para continuar.' }
  const { docs } = await p.find({ collection: 'drivers', where: { id: { equals: id } }, limit: 1, depth: 0 })
  const helmet = helmetOf(docs[0]?.slug)
  if (!docs[0] || !helmet) return { error: 'Piloto inválido.' }

  const current = fan.favoriteDriver && typeof fan.favoriteDriver === 'object' ? fan.favoriteDriver : null
  const back = returnTo(form.get('next'))
  if (current?.id === id) return back ? redirect(back) : goAfter(1, fan)
  // Depois do 1º GP, trocar gasta a troca do ano. A pergunta "tem certeza?" fica em Minha conta.
  if ((await getDriverLock(p, fan, current)).status !== 'free') return { error: 'A temporada já começou: para trocar de piloto principal, use Minha conta.' }

  const others = (fan.otherDrivers ?? []).map((d) => (typeof d === 'object' ? d.id : d)).filter((other) => other !== id)
  // O capacete vem junto, a não ser que a pessoa já use outro que escolheu.
  const keeps = fan.avatar && fan.avatar !== DEFAULT_AVATAR && !isDriverHelmet(fan.avatar)
  const saved = await p.update({
    collection: 'fans',
    id: fan.id,
    data: { favoriteDriver: id, otherDrivers: others, ...(!keeps && { avatar: helmet }) },
  })
  return back ? redirect(back) : goAfter(1, saved)
}

export async function saveNickname(_prev: StepState, form: FormData): Promise<StepState> {
  const fan = await currentFan()
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  const handle = cleanNickname(form.get('nickname'))
  if (handle === fan.handle) return goAfter(2, fan)
  const problem = nicknameProblem(handle)
  if (problem) return { error: problem }

  const p = await payload()
  if (await nicknameTaken(p, handle, fan.id)) return { error: takenMessage(handle) }
  let saved: Fan
  try {
    saved = await p.update({ collection: 'fans', id: fan.id, data: { handle } })
  } catch (err) {
    // Duas pessoas pediram o mesmo nickname no mesmo instante: o banco só aceita a primeira.
    if (await nicknameTaken(p, handle, fan.id)) return { error: takenMessage(handle) }
    throw err
  }
  return goAfter(2, saved)
}

// O palpite é o mesmo do bolão; aqui, depois de salvo, a pessoa cai na home já preenchida.
export async function savePickAndFinish(prev: PickState, form: FormData): Promise<PickState> {
  const state = await submitPick(prev, form)
  if (state.ok) redirect('/')
  return state
}
