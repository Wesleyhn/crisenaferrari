'use client'

import { catchError, type ErrorInfo } from 'next/error'
import { useTransition } from 'react'

// Se a busca de um bloco falhar, só ele mostra este aviso; o resto da página continua funcionando.
// retry() pede os dados de novo ao servidor.
function Fallback({ what }: { what: string }, { retry }: ErrorInfo) {
  const [pending, start] = useTransition()
  return (
    <section className="container m-auto mb-12 px-4">
      <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-b4 bg-b2 p-6 font-sans text-sm text-c5">
        <span>Não deu para carregar {what} agora.</span>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => retry())}
          className="h-11 rounded-xl border border-b4 px-5 text-c1 transition-colors hover:border-c5 disabled:opacity-60"
        >
          Tentar de novo
        </button>
      </div>
    </section>
  )
}

export default catchError(Fallback)
