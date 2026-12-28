'use client'

import { startTransition, useActionState } from 'react'
import { NICKNAME_MAX, NICKNAME_MIN } from '@/lib/nickname'
import { saveNickname, type StepState } from './actions'

export default function NicknameStep({ value }: { value: string }) {
  const [state, action, pending] = useActionState<StepState, FormData>(saveNickname, {})
  const error = !pending && state.error

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="flex max-w-lg flex-col gap-3"
    >
      <label htmlFor="nickname" className="text-sm text-c5">
        Nickname
      </label>
      <div className="relative">
        <span className="absolute inset-y-0 left-4 flex items-center text-c5" aria-hidden="true">
          @
        </span>
        <input
          id="nickname"
          name="nickname"
          defaultValue={value}
          required
          minLength={NICKNAME_MIN}
          maxLength={NICKNAME_MAX}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="ze_da_curva"
          aria-describedby="nickname-ajuda"
          aria-invalid={Boolean(error)}
          className="h-12 w-full rounded-xl border border-b4 bg-b2 pr-4 pl-9 text-base text-c1 lowercase focus:border-c5 focus:outline-none"
        />
      </div>
      <p id="nickname-ajuda" className="text-xs text-c5">
        De {NICKNAME_MIN} a {NICKNAME_MAX} caracteres: letras sem acento, números, hífen e _.
      </p>
      {error && (
        <p role="alert" className="text-sm text-P4">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="mt-2 h-12 self-start rounded-xl bg-P4 px-8 font-medium text-c1 transition-opacity disabled:opacity-40 max-sm:w-full">
        {pending ? 'Salvando…' : 'Continuar'}
      </button>
    </form>
  )
}
