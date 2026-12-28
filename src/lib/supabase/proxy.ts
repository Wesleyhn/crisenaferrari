import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Tem cookie do Supabase? (Não diz se a sessão ainda vale.)
export const hasSessionCookie = (request: NextRequest) => request.cookies.getAll().some((c) => c.name.startsWith('sb-'))

// Renova a sessão do torcedor antes de a página rodar.
// O "crachá" de acesso (access token) vale 1 hora; quando vence, o Supabase troca
// por um novo usando o refresh token. Páginas (Server Components) não podem gravar
// cookies, então essa troca precisa acontecer aqui, no proxy.
//
// signedInPath: se a pessoa estiver mesmo logada (token conferido), entrega esta outra página,
// sem mudar o endereço que aparece no navegador. É assim que "/" vira a home pessoal.
export async function updateSession(request: NextRequest, signedInPath?: string) {
  let response = NextResponse.next({ request })

  // Visitante sem cookie do Supabase: não há sessão para renovar.
  if (!hasSessionCookie(request)) return response

  let authHeaders: [string, string][] = []
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          // 1) para a página que vai rodar agora ler os cookies novos
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          // 2) para o navegador guardar os cookies novos
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          // 3) cabeçalhos que impedem CDNs de guardar uma resposta com a sessão de alguém
          authHeaders = Object.entries(headers ?? {})
          authHeaders.forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    },
  )

  // Não coloque nada entre createServerClient e getClaims: é o getClaims que renova a sessão.
  const { data } = await supabase.auth.getClaims()
  if (!signedInPath || !data?.claims?.sub) return response

  const url = request.nextUrl.clone()
  url.pathname = signedInPath
  const rewrite = NextResponse.rewrite(url, { request })
  // A sessão pode ter sido renovada agora: os cookies e os cabeçalhos novos vão junto.
  response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie))
  authHeaders.forEach(([key, value]) => rewrite.headers.set(key, value))
  return rewrite
}
