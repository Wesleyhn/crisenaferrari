'use client'

import { useState } from 'react'
import { formatLap } from '@/lib/telemetry/duel'
import { cleanLaps, gaps, stintsOf, TYRES, type PaceLap } from '@/lib/telemetry/pace'

type Side = { name: string; laps: PaceLap[] }

const W = 1000
const H = 300
const pct = (v: number) => `${v * 100}%`
const seconds = (ms: number) => `${(Math.abs(ms) / 1000).toFixed(1).replace('.', ',')} s`

const strokes = {
  a: { stroke: 'var(--color-P4)', strokeWidth: 2 },
  b: { stroke: 'var(--color-c1)', strokeWidth: 2, strokeDasharray: '5 4' },
} as const

// Junta números vizinhos em trechos: [3, 4, 5, 9] → [[3, 5], [9, 9]].
function runs(numbers: number[]): [number, number][] {
  const out: [number, number][] = []
  for (const n of numbers) {
    const current = out.at(-1)
    if (current && current[1] === n - 1) current[1] = n
    else out.push([n, n])
  }
  return out
}

function situation(lap?: PaceLap) {
  if (!lap) return 'fora da corrida'
  if (lap.in) return 'entrou nos boxes'
  if (lap.out) return 'saiu dos boxes'
  if (lap.slow) return 'safety car'
  return lap.age === null ? '' : lap.age === 0 ? 'pneu novo' : `pneu com ${lap.age} ${lap.age === 1 ? 'volta' : 'voltas'}`
}

export default function PaceChart({ a, b }: { a: Side; b: Side }) {
  const total = Math.max(a.laps.at(-1)?.n ?? 1, b.laps.at(-1)?.n ?? 1)
  const clean = { a: cleanLaps(a.laps), b: cleanLaps(b.laps) }
  const distance = gaps(a.laps, b.laps)
  const [picked, setPicked] = useState<number | null>(null)
  const lap = picked ?? total

  // Cada volta ocupa uma faixa da largura; o ponto fica no meio dela.
  const x = (n: number) => (n - 0.5) / total
  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setPicked(Math.min(total, Math.max(1, Math.ceil(((e.clientX - box.left) / box.width) * total))))
  }

  // Escala do tempo de volta: só o que as voltas limpas ocupam, com uma folga.
  const times = [...clean.a, ...clean.b].map((l) => l.t!)
  const low = Math.min(...times) - 300
  const high = Math.max(...times) + 300
  const y = (t: number) => (high - t) / (high - low) // de 0 (em cima, mais lento) a 1 (embaixo, mais rápido)
  const step = [500, 1000, 2000, 5000].find((s) => (high - low) / s <= 5) ?? 10_000
  const ticks = Array.from({ length: Math.floor(high / step) - Math.ceil(low / step) + 1 }, (_, i) => (Math.ceil(low / step) + i) * step)
  // A linha se quebra onde faltam voltas limpas: ligar os pontos por cima de uma parada inventaria um ritmo.
  const paceLine = (laps: PaceLap[]) =>
    laps.map((l, i) => `${laps[i - 1]?.n === l.n - 1 ? 'L' : 'M'}${(x(l.n) * W).toFixed(1)} ${(y(l.t!) * H).toFixed(1)}`).join('')

  const reach = Math.max(1000, ...distance.map((d) => Math.abs(d.gap)))
  const gapLine = distance.map((d, i) => `${distance[i - 1]?.n === d.n - 1 ? 'L' : 'M'}${(x(d.n) * W).toFixed(1)} ${(60 - (d.gap / reach) * 56).toFixed(1)}`).join('')

  const slow = runs([...new Set([...a.laps, ...b.laps].filter((l) => l.slow).map((l) => l.n))].sort((m, n) => m - n))
  const bands = slow.map(([from, to]) => (
    <span key={from} className="pointer-events-none absolute inset-y-0 bg-P5/10" style={{ left: pct((from - 1) / total), width: pct((to - from + 1) / total) }} />
  ))
  const cursor = <span className="pointer-events-none absolute inset-y-0 w-px bg-c5" style={{ left: pct(x(lap)) }} />

  const at = { a: a.laps.find((l) => l.n === lap), b: b.laps.find((l) => l.n === lap) }
  const gap = distance.find((d) => d.n === lap)?.gap
  const ahead = gap === undefined ? 'Sem distância medida nesta volta' : gap === 0 ? 'Lado a lado' : `${gap > 0 ? a.name : b.name} ${seconds(gap)} à frente`
  const used = (['S', 'M', 'H', 'I', 'W'] as const).filter((t) => [...a.laps, ...b.laps].some((l) => l.tyre === t))

  return (
    <div className="font-sans text-sm">
      <div className="sticky top-0 z-10 -mx-4 border-b border-b3 bg-b1 px-4 py-3 md:mx-0 md:px-0">
        <table className="w-full tabular-nums md:max-w-xl">
          <caption className="pb-2 text-left text-c5">
            <span className="text-c1">Volta {lap}</span> de {total} · {ahead}
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Piloto</th>
              <th scope="col">Pneu e situação</th>
              <th scope="col">Tempo da volta</th>
            </tr>
          </thead>
          <tbody>
            {([['a', a], ['b', b]] as const).map(([key, side]) => {
              const now = at[key]
              return (
                <tr key={key}>
                  <th scope="row" className="py-0.5 text-left font-medium text-c1">
                    <svg width="24" height="6" className="mr-2 inline align-middle" aria-hidden="true">
                      <line x1="0" y1="3" x2="24" y2="3" {...strokes[key]} />
                    </svg>
                    {side.name}
                  </th>
                  <td className="text-right text-c5 max-sm:text-xs">
                    {now?.tyre && <span className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: TYRES[now.tyre].color }} aria-hidden="true" />}
                    {now?.tyre && <span className="text-c1 max-sm:sr-only">{TYRES[now.tyre].name} </span>}
                    {situation(now)}
                  </td>
                  <td className="w-24 text-right font-mono text-c1 max-sm:w-20">{now?.t ? formatLap(now.t) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 cursor-crosshair touch-pan-y select-none" onPointerMove={follow} onPointerDown={follow} aria-hidden="true">
        <p className="mb-2 text-xs text-c5">Tempo de cada volta (mais embaixo = mais rápido)</p>
        <div className="relative h-64 border-b border-b4 max-md:h-52">
          {bands}
          {ticks.map((t) => (
            <span key={t} className="absolute inset-x-0 border-t border-b3 text-[11px] leading-none text-c5" style={{ top: pct(y(t)) }}>
              <span className="absolute top-1 left-0 bg-b1/70 pr-1">{formatLap(t).slice(0, -2)}</span>
            </span>
          ))}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
            <path d={paceLine(clean.a)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" {...strokes.a} />
            <path d={paceLine(clean.b)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" {...strokes.b} />
          </svg>
          {cursor}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-c5">
          <span>Largada</span>
          <span>Volta {total}</span>
        </div>

        <p className="mt-6 mb-2 text-xs text-c5">Pneus (cada bloco novo é uma parada)</p>
        <div className="relative flex flex-col gap-2.5">
          {([['a', a], ['b', b]] as const).map(([key, side]) => (
            <div key={key}>
              <p className="mb-1 text-[11px] leading-none text-c5">{side.name}</p>
              <div className="relative h-6">
              {stintsOf(side.laps).map((s) => (
                <span
                  key={s.from}
                  className="absolute inset-y-0 grid place-items-center overflow-hidden rounded-sm border-r-2 border-b1 text-[11px] font-semibold text-b1"
                  style={{ left: pct((s.from - 1) / total), width: pct((s.to - s.from + 1) / total), background: s.tyre ? TYRES[s.tyre].color : 'var(--color-b4)' }}
                >
                  {s.to - s.from >= 3 ? s.tyre : ''}
                </span>
              ))}
              </div>
            </div>
          ))}
          {cursor}
        </div>

        <p className="mt-6 mb-2 text-xs text-c5">Distância entre os dois na linha de chegada</p>
        <div className="relative h-32">
          {bands}
          <span className="absolute inset-x-0 top-1/2 border-t border-b4" />
          <span className="absolute top-0 left-0 bg-b1/70 pr-1 text-[11px] text-c5">{a.name} na frente (até {seconds(reach)})</span>
          <span className="absolute bottom-0 left-0 bg-b1/70 pr-1 text-[11px] text-c5">{b.name} na frente</span>
          <svg viewBox={`0 0 ${W} 120`} preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none">
            <path d={gapLine} vectorEffect="non-scaling-stroke" strokeLinejoin="round" stroke="var(--color-P5)" strokeWidth="2" />
          </svg>
          {cursor}
        </div>
      </div>

      <label className="mt-6 flex flex-col gap-2 text-c5">
        Passeie pela corrida: arraste aqui ou no gráfico
        <input
          type="range"
          min={1}
          max={total}
          value={lap}
          onChange={(e) => setPicked(Number(e.target.value))}
          aria-valuetext={`Volta ${lap}. ${ahead}. ${a.name} ${at.a?.t ? formatLap(at.a.t) : 'sem tempo'}, ${b.name} ${at.b?.t ? formatLap(at.b.t) : 'sem tempo'}`}
          className="h-11 w-full cursor-pointer accent-P4"
        />
      </label>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-c5">
        {used.map((t) => (
          <li key={t} className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: TYRES[t].color }} aria-hidden="true" />
            {t}: {TYRES[t].name}
          </li>
        ))}
        {slow.length > 0 && (
          <li className="flex items-center gap-2">
            <span className="h-3 w-4 rounded-sm bg-P5/25" aria-hidden="true" />
            Safety car ou bandeira vermelha
          </li>
        )}
      </ul>
    </div>
  )
}
