import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Renova a sessão do torcedor antes de a página rodar.
// O "crachá" de acesso (access token) vale 1 hora; quando vence, o Supabase troca
// por um novo usando o refresh token. Páginas (Server Components) não podem gravar
// cookies, então essa troca precisa acontecer aqui, no proxy.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  // Visitante sem cookie do Supabase: não há sessão para renovar.
  if (!request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) return response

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
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value))
        },
      },
    },
  )

  // Não coloque nada entre createServerClient e getClaims: é o getClaims que renova a sessão.
  await supabase.auth.getClaims()

  return response
}
