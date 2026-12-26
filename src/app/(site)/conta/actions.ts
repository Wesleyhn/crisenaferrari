'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { WEC_CAR_NUMBERS, isAvatarKey } from '@/lib/avatars'
import { deleteFanAccount, ensureFan, getAuthUser } from '@/lib/fans'
import { pickHandle } from '@/lib/handle'
import { payload } from '@/lib/payload'
import { createClient } from '@/lib/supabase/server'

// Server Actions são endpoints públicos: qualquer um pode chamá-las com qualquer dado.
// Por isso CADA ação confere de novo quem está logado e valida tudo o que recebe,
// sem confiar no que o formulário mostrou na tela.

export type ProfileState = { ok?: boolean; error?: string }

// Letras (com acento), números, espaço e . _ -
const NAME_PATTERN = /^[\p{L}\p{N} ._-]+$/u

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')

  const fan = await ensureFan(user)
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }

  const displayName = String(formData.get('displayName') ?? '').trim().replace(/\s+/g, ' ')
  if (displayName.length < 2 || displayName.length > 30) return { error: 'O nome precisa ter de 2 a 30 caracteres.' }
  if (!NAME_PATTERN.test(displayName)) return { error: 'Use só letras, números, espaço, ponto, hífen ou _.' }

  // Os ids dos pilotos vêm do navegador: conferimos se existem mesmo, sem repetir.
  const toId = (value: FormDataEntryValue | null) => (value ? Number(value) : null)
  const favoriteDriver = toId(formData.get('favoriteDriver'))
  const otherDrivers = [...new Set(formData.getAll('otherDrivers').map(toId))].filter(
    (id): id is number => id !== null && id !== favoriteDriver,
  )
  if (otherDrivers.length > 2) return { error: 'Escolha no máximo 2 pilotos além do principal.' }
  const ids = [favoriteDriver, ...otherDrivers].filter((id): id is number => id !== null)
  if (ids.some((id) => !Number.isInteger(id))) return { error: 'Piloto inválido.' }
  if (ids.length > 0) {
    const found = await (await payload()).count({ collection: 'drivers', where: { id: { in: ids } } })
    if (found.totalDocs !== ids.length) return { error: 'Piloto inválido.' }
  }

  const rawCar = String(formData.get('wecCar') ?? '')
  const wecCar = (WEC_CAR_NUMBERS as readonly string[]).includes(rawCar) ? (rawCar as (typeof WEC_CAR_NUMBERS)[number]) : null

  const rawAvatar = formData.get('avatar')
  const avatar = isAvatarKey(rawAvatar) ? rawAvatar : null

  const rawSince = String(formData.get('fanSince') ?? '').trim()
  const fanSince = rawSince ? Number(rawSince) : null
  if (fanSince !== null && (!Number.isInteger(fanSince) || fanSince < 1950 || fanSince > new Date().getFullYear())) {
    return { error: `"Acompanha a F1 desde" precisa ser um ano entre 1950 e ${new Date().getFullYear()}.` }
  }

  // Newsletter: checkbox marcado chega como "on"; desmarcado nem chega no formulário.
  // Guardamos QUANDO a pessoa ativou (prova do consentimento, pedida pela LGPD).
  const newsletter = formData.get('newsletter') === 'on'
  const newsletterConsentAt = newsletter ? (fan.newsletter ? fan.newsletterConsentAt : new Date().toISOString()) : null
  const rawTopic = String(formData.get('newsletterTopic') ?? 'all')
  const newsletterTopic = rawTopic === 'f1' || rawTopic === 'wec' ? rawTopic : 'all'

  // O endereço do perfil público acompanha o nome: quem troca o nome não quer o antigo no link.
  const p = await payload()
  const handle = fan.handle ? await pickHandle(p, fan, displayName) : fan.handle

  await p.update({
    collection: 'fans',
    id: fan.id,
    data: { displayName, handle, favoriteDriver, otherDrivers, wecCar, avatar, fanSince, newsletter, newsletterConsentAt, newsletterTopic },
  })
  // Perfil salvo: volta para a home, que mostra o cartão do piloto escolhido.
  // (redirect lança um "erro" especial que o Next transforma em navegação; nada roda depois dele.)
  redirect('/')
}

// Liga ou desliga o perfil público (/torcedor/…). Nasce desligado; só o dono muda.
export async function setPublicProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')
  const fan = await ensureFan(user)
  const p = await payload()

  if (formData.get('public') !== '1') {
    await p.update({ collection: 'fans', id: fan.id, data: { publicProfileAt: null } })
    refresh()
    return { ok: true }
  }

  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
  await p.update({
    collection: 'fans',
    id: fan.id,
    data: {
      handle: await pickHandle(p, fan, fan.displayName),
      publicProfileAt: fan.publicProfileAt ?? new Date().toISOString(),
    },
  })
  refresh()
  return { ok: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}

export async function deleteAccount(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')

  // Confirmação digitada: evita apagar a conta com um clique sem querer.
  if (String(formData.get('confirm') ?? '').trim().toUpperCase() !== 'APAGAR') {
    return { error: 'Digite APAGAR para confirmar.' }
  }

  await deleteFanAccount(user.id)
  // O usuário já não existe no Supabase; só limpamos os cookies deste navegador.
  await (await createClient()).auth.signOut({ scope: 'local' })
  redirect('/')
}
