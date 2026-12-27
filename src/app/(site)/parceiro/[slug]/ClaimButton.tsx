'use client'

import { useActionState } from 'react'
import type { ClaimState } from '@/lib/partners/claim'
import { claim } from './actions'

export default function ClaimButton({ slug }: { slug: string }) {
  const [state, action, pending] = useActionState<ClaimState>(() => claim(slug), {})
  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-P4 px-8 font-medium text-c1 transition-opacity disabled:opacity-40 max-sm:w-full"
      >
        {pending ? 'Pegando…' : 'Pegar meu capacete'}
      </button>
      <p role="alert" className="mt-3 text-sm text-P4 empty:hidden">
        {state.error}
      </p>
    </form>
  )
}
