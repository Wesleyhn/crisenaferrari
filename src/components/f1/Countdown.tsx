'use client'

import { useSyncExternalStore } from 'react'

// Componente de cliente ('use client'): roda no navegador para poder
// atualizar o relógio a cada segundo. O resto da página continua estático.

// target: data ISO do começo. what: o que começa, se não for a corrida.
type Props = { target: string; what?: string }

const UNITS = [
  { label: 'dias', ms: 86_400_000 },
  { label: 'horas', ms: 3_600_000 },
  { label: 'min', ms: 60_000 },
  { label: 'seg', ms: 1_000 },
] as const

function split(diff: number) {
  let rest = Math.max(diff, 0)
  return UNITS.map((unit) => {
    const value = Math.floor(rest / unit.ms)
    rest -= value * unit.ms
    return { label: unit.label, value }
  })
}

// O relógio é uma "fonte externa" ao React. useSyncExternalStore assina essa fonte:
// subscribe avisa o React a cada segundo; getSnapshot lê o segundo atual.
const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, 1000)
  return () => clearInterval(timer) // para o relógio ao sair da página
}
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000
// No servidor não há "agora" do visitante: devolve null e a tela mostra "--"
// até o navegador assumir (assim o HTML do servidor e do navegador batem).
const getServerSnapshot = () => null

export default function Countdown({ target, what = 'Corrida' }: Props) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const diff = now === null ? null : new Date(target).getTime() - now

  if (diff !== null && diff <= 0) {
    return (
      <p className="flex items-center gap-3 font-display text-3xl font-semibold text-c1">
        <span className="size-3 animate-pulse rounded-full bg-P4" aria-hidden="true" />
        Valendo! {what} em andamento.
      </p>
    )
  }

  const parts = diff === null ? UNITS.map((u) => ({ label: u.label, value: null })) : split(diff)

  return (
    <div className="flex gap-3" role="timer" aria-label={`Contagem regressiva: ${what}`}>
      {parts.map((part) => (
        <div key={part.label} className="flex min-w-20 flex-col items-center rounded-xl border border-b3 bg-b1 px-3 py-3 max-md:min-w-16">
          <span className="font-mono text-4xl font-bold text-c1 tabular-nums max-md:text-2xl">
            {part.value === null ? '--' : String(part.value).padStart(2, '0')}
          </span>
          <span className="font-sans text-xs tracking-widest text-c5 uppercase">{part.label}</span>
        </div>
      ))}
    </div>
  )
}
