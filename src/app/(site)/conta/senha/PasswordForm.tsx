'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const MIN_PASSWORD = 8

type Status = { kind: 'idle' } | { kind: 'saving' } | { kind: 'saved' } | { kind: 'error'; message: string }

export default function PasswordForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function save(formData: FormData) {
    const password = String(formData.get('password') ?? '')
    const confirm = String(formData.get('confirm') ?? '')
    if (password.length < MIN_PASSWORD) {
      return setStatus({ kind: 'error', message: `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.` })
    }
    if (password !== confirm) return setStatus({ kind: 'error', message: 'As duas senhas não são iguais.' })

    setStatus({ kind: 'saving' })
    // updateUser usa a sessão de quem está logado: só dá para mudar a própria senha.
    const { error } = await createClient().auth.updateUser({ password })
    if (!error) return setStatus({ kind: 'saved' })
    setStatus({
      kind: 'error',
      message:
        error.code === 'same_password'
          ? 'Essa já é a sua senha atual.'
          : error.code === 'weak_password'
            ? 'Essa senha é fraca. Misture letras e números.'
            : error.code === 'reauthentication_needed'
              ? 'Por segurança, saia e entre de novo antes de trocar a senha.'
              : 'Não deu para salvar a senha. Tente de novo.',
    })
  }

  if (status.kind === 'saved') {
    return (
      <div role="status" className="rounded-2xl border border-b4 bg-b2 p-6 font-sans">
        <p className="font-display text-2xl font-bold text-c1 uppercase">Senha salva</p>
        <p className="mt-2 text-c5">Da próxima vez, entre com seu e-mail e essa senha.</p>
        <Link href="/conta" className="mt-4 inline-block text-sm text-c5 underline hover:text-c1">
          Voltar para Minha conta
        </Link>
      </div>
    )
  }

  return (
    <form action={save} className="flex flex-col gap-3 rounded-2xl border border-b4 bg-b1 p-6 font-sans">
      <label htmlFor="password" className="text-sm text-c5">
        Senha nova
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        minLength={MIN_PASSWORD}
        autoComplete="new-password"
        aria-describedby="password-hint"
        className="h-12 rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none"
      />
      <p id="password-hint" className="text-xs text-c5">
        Pelo menos {MIN_PASSWORD} caracteres.
      </p>
      <label htmlFor="confirm" className="mt-2 text-sm text-c5">
        Repita a senha
      </label>
      <input
        id="confirm"
        name="confirm"
        type="password"
        required
        autoComplete="new-password"
        className="h-12 rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none"
      />
      <button
        type="submit"
        disabled={status.kind === 'saving'}
        className="mt-2 h-12 rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40"
      >
        {status.kind === 'saving' ? 'Salvando…' : 'Salvar senha'}
      </button>
      {status.kind === 'error' && (
        <p role="alert" className="rounded-xl border border-P4/50 bg-P4/10 px-4 py-3 text-sm text-c1">
          {status.message}
        </p>
      )}
    </form>
  )
}
