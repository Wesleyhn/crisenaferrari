'use server'

import { refresh, revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { savePick, type PickState } from '@/lib/pool/save'

// Quem é o torcedor vem da SESSÃO, nunca do formulário: ninguém palpita no lugar de outro.
export async function submitPick(_prev: PickState, form: FormData): Promise<PickState> {
  const user = await getAuthUser()
  if (!user) redirect('/entrar?next=/bolao')
  const state = await savePick(await payload(), await ensureFan(user), form)
  if (state.ok) {
    revalidatePath('/') // a home é estática e também mostra o gráfico: refaz com o palpite novo
    refresh() // redesenha a página com o palpite salvo
  }
  return state
}
