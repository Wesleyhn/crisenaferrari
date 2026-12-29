'use client'

import { startTransition, useActionState, useState } from 'react'
import HelmetAvatar from '@/components/HelmetAvatar'
import { saveDriver, type StepState } from './actions'

export type DriverCard = { id: number; name: string; helmet: string; color: string }

// Cada piloto é um rádio escondido dentro de um cartão: funciona com o teclado e com leitor de tela.
// next: para onde voltar depois de escolher (vazio = o próximo passo).
export default function DriverStep({ drivers, value, next }: { drivers: DriverCard[]; value: number | null; next: string | null }) {
  const [state, action, pending] = useActionState<StepState, FormData>(saveDriver, {})
  const [chosen, setChosen] = useState(value)
  const name = drivers.find((d) => d.id === chosen)?.name

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
    >
      {next && <input type="hidden" name="next" value={next} />}
      <fieldset>
        <legend className="sr-only">Piloto principal</legend>
        <div className="grid grid-cols-6 gap-3 max-lg:grid-cols-4 max-sm:grid-cols-3 max-sm:gap-2">
          {drivers.map((d) => (
            <label
              key={d.id}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-b4 bg-b2 px-2 pt-4 pb-3 text-center text-sm text-c5 transition-colors hover:border-c5 has-[:checked]:border-P4 has-[:checked]:bg-P1/15 has-[:checked]:text-c1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-c1"
            >
              <input type="radio" name="driver" value={d.id} required checked={chosen === d.id} onChange={() => setChosen(d.id)} className="sr-only" />
              <HelmetAvatar avatar={d.helmet} className="size-16 max-sm:size-14" />
              <span className="max-w-full break-words">{d.name}</span>
              <span className="h-1 w-8 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
      {/* Gruda no pé da tela: no celular, a lista é maior que ela. */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-b4 bg-b1 px-4 py-4">
        {state.error && !pending && (
          <p role="alert" className="mb-3 text-sm text-P4">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending || !chosen} className="h-12 w-full rounded-xl bg-P4 px-8 font-medium text-c1 transition-opacity disabled:opacity-40 sm:w-auto">
          {pending ? 'Salvando…' : name ? `Continuar com ${name}` : 'Escolha um piloto'}
        </button>
      </div>
    </form>
  )
}
