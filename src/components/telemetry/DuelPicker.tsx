'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { duelPath, type View } from '@/lib/telemetry/duel'

type Option = { value: string; label: string }
type Props = { view: View; race: string; a: string; b: string; races: Option[]; drivers: Option[] }

const field = 'flex min-w-0 flex-col gap-1.5 text-sm text-c5'
const select = 'h-12 w-full cursor-pointer rounded-xl border border-b4 bg-b2 px-3 font-sans text-base text-c1 transition-colors hover:border-c5'

// Escolher é navegar: cada duelo tem o próprio endereço, então o botão Voltar e o link compartilhado funcionam.
export default function DuelPicker({ view, race, a, b, races, drivers }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const go = (r: string, x: string, y: string) => startTransition(() => router.push(duelPath(r, x, y, view), { scroll: false }))

  return (
    <div aria-busy={pending} className={`grid gap-4 font-sans transition-opacity md:grid-cols-3 ${pending ? 'opacity-60' : ''}`}>
      <label className={field}>
        Grande Prêmio
        <select value={race} onChange={(e) => go(e.target.value, a, b)} className={select}>
          {races.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </label>
      {/* Escolher quem já está do outro lado troca os dois de lugar. */}
      <label className={field}>
        Piloto 1
        <select value={a} onChange={(e) => go(race, e.target.value, e.target.value === b ? a : b)} className={select}>
          {drivers.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </label>
      <label className={field}>
        Piloto 2
        <select value={b} onChange={(e) => go(race, e.target.value === a ? b : a, e.target.value)} className={select}>
          {drivers.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </label>
      <p role="status" className="sr-only">{pending ? 'Carregando a comparação…' : ''}</p>
    </div>
  )
}
