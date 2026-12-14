'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// Três jeitos de usar o formulário de e-mail. Só "criar" e "esqueci" mandam e-mail:
// o login do dia a dia (Google ou senha) não manda nada, o que poupa a cota do Resend.
type Mode = 'entrar' | 'criar' | 'esqueci'

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; title: string; text: string }
  | { kind: 'error'; message: string }

const MIN_PASSWORD = 8

const modeText: Record<Mode, { button: string; busy: string }> = {
  entrar: { button: 'Entrar', busy: 'Entrando…' },
  criar: { button: 'Criar conta', busy: 'Criando…' },
  esqueci: { button: 'Mandar link para criar senha', busy: 'Enviando…' },
}

// Os pedidos saem do NAVEGADOR direto para o Supabase (e não do nosso servidor).
// Assim os limites anti-abuso do Supabase contam por pessoa (pelo IP de cada um),
// e não somam todo mundo no IP do servidor da Vercel.
export default function LoginForm({ next, initialMode = 'entrar' }: { next: string; initialMode?: 'entrar' | 'criar' }) {
  const [accepted, setAccepted] = useState(false)
  const [mode, setMode] = useState<Mode>(initialMode)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  // O endereço de volta precisa estar na lista "Redirect URLs" do Supabase.
  // Sempre com "?" no endereço: os modelos de e-mail emendam "&token_hash=..." no fim.
  const callbackUrl = (to = next) => `${window.location.origin}/auth/callback?${to ? `next=${encodeURIComponent(to)}` : 'from=login'}`

  const switchMode = (to: Mode) => {
    setMode(to)
    setStatus({ kind: 'idle' })
  }

  async function signInWithGoogle() {
    setStatus({ kind: 'sending' })
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl() },
    })
    // Sem erro, o navegador já está indo para o Google.
    if (error) setStatus({ kind: 'error', message: 'Não deu para abrir o login do Google. Tente de novo.' })
  }

  async function submit(formData: FormData) {
    // Armadilha para robôs: campo invisível que pessoa nenhuma preenche.
    if (formData.get('site')) return

    const email = String(formData.get('email') ?? '').trim().toLowerCase()
    const password = String(formData.get('password') ?? '')
    const supabase = createClient()
    setStatus({ kind: 'sending' })

    if (mode === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return setStatus({ kind: 'error', message: errorMessage(error) })
      // A sessão já está nos cookies. O /auth/callback cria o perfil (se for o primeiro
      // login) e decide o destino. Página inteira: o cabeçalho precisa ver o login novo.
      window.location.assign(callbackUrl())
      return
    }

    if (mode === 'criar') {
      if (password.length < MIN_PASSWORD) {
        return setStatus({ kind: 'error', message: `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.` })
      }
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callbackUrl() } })
      if (error) return setStatus({ kind: 'error', message: errorMessage(error) })
      return setStatus({
        kind: 'sent',
        title: 'Confirme seu e-mail',
        // Se o e-mail já tinha conta (pelo Google ou pelo link antigo), o Supabase não manda
        // nada e nem conta isso, para ninguém descobrir quem tem conta. Por isso a dica.
        text: `Mandamos um link para ${email}. Clique nele para ativar a conta; depois é só entrar com a senha. Já tinha entrado aqui antes pelo Google ou por link? Use "Esqueci a senha" para criar uma senha.`,
      })
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callbackUrl('/conta/senha') })
    if (error) return setStatus({ kind: 'error', message: errorMessage(error) })
    setStatus({
      kind: 'sent',
      title: 'Confira seu e-mail',
      text: `Se ${email} tiver conta aqui, chega um link para você criar uma senha nova. Ele vale por 1 hora. Não chegou? Olhe a caixa de spam.`,
    })
  }

  if (status.kind === 'sent') {
    return (
      <div className="rounded-2xl border border-b4 bg-b2 p-6 font-sans" role="status">
        <p className="font-display text-2xl font-bold text-c1 uppercase">{status.title}</p>
        <p className="mt-2 text-c5">{status.text}</p>
        <button type="button" onClick={() => switchMode('entrar')} className="mt-4 text-sm text-c5 underline hover:text-c1">
          Voltar para o login
        </button>
      </div>
    )
  }

  const busy = status.kind === 'sending'
  // Só quem cria conta precisa aceitar a política (o login de quem já tem conta não pede de novo).
  const needsConsent = mode === 'criar'
  const disabled = busy || (needsConsent && !accepted)

  return (
    <div className="flex flex-col gap-6 font-sans">
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={busy}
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
      <p className="-mt-3 text-center text-xs text-c5">
        Entrando com o Google pela primeira vez, você aceita a{' '}
        <Link href="/privacidade" className="underline hover:text-c1">
          política de privacidade
        </Link>
        .
      </p>

      <div className="flex items-center gap-4 text-xs tracking-widest text-c5 uppercase" aria-hidden="true">
        <span className="h-px flex-1 bg-b4" />
        ou com e-mail
        <span className="h-px flex-1 bg-b4" />
      </div>

      {mode !== 'esqueci' && (
        <div role="tablist" aria-label="Conta" className="grid grid-cols-2 rounded-xl border border-b4 p-1 text-sm">
          {(['entrar', 'criar'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => switchMode(tab)}
              className="h-10 rounded-lg text-c5 transition-colors aria-selected:bg-b3 aria-selected:text-c1"
            >
              {tab === 'entrar' ? 'Já tenho conta' : 'Criar conta'}
            </button>
          ))}
        </div>
      )}

      {mode === 'esqueci' && (
        <p className="text-sm text-c5">
          Mandamos um link para você criar uma senha nova. Serve também para quem sempre entrou pelo link no e-mail e
          ainda não tem senha.
        </p>
      )}

      {/* key: trocar de modo recria o formulário (o navegador oferece a senha certa para cada caso). */}
      <form key={mode} action={submit} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm text-c5">
          E-mail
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

        {mode !== 'esqueci' && (
          <>
            <div className="mt-2 flex items-baseline justify-between">
              <label htmlFor="password" className="text-sm text-c5">
                Senha
              </label>
              {mode === 'entrar' && (
                <button type="button" onClick={() => switchMode('esqueci')} className="text-xs text-c5 underline hover:text-c1">
                  Esqueci a senha
                </button>
              )}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={mode === 'criar' ? MIN_PASSWORD : undefined}
              // Diz ao gerenciador de senhas se é para preencher ou para sugerir uma nova.
              autoComplete={mode === 'criar' ? 'new-password' : 'current-password'}
              aria-describedby={mode === 'criar' ? 'password-hint' : undefined}
              className="h-12 rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none"
            />
            {mode === 'criar' && (
              <p id="password-hint" className="text-xs text-c5">
                Pelo menos {MIN_PASSWORD} caracteres.
              </p>
            )}
          </>
        )}

        {needsConsent && (
          <label className="mt-2 flex items-start gap-3 text-sm text-c5">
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
              . Guardamos só o que você escolhe no perfil (nome, pilotos, avatar); nada de foto ou telefone.
            </span>
          </label>
        )}

        {/* Armadilha para robôs: escondida de pessoas e de leitores de tela. */}
        <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={disabled}
          className="mt-2 h-12 rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40"
        >
          {busy ? modeText[mode].busy : modeText[mode].button}
        </button>
        {mode === 'esqueci' && (
          <button type="button" onClick={() => switchMode('entrar')} className="text-sm text-c5 underline hover:text-c1">
            Voltar para o login
          </button>
        )}
      </form>

      {status.kind === 'error' && (
        <p role="alert" className="rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 text-sm text-c1">
          {status.message}
        </p>
      )}
    </div>
  )
}

// Mensagens do Supabase em português. "Senha errada" e "e-mail sem conta" dão a mesma
// resposta de propósito: assim ninguém descobre quais e-mails têm conta aqui.
function errorMessage(error: { status?: number; code?: string; message: string }) {
  if (error.status === 429) return 'Muitas tentativas seguidas. Espere um minuto e tente de novo.'
  switch (error.code) {
    case 'invalid_credentials':
      return 'E-mail ou senha incorretos. Sempre entrou pelo link no e-mail? Use "Esqueci a senha" para criar uma.'
    case 'email_not_confirmed':
      return 'Falta confirmar o e-mail: clique no link que mandamos quando você criou a conta.'
    case 'weak_password':
      return 'Essa senha é fraca. Use pelo menos 8 caracteres, misturando letras e números.'
    case 'user_already_exists':
      return 'Esse e-mail já tem conta. Entre com a senha ou use "Esqueci a senha".'
    case 'over_email_send_rate_limit':
      return 'Mandamos e-mails demais nesta hora. Tente de novo mais tarde ou entre com o Google.'
    default:
      return 'Algo deu errado. Confira os dados e tente de novo.'
  }
}
