'use client'

import { useTransition } from 'react'
import Header from '@/components/Header'

// Só aparece se nem o perfil da pessoa carregar. Falha de um bloco sozinho fica em SectionError.
export default function MyHomeError({ retry }: { error: unknown; retry: () => void }) {
  const [pending, start] = useTransition()
  return (
    <main className="min-h-dvh bg-b1">
      <Header />
      <div role="alert" className="container m-auto px-4 py-20 font-sans text-c5">
        <h1 className="font-display text-5xl font-bold text-c1 max-md:text-4xl">Não deu para abrir a sua página.</h1>
        <p className="mt-3">Os seus dados estão a salvo. Costuma ser coisa de instantes.</p>
        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => retry())}
          className="mt-6 h-12 rounded-xl bg-P4 px-6 font-medium text-c1 transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          Tentar de novo
        </button>
      </div>
    </main>
  )
}
