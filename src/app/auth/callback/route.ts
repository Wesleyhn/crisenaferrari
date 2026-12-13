import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { ensureFan, safeNext, toAuthUser } from '@/lib/fans'
import { createClient } from '@/lib/supabase/server'

// Para onde o torcedor volta depois de entrar. Chega aqui de dois jeitos:
//
// 1) ?code=...       Volta do Google (ou do link mágico no e-mail padrão do Supabase).
//                    Fluxo PKCE: o código só vale no mesmo navegador que pediu o login,
//                    então quem interceptar o código no caminho não consegue usá-lo.
// 2) ?token_hash=... Link mágico do nosso e-mail (modelo em docs/FASE-4.md).
//                    Funciona mesmo se o e-mail for aberto em outro navegador ou no celular.
//
// Os dois códigos são de uso único e vencem em 1 hora.
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const requestedNext = searchParams.get('next')

  const supabase = await createClient()
  const { data, error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      : { data: { user: null }, error: true }

  if (error || !data.user) return NextResponse.redirect(new URL('/entrar?erro=link', request.url))

  const fan = await ensureFan(toAuthUser(data.user)) // primeiro login: cria o perfil

  // Pediu uma página específica? Vai para ela. Se não: quem ainda não escolheu o
  // piloto completa o perfil em /conta; quem já escolheu vai direto para a home.
  const next = requestedNext ? safeNext(requestedNext) : fan.favoriteDriver ? '/' : '/conta'
  return NextResponse.redirect(new URL(next, request.url))
}
