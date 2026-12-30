'use client'

import { useState } from 'react'
import { brakeZones, type Trace } from '@/lib/telemetry/trace'

type Side = { name: string; trace: Trace }
type Corner = { at: number; name: string }

const W = 1000
const MAX_SPEED = 360
const pct = (v: number) => `${v * 100}%`

// Desenho em SVG esticado para caber na tela (preserveAspectRatio="none"); a linha mantém a espessura com
// vector-effect. Os textos ficam em HTML, porque dentro do SVG esticariam junto.
const line = (values: number[], max: number, height: number) =>
  values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * W).toFixed(1)} ${(height - (v / max) * height).toFixed(1)}`).join('')

const strokes = {
  a: { stroke: 'var(--color-P4)', strokeWidth: 2 },
  b: { stroke: 'var(--color-c1)', strokeWidth: 2, strokeDasharray: '5 4' },
} as const

export default function LapChart({ a, b, corners }: { a: Side; b: Side; corners: Corner[] }) {
  const last = a.trace.speed.length - 1
  const [point, setPoint] = useState<number | null>(null)
  const shown = point ?? a.trace.speed.indexOf(Math.max(...a.trace.speed))
  const x = shown / last

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setPoint(Math.round(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * last))
  }

  const near = corners.reduce<Corner | null>((best, c) => (Math.abs(c.at - x) < 0.02 && (!best || Math.abs(c.at - x) < Math.abs(best.at - x)) ? c : best), null)
  const [s1, s2] = a.trace.sectors
  const place = near?.name ?? `Setor ${x < s1 ? 1 : x < s2 ? 2 : 3}`

  const cursor = <span className="pointer-events-none absolute inset-y-0 w-px bg-c5" style={{ left: pct(x) }} aria-hidden="true" />
  const sectorLines = [s1, s2].map((s) => <span key={s} className="pointer-events-none absolute inset-y-0 w-px bg-b4" style={{ left: pct(s) }} aria-hidden="true" />)

  return (
    <div className="font-sans text-sm">
      {/* O valor de cada um no ponto escolhido */}
      <div className="sticky top-0 z-10 -mx-4 border-b border-b3 bg-b1 px-4 py-3 md:mx-0 md:px-0">
        <table className="w-full tabular-nums md:max-w-xl">
          <caption className="pb-2 text-left text-c5">
            <span className="text-c1">{place}</span> · {Math.round(x * 100)}% da volta
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Piloto</th>
              <th scope="col">Velocidade</th>
              <th scope="col">Acelerador</th>
              <th scope="col">Freio</th>
            </tr>
          </thead>
          <tbody>
            {([['a', a], ['b', b]] as const).map(([key, side]) => (
              <tr key={key}>
                <th scope="row" className="py-0.5 text-left font-medium text-c1">
                  <svg width="24" height="6" className="mr-2 inline align-middle" aria-hidden="true">
                    <line x1="0" y1="3" x2="24" y2="3" {...strokes[key]} />
                  </svg>
                  {side.name}
                </th>
                <td className="text-right text-c1">{side.trace.speed[shown]} km/h</td>
                <td className="w-28 text-right text-c5 max-sm:w-20">
                  <span className="max-sm:hidden">acelera </span>
                  {side.trace.throttle[shown]}%
                </td>
                <td className="w-20 text-right text-c5 max-sm:w-16">{side.trace.brake[shown] ? <span className="text-P4">freando</span> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* touch-pan-y: arrastar para o lado move o cursor; para cima e para baixo, rola a página. */}
      <div className="mt-4 cursor-crosshair touch-pan-y select-none" onPointerMove={follow} onPointerDown={follow} aria-hidden="true">
        <div className="relative mb-1 h-5 text-xs text-c5">
          {[0, s1, s2].map((start, i) => (
            <span key={i} className="absolute" style={{ left: pct(start), paddingLeft: i ? 6 : 0 }}>
              Setor {i + 1}
            </span>
          ))}
        </div>

        <div className="relative h-64 border-b border-b4 max-md:h-52">
          {[100, 200, 300].map((v) => (
            <span key={v} className="absolute inset-x-0 border-t border-b3 text-[11px] leading-none text-c5" style={{ bottom: pct(v / MAX_SPEED) }}>
              <span className="absolute top-1 left-0 bg-b1/70 pr-1">{v}</span>
            </span>
          ))}
          {sectorLines}
          <svg viewBox={`0 0 ${W} 300`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
            <path d={line(a.trace.speed, MAX_SPEED, 300)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" {...strokes.a} />
            <path d={line(b.trace.speed, MAX_SPEED, 300)} vectorEffect="non-scaling-stroke" strokeLinejoin="round" {...strokes.b} />
          </svg>
          {cursor}
        </div>
        {corners.length > 0 && (
          <div className="relative mt-1 h-9 text-[11px] leading-4 text-c5">
            {corners.map((c, i) => (
              // Alterna entre duas linhas, para nomes de curvas vizinhas não se atropelarem.
              <span key={c.name} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: pct(c.at), top: i % 2 ? 16 : 0 }}>
                {c.name}
              </span>
            ))}
          </div>
        )}

        <p className="mt-6 mb-2 text-xs text-c5">Acelerador (0 a 100%)</p>
        <div className="relative h-20 border-b border-b4">
          {sectorLines}
          <svg viewBox={`0 0 ${W} 80`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
            <path d={line(a.trace.throttle, 100, 80)} vectorEffect="non-scaling-stroke" {...strokes.a} />
            <path d={line(b.trace.throttle, 100, 80)} vectorEffect="non-scaling-stroke" {...strokes.b} />
          </svg>
          {cursor}
        </div>

        <p className="mt-6 mb-2 text-xs text-c5">Freio (onde cada um está com o pé no pedal)</p>
        <div className="relative flex h-10 flex-col justify-between">
          {([['bg-P4', a], ['bg-c1', b]] as const).map(([color, side], row) => (
            <div key={row} className="relative h-4 rounded-sm bg-b2">
              {brakeZones(side.trace.brake).map(([from, to]) => (
                <span key={from} className={`absolute inset-y-0 rounded-sm ${color}`} style={{ left: pct(from / last), width: pct((to - from + 1) / last) }} />
              ))}
            </div>
          ))}
          {cursor}
        </div>
      </div>

      <label className="mt-6 flex flex-col gap-2 text-c5">
        Passeie pela volta: arraste aqui ou no gráfico
        <input
          type="range"
          min={0}
          max={last}
          value={shown}
          onChange={(e) => setPoint(Number(e.target.value))}
          aria-valuetext={`${place}, ${Math.round(x * 100)}% da volta. ${a.name} ${a.trace.speed[shown]} km/h, ${b.name} ${b.trace.speed[shown]} km/h`}
          className="h-11 w-full cursor-pointer accent-P4"
        />
      </label>
    </div>
  )
}
