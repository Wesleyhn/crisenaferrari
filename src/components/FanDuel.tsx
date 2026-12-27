import type { Duel } from '@/lib/pool/duel'

const average = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const more = (n: number) => `${n === 1 ? 'falta' : 'faltam'} ${n} para entrar na disputa`

// O duelo de torcidas, usado na página do bolão e no cartão da home. Antes do primeiro resultado, a barra é
// quanta gente de cada torcida já palpitou; depois, a média de pontos por palpite.
// Só somas: daqui não sai quem palpitou. mine = a torcida de quem está vendo.
export default function FanDuel({ duel, mine, limit }: { duel: Duel; mine?: number | null; limit?: number }) {
  const { started } = duel
  const rows = duel.rows.slice(0, limit)
  const value = (r: (typeof rows)[number]) => (started ? r.average : r.players) ?? 0
  const max = Math.max(...rows.map(value))
  return (
    <ol className="font-sans text-sm">
      {rows.map((r) => (
        <li key={r.id} className={`-mx-2 rounded-lg px-2 py-2 ${r.id === mine ? 'bg-P1/20' : ''}`}>
          <span className="flex items-center justify-between gap-3 text-c1">
            <span className="flex min-w-0 items-center gap-2">
              {started && <span className="w-5 shrink-0 font-mono text-c5">{r.position ?? '–'}</span>}
              <span className="h-4 w-1 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
              <span>
                {r.name}
                {r.id === mine && <span className="text-c5"> (a sua)</span>}
              </span>
            </span>
            <span className="font-mono">
              {started ? (r.average === null ? '–' : average(r.average)) : r.players}
              <span className="sr-only"> {started ? 'pontos por palpite' : 'já palpitaram'}</span>
            </span>
          </span>
          <span className="mt-1.5 block h-2 overflow-hidden rounded-sm bg-b3" aria-hidden="true">
            {value(r) > 0 && <span className="block h-full bg-P4" style={{ width: `${(value(r) / max) * 100}%` }} />}
          </span>
          <span className="mt-1 block text-xs text-c5">
            {r.players === 0 ? 'Ninguém palpitou ainda' : `${r.players} de ${r.fans} já ${r.players === 1 ? 'palpitou' : 'palpitaram'}`}
            {r.missing > 0 && ` · ${more(r.missing)}`}
          </span>
        </li>
      ))}
    </ol>
  )
}
