'use client'

import Link from 'next/link'
import { useSessionState } from '@/lib/use-signed-in'

// Botão que leva ao grupo do WhatsApp: quem está logado vai para Minha conta; quem não está,
// cria a conta e cai no mesmo lugar. O texto é igual para os dois, então nada pisca na tela.
// (%23 é o "#" escrito de um jeito que cabe dentro de ?next=.)
export default function GroupLink() {
  const signedIn = useSessionState()

  return (
    <Link
      href={signedIn ? '/conta#grupo' : '/entrar?modo=criar&next=/conta%23grupo'}
      prefetch={false}
      className="flex h-12 items-center justify-center rounded-xl bg-P4 px-6 font-sans text-sm font-medium text-c1 transition-opacity hover:opacity-90"
    >
      Entrar no grupo do WhatsApp
    </Link>
  )
}
