'use client'

import { startTransition, useActionState } from 'react'
import type { PickState } from '@/lib/pool/save'
import { DNF, LAST_POSITION, type Pick } from '@/lib/pool/score'
import { submitPick } from './actions'

type Props = { raceId: number; drivers: { id: number; label: string }[]; ferraris: { id: number; name: string }[]; pick: Pick | null; submit?: typeof submitPick }

const selectClass = 'h-12 w-full rounded-xl border border-b4 bg-b2 px-4 text-c1 focus:border-c5 focus:outline-none'
const legendClass = 'mb-2 text-sm text-c5'
const positions = Array.from({ length: LAST_POSITION }, (_, i) => i + 1)

// submit: no primeiro acesso (/boas-vindas), salvar também leva para a home.
export default function PickForm({ raceId, drivers, ferraris, pick, submit = submitPick }: Props) {
  const [state, action, pending] = useActionState<PickState, FormData>(submit, {})

  // Palpite antigo, sem nomes: os campos das Ferraris começam vazios e a página explica.
  const unnamed = pick?.ferraris.some((f) => f.driver === null) ? pick.ferraris : null

  const driverSelect = (name: string, label: string, value?: number) => (
    <label key={label} className="flex flex-col gap-1 text-xs text-c5">
      {label}
      <select name={name} required defaultValue={value ?? ''} className={`${selectClass} text-base`}>
        <option value="" disabled>
          Escolha o piloto
        </option>
        {drivers.map((d) => (
          <option key={d.id} value={d.id}>
            {d.label}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <form
      action={action}
      // Com `action` puro, o React limpa o formulário depois de enviar e um erro apagaria
      // as escolhas. Enviando à mão, tudo continua preenchido.
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => action(data))
      }}
      className="flex flex-col gap-6 font-sans"
    >
      <input type="hidden" name="race" value={raceId} />

      <fieldset>
        <legend className={legendClass}>Pódio</legend>
        <div className="grid gap-3 md:grid-cols-3">
          {['1º lugar', '2º lugar', '3º lugar'].map((label, i) => driverSelect('podium', label, pick?.podium[i]))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legendClass}>Largada</legend>
        {driverSelect('pole', 'Quem larga em 1º', pick?.pole)}
      </fieldset>

      <fieldset>
        <legend className={legendClass}>O tamanho da crise: onde chegam as Ferraris</legend>
        <div className="grid grid-cols-2 gap-3">
          {ferraris.map((d) => (
            <label key={d.id} className="flex flex-col gap-1 text-xs text-c5">
              {d.name}
              <select name={`ferrari-${d.id}`} required defaultValue={pick?.ferraris.find((f) => f.driver === d.id)?.position ?? ''} className={`${selectClass} text-base`}>
                <option value="" disabled>
                  Posição
                </option>
                {positions.map((n) => (
                  <option key={n} value={n}>
                    {n}º
                  </option>
                ))}
                <option value={DNF}>Não termina</option>
              </select>
            </label>
          ))}
        </div>
        {unnamed && (
          <p className="mt-2 text-xs text-c5">
            Seu palpite atual é {unnamed.map((f) => (f.position === DNF ? 'não termina' : `${f.position}º`)).join(' e ')}, feito antes de
            pedirmos o nome de cada um. Ele continua valendo assim; se preferir, escolha os pilotos e troque.
          </p>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-P4 font-medium text-c1 transition-opacity disabled:opacity-40"
      >
        {pending ? 'Salvando…' : pick ? 'Trocar palpite' : 'Enviar palpite'}
      </button>

      <p aria-live="polite" className="min-h-5 text-sm">
        {state.ok && !pending && <span className="text-P6">Palpite salvo. Dá para trocar até o prazo.</span>}
        {state.error && !pending && <span className="text-P4">{state.error}</span>}
      </p>
    </form>
  )
}
