'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; email: string }
  | { kind: 'error'; message: string }

// O pedido de login sai do NAVEGADOR direto para o Supabase (e não do nosso servidor).
// Assim os limites anti-abuso do Supabase contam por pessoa (pelo IP de cada um),
// e não somam todo mundo no IP do servidor da Vercel.
export default function LoginForm({ next }: { next: string }) {
  const [accepted, setAccepted] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  // O endereço de volta precisa estar na lista "Redirect URLs" do Supabase.
  // Sempre com "?" no endereço: o modelo do e-mail emenda "&token_hash=..." no fim.
  const callbackUrl = () =>
    `${window.location.origin}/auth/callback?${next ? `next=${encodeURIComponent(next)}` : 'from=login'}`

  async function signInWithGoogle() {
    setStatus({ kind: 'sending' })
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl() },
    })
    // Sem erro, o navegador já está indo para o Google.
    if (error) setStatus({ kind: 'error', message: 'Não deu para abrir o login do Google. Tente de novo.' })
  }

  async function sendMagicLink(formData: FormData) {
    // Armadilha para robôs: campo invisível que pessoa nenhuma preenche.
    if (formData.get('site')) return setStatus({ kind: 'sent', email: '' })

    const email = String(formData.get('email') ?? '').trim().toLowerCase()
    setStatus({ kind: 'sending' })
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl(), shouldCreateUser: true },
    })
    if (!error) return setStatus({ kind: 'sent', email })
    setStatus({
      kind: 'error',
      message:
        error.status === 429
          ? 'Muitos pedidos seguidos. Espere um minuto e tente de novo.'
          : 'Não deu para enviar o link. Confira o e-mail e tente de novo.',
    })
  }

  if (status.kind === 'sent') {
    return (
      <div className="rounded-2xl border border-b4 bg-b2 p-6 font-sans" role="status">
        <p className="font-display text-2xl font-bold text-c1 uppercase">Confira seu e-mail</p>
        <p className="mt-2 text-c5">
          Mandamos um link de acesso{status.email && <> para <strong className="text-c1">{status.email}</strong></>}. Ele vale
          por 1 hora e só funciona uma vez. Não chegou? Olhe a caixa de spam.
        </p>
        <button type="button" onClick={() => setStatus({ kind: 'idle' })} className="mt-4 text-sm text-c5 underline hover:text-c1">
          Usar outro e-mail
        </button>
      </div>
    )
  }

  const busy = status.kind === 'sending'
  const disabled = busy || !accepted

  return (
    <div className="flex flex-col gap-6 font-sans">
      <label className="flex items-start gap-3 text-sm text-c5">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          className="mt-0.5 size-4 accent-P4"
        />
        <span>
          Li e aceito a{' '}
          <Link href="/privacidade" className="text-c1 underline hover:text-P4">
            política de privacidade
          </Link>
          . Guardamos só o seu nome de exibição e o piloto favorito.
        </span>
      </label>

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={disabled}
        className="flex h-12 items-center justify-center gap-3 rounded-xl bg-c1 font-medium text-b1 transition-opacity disabled:opacity-40"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2z" />
          <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z" />
          <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z" />
        </svg>
        Entrar com Google
      </button>

      <div className="flex items-center gap-4 text-xs tracking-widest text-c5 uppercase" aria-hidden="true">
        <span className="h-px flex-1 bg-b4" />
        ou
        <span className="h-px flex-1 bg-b4" />
      </div>

      <form action={sendMagicLink} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm text-c5">
          Receba um link de acesso no seu e-mail (sem senha)
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="voce@exemplo.com"
          className="h-12 rounded-xl border border-b4 bg-b2 px-4 text-c1 placeholder:text-c5/60 focus:border-c5 focus:outline-none"
        />
        {/* Armadilha para robôs: escondida de pessoas e de leitores de tela. */}
        <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={disabled}
          className="h-12 rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40"
        >
          {busy ? 'Enviando…' : 'Enviar link de acesso'}
        </button>
      </form>

      {!accepted && <p className="text-xs text-c5">Marque a caixa acima para continuar.</p>}
      {status.kind === 'error' && (
        <p role="alert" className="rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 text-sm text-c1">
          {status.message}
        </p>
      )}
    </div>
  )
}
