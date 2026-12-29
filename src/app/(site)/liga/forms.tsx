'use client'

import { startTransition, useActionState, useState } from 'react'
import type { LeagueState } from '@/lib/leagues/db'
import { NAME_MAX, NAME_MIN } from '@/lib/leagues/rules'
import { NICKNAME_MAX, NICKNAME_MIN } from '@/lib/nickname'
import { create, join, rename } from './actions'

type FormAction = (prev: LeagueState, form: FormData) => Promise<LeagueState>

const input = 'h-12 w-full min-w-0 rounded-xl border border-b4 bg-b1 px-4 text-base text-c1 placeholder:text-c5/60 focus:border-c5 focus:outline-none'
const main = 'h-12 shrink-0 rounded-xl bg-P4 px-6 font-medium text-c1 transition-opacity disabled:opacity-40'

const Message = ({ state }: { state: LeagueState }) => (
  <p aria-live="polite" className={`mt-2 text-sm empty:hidden ${state.error ? 'text-P4' : 'text-P6'}`}>
    {state.error ?? state.ok}
  </p>
)

// Enviando à mão (sem `action` no form), um erro não apaga o que a pessoa digitou.
function useForm(fn: FormAction) {
  const [state, action, pending] = useActionState<LeagueState, FormData>(fn, {})
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }
  return { state: pending ? {} : state, pending, onSubmit }
}

// Criar (sem code) ou trocar o nome (com code).
export function NameForm({ code, name }: { code?: string; name?: string }) {
  const { state, pending, onSubmit } = useForm(code ? rename.bind(null, code) : create)
  return (
    <form onSubmit={onSubmit}>
      <label htmlFor="nome-da-liga" className="mb-1 block text-sm text-c5">
        Nome da liga
      </label>
      <div className="flex gap-2 max-sm:flex-col">
        <input id="nome-da-liga" name="name" required minLength={NAME_MIN} maxLength={NAME_MAX} defaultValue={name} autoComplete="off" placeholder="Família, pessoal do trabalho…" className={input} />
        <button type="submit" disabled={pending} className={main}>
          {code ? (pending ? 'Salvando…' : 'Salvar nome') : pending ? 'Criando…' : 'Criar liga'}
        </button>
      </div>
      <Message state={state} />
    </form>
  )
}

export function JoinForm({ code, needsNickname }: { code: string; needsNickname: boolean }) {
  const { state, pending, onSubmit } = useForm(join.bind(null, code))
  return (
    <form onSubmit={onSubmit}>
      {needsNickname && (
        <div className="mb-3">
          <label htmlFor="nickname" className="mb-1 block text-sm text-c5">
            Escolha o seu nickname, o nome que os outros veem
          </label>
          <input id="nickname" name="nickname" required minLength={NICKNAME_MIN} maxLength={NICKNAME_MAX} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="ze_da_curva" className={`${input} lowercase`} />
          <p className="mt-1 text-xs text-c5">Letras sem acento, números, hífen e _.</p>
        </div>
      )}
      <button type="submit" disabled={pending} className={`${main} max-sm:w-full`}>
        {pending ? 'Entrando…' : 'Entrar na liga'}
      </button>
      <Message state={state} />
    </form>
  )
}

// Ação sem volta: o primeiro toque pergunta, o segundo faz.
export function ConfirmButton({ action, label, question, yes }: { action: () => Promise<LeagueState>; label: string; question: string; yes: string }) {
  const [asking, setAsking] = useState(false)
  const [state, run, pending] = useActionState<LeagueState>(async () => {
    const result = await action()
    setAsking(false)
    return result
  }, {})
  if (!asking) {
    return (
      <div>
        <button type="button" onClick={() => setAsking(true)} className="min-h-11 text-sm text-c1 underline transition-colors hover:text-P4">
          {label}
        </button>
        <Message state={state} />
      </div>
    )
  }
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <span className="text-c1">{question}</span>
      <button type="button" autoFocus disabled={pending} onClick={() => startTransition(() => run())} className="min-h-11 rounded-xl bg-P4 px-4 font-medium text-c1 disabled:opacity-40">
        {pending ? 'Um instante…' : yes}
      </button>
      <button type="button" disabled={pending} onClick={() => setAsking(false)} className="min-h-11 text-c5 underline hover:text-c1">
        Cancelar
      </button>
    </div>
  )
}
