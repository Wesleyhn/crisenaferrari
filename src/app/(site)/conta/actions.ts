'use server'

import { redirect } from 'next/navigation'
import { deleteFanAccount, ensureFan, getAuthUser } from '@/lib/fans'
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

  // O id do piloto vem do navegador: conferimos se ele existe mesmo.
  const rawDriver = String(formData.get('favoriteDriver') ?? '')
  let favoriteDriver: number | null = null
  if (rawDriver) {
    const id = Number(rawDriver)
    const p = await payload()
    const exists = Number.isInteger(id) && (await p.count({ collection: 'drivers', where: { id: { equals: id } } })).totalDocs > 0
    if (!exists) return { error: 'Piloto inválido.' }
    favoriteDriver = id
  }

  // Newsletter: checkbox marcado chega como "on"; desmarcado nem chega no formulário.
  // Guardamos QUANDO a pessoa ativou (prova do consentimento, pedida pela LGPD).
  const newsletter = formData.get('newsletter') === 'on'
  const newsletterConsentAt = newsletter ? (fan.newsletter ? fan.newsletterConsentAt : new Date().toISOString()) : null

  await (await payload()).update({
    collection: 'fans',
    id: fan.id,
    data: { displayName, favoriteDriver, newsletter, newsletterConsentAt },
  })
  // Perfil salvo: volta para a home, que mostra o cartão do piloto escolhido.
  // (redirect lança um "erro" especial que o Next transforma em navegação; nada roda depois dele.)
  redirect('/')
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
