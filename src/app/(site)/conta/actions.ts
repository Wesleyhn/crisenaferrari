'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { WEC_CAR_NUMBERS, helmetOf } from '@/lib/avatars'
import { avatarToSave } from '@/lib/collection'
import { getCollection, getDriverLock } from '@/lib/collection-db'
import { MAX_OTHER_DRIVERS } from '@/lib/fan-limits'
import { teamLocked } from '@/lib/driver-lock'
import { deleteFanAccount, ensureFan, getAuthUser } from '@/lib/fans'
import { cleanNickname, nicknameProblem } from '@/lib/nickname'
import { payload } from '@/lib/payload'
import { createClient } from '@/lib/supabase/server'

// Server Actions são endpoints públicos: qualquer um pode chamá-las com qualquer dado.
// Por isso CADA ação confere de novo quem está logado e valida tudo o que recebe,
// sem confiar no que o formulário mostrou na tela.

// confirm: a troca de piloto gasta a única da temporada, então o formulário pergunta antes.
export type ProfileState = { ok?: boolean; error?: string; confirm?: { id: number; from: string; to: string; season: number } }

// Letras (com acento), números, espaço e . _ - '
const NAME_PATTERN = /^[\p{L}\p{N} ._'’-]+$/u

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')

  const fan = await ensureFan(user)
  if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }

  const displayName = String(formData.get('displayName') ?? '').trim().replace(/\s+/g, ' ')
  if (displayName.length < 2 || displayName.length > 60) return { error: 'O nome precisa ter de 2 a 60 caracteres.' }
  if (!NAME_PATTERN.test(displayName)) return { error: 'No nome, use só letras, números, espaço, ponto, hífen, apóstrofo ou _.' }

  const p = await payload()
  const handle = cleanNickname(formData.get('nickname'))
  const problem = nicknameProblem(handle)
  // Quem já tem um nickname fora das regras atuais pode continuar com ele.
  if (problem && handle !== fan.handle) return { error: problem }
  const isTaken = async () =>
    (await p.count({ collection: 'fans', where: { handle: { equals: handle }, id: { not_equals: fan.id } } })).totalDocs > 0
  const taken = { error: `@${handle} já tem dono. Escolha outro nickname.` }
  if (await isTaken()) return taken

  // Os ids dos pilotos vêm do navegador: conferimos se existem mesmo, sem repetir.
  const toId = (value: FormDataEntryValue | null) => (value ? Number(value) : null)
  const favoriteDriver = toId(formData.get('favoriteDriver'))
  const otherDrivers = [...new Set(formData.getAll('otherDrivers').map(toId))].filter(
    (id): id is number => id !== null && id !== favoriteDriver,
  )
  if (otherDrivers.length > MAX_OTHER_DRIVERS) return { error: `Escolha no máximo ${MAX_OTHER_DRIVERS} pilotos além do principal.` }
  const ids = [favoriteDriver, ...otherDrivers].filter((id): id is number => id !== null)
  if (ids.some((id) => !Number.isInteger(id))) return { error: 'Piloto inválido.' }
  const found = ids.length ? (await p.find({ collection: 'drivers', where: { id: { in: ids } }, pagination: false, depth: 0 })).docs : []
  if (found.length !== ids.length) return { error: 'Piloto inválido.' }

  // Piloto principal: livre até o 1º GP da temporada; depois, uma troca só (regra em driver-lock.ts).
  const current = fan.favoriteDriver && typeof fan.favoriteDriver === 'object' ? fan.favoriteDriver : null
  const chosen = found.find((d) => d.id === favoriteDriver) ?? null
  const changing = (chosen?.id ?? null) !== (current?.id ?? null)
  const lock = await getDriverLock(p, fan, current)
  if (changing) {
    if (lock.status === 'used') return { error: `Você já usou a troca de piloto principal de ${lock.season}.` }
    if (chosen && !helmetOf(chosen.slug)) return { error: `${chosen.fullName} não está no grid. Escolha outro piloto principal.` }
  }
  const spendsChange = changing && lock.status === 'last'

  // Equipe principal: vazio = a do piloto. Trava junto com o 1º GP (teamLocked, em driver-lock.ts).
  const favoriteTeam = toId(formData.get('favoriteTeam'))
  const currentTeam = fan.favoriteTeam && typeof fan.favoriteTeam === 'object' ? fan.favoriteTeam.id : (fan.favoriteTeam ?? null)
  if (favoriteTeam !== currentTeam) {
    if (teamLocked({ started: lock.started, hasTeam: currentTeam !== null })) return { error: `A sua equipe principal já vale até o fim de ${lock.season}.` }
    const exists = favoriteTeam === null || (Number.isInteger(favoriteTeam) && (await p.count({ collection: 'teams', where: { id: { equals: favoriteTeam } } })).totalDocs > 0)
    if (!exists) return { error: 'Equipe inválida.' }
  }

  const rawCar = String(formData.get('wecCar') ?? '')
  const wecCar = (WEC_CAR_NUMBERS as readonly string[]).includes(rawCar) ? (rawCar as (typeof WEC_CAR_NUMBERS)[number]) : null

  const rawAvatar = formData.get('avatar')
  const { won } = await getCollection(p, fan)
  const avatar = avatarToSave(rawAvatar, { founderNumber: fan.founderNumber, won, driverSlug: chosen?.slug })

  const rawSince = String(formData.get('fanSince') ?? '').trim()
  const fanSince = rawSince ? Number(rawSince) : null
  if (fanSince !== null && (!Number.isInteger(fanSince) || fanSince < 1950 || fanSince > new Date().getFullYear())) {
    return { error: `"Acompanha a F1 desde" precisa ser um ano entre 1950 e ${new Date().getFullYear()}.` }
  }

  // Por último, com o resto já conferido: a troca que não tem volta pede confirmação para ESTE piloto.
  const target = favoriteDriver ?? 0 // 0 = ficar sem piloto principal
  if (spendsChange && formData.get('confirmDriver') !== String(target)) {
    return { confirm: { id: target, from: current?.fullName ?? '', to: chosen?.fullName ?? 'nenhum piloto', season: lock.season } }
  }

  // Newsletter: checkbox marcado chega como "on"; desmarcado nem chega no formulário.
  // Guardamos QUANDO a pessoa ativou (prova do consentimento, pedida pela LGPD).
  const newsletter = formData.get('newsletter') === 'on'
  const newsletterConsentAt = newsletter ? (fan.newsletter ? fan.newsletterConsentAt : new Date().toISOString()) : null
  const rawTopic = String(formData.get('newsletterTopic') ?? 'all')
  const newsletterTopic = rawTopic === 'f1' || rawTopic === 'wec' ? rawTopic : 'all'

  try {
    await p.update({
      collection: 'fans',
      id: fan.id,
      data: {
        displayName,
        handle,
        favoriteDriver,
        favoriteTeam,
        ...(spendsChange && { driverChangedAt: new Date().toISOString() }),
        otherDrivers,
        wecCar,
        avatar,
        fanSince,
        newsletter,
        newsletterConsentAt,
        newsletterTopic,
      },
    })
  } catch (err) {
    // Duas pessoas pediram o mesmo nickname no mesmo instante: o banco só aceita a primeira.
    if (await isTaken()) return taken
    throw err
  }
  // Continua em Minha conta: refresh() redesenha a página com o que ficou gravado.
  refresh()
  return { ok: true }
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
  if (!fan.handle) return { error: 'Escolha e salve o seu nickname antes de ativar.' }
  await p.update({
    collection: 'fans',
    id: fan.id,
    data: { publicProfileAt: fan.publicProfileAt ?? new Date().toISOString() },
  })
  refresh()
  return { ok: true }
}

// Aparecer (ou não) na seção Prima Ora da home. Também nasce desligado; só o dono muda.
export async function setFounderPublic(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/conta')
  const fan = await ensureFan(user)
  const show = formData.get('public') === '1'

  if (show) {
    if (fan.blocked) return { error: 'Sua conta está bloqueada. Fale com os ADMs.' }
    if (!fan.founderNumber) return { error: 'Só os 100 primeiros torcedores aparecem nessa seção.' }
    if (!fan.handle) return { error: 'Escolha e salve o seu nickname antes.' }
  }
  await (await payload()).update({
    collection: 'fans',
    id: fan.id,
    data: { founderPublicAt: show ? (fan.founderPublicAt ?? new Date().toISOString()) : null },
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
