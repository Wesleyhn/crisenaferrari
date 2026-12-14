import { NextResponse } from 'next/server'
import { getAuthUser, isStaff } from '@/lib/fans'

// O menu do site pergunta aqui se mostra o atalho "Painel".
// Resposta de uma pessoa só: nunca pode ficar guardada em cache compartilhado.
const headers = { 'Cache-Control': 'private, no-store' }

export async function GET() {
  const user = await getAuthUser()
  const staff = user ? await isStaff(user) : false
  return NextResponse.json({ staff }, { headers })
}
