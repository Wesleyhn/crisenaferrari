import { NextResponse, type NextRequest } from 'next/server'
import { hasSessionCookie, updateSession } from '@/lib/supabase/proxy'

// Proxy (antigo "middleware"): roda antes das páginas listadas no matcher.
// Aqui ele renova a sessão do Supabase. As outras páginas públicas ficam de fora
// para continuarem estáticas e rápidas; nelas, o navegador renova a sessão sozinho.
// /admin e /api entram porque o painel aceita o login do site (src/lib/supabase/payload-strategy.ts)
// e precisa receber a sessão já renovada.
//
// "/" tem duas versões: a do visitante (estática, page.tsx) e a de quem está logado (inicio/page.tsx).
// A escolha acontece aqui, antes de a página chegar: ninguém vê uma versão piscar antes da outra.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/') return updateSession(request, '/inicio')
  // /inicio é um endereço interno: quem digitar vai para "/".
  if (pathname === '/inicio') return NextResponse.redirect(new URL('/', request.url))
  // Sem cookie de login não há conta para mostrar: vai direto para "Entrar", antes de o molde de carregamento
  // aparecer. É só um atalho: quem confere a sessão de verdade continua sendo a página.
  if (pathname === '/conta' && request.method !== 'POST' && !hasSessionCookie(request)) {
    return NextResponse.redirect(new URL('/entrar?next=/conta', request.url))
  }
  return updateSession(request)
}

export const config = {
  matcher: ['/', '/inicio', '/conta/:path*', '/boas-vindas', '/bolao', '/liga/:path*', '/parceiro/:path*', '/entrar', '/auth/:path*', '/admin/:path*', '/api/:path*'],
}
