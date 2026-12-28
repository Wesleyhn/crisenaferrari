import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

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
  return updateSession(request)
}

export const config = {
  matcher: ['/', '/inicio', '/conta/:path*', '/boas-vindas', '/bolao', '/parceiro/:path*', '/entrar', '/auth/:path*', '/admin/:path*', '/api/:path*'],
}
