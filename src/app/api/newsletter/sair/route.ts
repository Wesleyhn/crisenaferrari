import { NextResponse, type NextRequest } from 'next/server'
import { unsubscribe } from '@/lib/newsletter/unsubscribe'

// Descadastro "com um clique" (RFC 8058): é o botão "Cancelar inscrição" que o Gmail
// e o Apple Mail mostram no topo do e-mail. O app de e-mail faz um POST para cá.
// Só POST: um GET (que robôs e antivírus fazem ao "abrir" links) nunca descadastra ninguém.
export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const ok = await unsubscribe(searchParams.get('f'), searchParams.get('t'))
  return NextResponse.json({ ok }, { status: ok ? 200 : 400 })
}
