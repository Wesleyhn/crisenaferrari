import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { ensureFan, safeNext, toAuthUser } from '@/lib/fans'
import { PATH, returnTo } from '@/lib/welcome'
import { createClient } from '@/lib/supabase/server'

// Para onde o torcedor volta depois de entrar. Chega aqui de dois jeitos:
//
// 1) ?code=...       Volta do Google (ou do link mágico no e-mail padrão do Supabase).
//                    Fluxo PKCE: o código só vale no mesmo navegador que pediu o login,
//                    então quem interceptar o código no caminho não consegue usá-lo.
// 2) ?token_hash=... Links dos nossos e-mails: confirmar cadastro e criar senha nova
//                    (modelos em docs/FASE-4.md e docs/FASE-7.md). Funcionam mesmo se o
//                    e-mail for aberto em outro navegador ou no celular.
// 3) sem código      Login com senha: a sessão já foi gravada nos cookies pelo navegador.
//                    Aqui só criamos o perfil (primeiro login) e escolhemos o destino.
//
// Os códigos dos itens 1 e 2 são de uso único e vencem em 1 hora.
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
      : await supabase.auth.getUser() // confere a sessão no Supabase (não só lê o cookie)

  if (error || !data.user) return NextResponse.redirect(new URL('/entrar?erro=link', request.url))

  const fan = await ensureFan(toAuthUser(data.user)) // primeiro login: cria o perfil

  // Pediu uma página específica? Vai para ela. Se não: quem ainda não escolheu o
  // piloto faz o primeiro acesso guiado; quem já escolheu vai direto para a home.
  // Veio de um post ou do bolão sem ter piloto: escolhe antes, senão o voto e o palpite ficam sem torcida.
  const back = returnTo(requestedNext)
  if (back && !fan.favoriteDriver && !fan.blocked) {
    return NextResponse.redirect(new URL(`${PATH}?next=${encodeURIComponent(back)}`, request.url))
  }
  const next = requestedNext ? safeNext(requestedNext) : fan.favoriteDriver ? '/' : PATH
  return NextResponse.redirect(new URL(next, request.url))
}
