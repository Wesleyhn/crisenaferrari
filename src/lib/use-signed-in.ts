'use client'

import { useSyncExternalStore } from 'react'

// Tem sessão do Supabase neste navegador? As páginas públicas são estáticas (o servidor
// não sabe quem está logado), então o navegador decide olhando se o cookie de login existe.
// Serve só para a interface (menu, cartão da home): quem protege os dados de verdade é o
// servidor, que confere o token em /conta, na home pessoal e nas rotas /api.
const hasSessionCookie = () => /(?:^|;\s*)sb-[^=]*-auth-token/.test(document.cookie)
const noSubscribe = () => () => {}

// No servidor (e na primeira pintura) devolve false; logo depois, o valor real.
export const useSignedIn = () => useSyncExternalStore(noSubscribe, hasSessionCookie, () => false)

// Igual, mas devolve null enquanto não dá para saber (no servidor e na primeira pintura).
// Use quando mostrar a coisa errada por um instante incomoda: o convite para criar conta
// não pode piscar para quem já está logado.
export const useSessionState = () =>
  useSyncExternalStore<boolean | null>(noSubscribe, hasSessionCookie, () => null)
