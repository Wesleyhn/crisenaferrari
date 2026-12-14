import { createServerClient } from '@supabase/ssr'
import type { AuthStrategy } from 'payload'

// Login único: quem está logado NO SITE (Supabase) com o e-mail de alguém da
// "Equipe do site" (coleção users) entra no painel sem digitar a senha do Payload.
// A senha do painel continua valendo como reserva (o Payload tenta esta estratégia
// primeiro e, se ela não achar ninguém, usa o login próprio dele).
//
// Segurança:
// - getClaims confere a assinatura do token do Supabase: cookie forjado não passa.
// - O e-mail do token já foi confirmado (Google, link no e-mail ou cadastro confirmado).
// - Pedidos vindos de outro site são ignorados (proteção contra CSRF).

const parseCookies = (header: string | null) =>
  (header ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf('=')
      return { name: part.slice(0, index), value: decodeURIComponent(part.slice(index + 1)) }
    })

export const supabaseStrategy: AuthStrategy = {
  name: 'supabase',
  authenticate: async ({ headers, payload }) => {
    const none = { user: null }

    // Outro site tentando agir em nome do ADM: não autentica.
    if (headers.get('sec-fetch-site') === 'cross-site') return none

    const cookies = parseCookies(headers.get('cookie'))
    if (!cookies.some((c) => /^sb-.*-auth-token/.test(c.name))) return none

    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      // Só lê. A renovação da sessão (que grava cookies) acontece antes, no proxy (src/proxy.ts).
      cookies: { getAll: () => cookies, setAll: () => {} },
    })
    const { data, error } = await supabase.auth.getClaims()
    const email = typeof data?.claims?.email === 'string' ? data.claims.email.toLowerCase() : null
    if (error || !email) return none

    const { docs } = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (!docs[0]) return none

    return { user: { ...docs[0], collection: 'users', _strategy: 'supabase' } }
  },
}
