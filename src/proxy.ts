import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

// Proxy (antigo "middleware"): roda antes das páginas listadas no matcher.
// Aqui ele só renova a sessão do Supabase. As páginas públicas ficam de fora
// para continuarem estáticas e rápidas; nelas, o navegador renova a sessão sozinho.
// /admin e /api entram porque o painel aceita o login do site (src/lib/supabase/payload-strategy.ts)
// e precisa receber a sessão já renovada.
export function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  matcher: ['/conta/:path*', '/bolao', '/parceiro/:path*', '/entrar', '/auth/:path*', '/admin/:path*', '/api/:path*'],
}
