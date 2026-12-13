import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Cliente do Supabase para o SERVIDOR (páginas, Server Actions e rotas).
// Lê a sessão dos cookies da requisição. Ler cookies deixa a página dinâmica,
// então use só nas páginas de conta, nunca nas páginas públicas (que são estáticas).
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Server Components não podem gravar cookies. Tudo bem: o proxy (src/proxy.ts)
          // já renovou a sessão antes de a página rodar.
        }
      },
    },
  })
}
