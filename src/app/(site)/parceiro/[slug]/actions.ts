'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { claimHelmet, type ClaimState } from '@/lib/partners/claim'
import { payload } from '@/lib/payload'

// O endereço vem da página (bind), mas quem confere tudo é o claimHelmet: um pedido pode ser forjado.
export async function claim(slug: string): Promise<ClaimState> {
  const user = await getAuthUser()
  if (!user) redirect(`/entrar?next=${encodeURIComponent(`/parceiro/${slug}`)}`)
  const result = await claimHelmet(await payload(), await ensureFan(user), String(slug))
  revalidatePath('/parceiro/[slug]', 'page')
  return result
}
