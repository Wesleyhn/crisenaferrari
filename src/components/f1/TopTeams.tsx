import Link from 'next/link'
import { getTeamFans } from '@/lib/f1/followers'
import { payload } from '@/lib/payload'

// Quantos torcedores cada equipe tem no site (a versão pública do que o painel mostra). Só somas.
export default async function TopTeams() {
  const teams = (await getTeamFans(await payload())).filter((t) => t.count > 0)
  if (teams.length === 0) return null
  const max = teams[0].count
  const total = teams.reduce((sum, t) => sum + t.count, 0)

  return (
    <section aria-labelledby="torcida-por-equipe" className="fade-in stagger-3 mb-12 rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="torcida-por-equipe" className="font-display text-3xl font-semibold text-c1">
          A torcida por equipe
        </h2>
        <p className="font-sans text-xs text-c5">{total} torcedores com equipe</p>
      </div>

      {/* columns: a lista desce pela primeira coluna e continua na segunda, mantendo a ordem. */}
      <ol className="gap-x-10 font-sans text-sm md:columns-2">
        {teams.map((t, i) => (
          <li key={t.slug} className="grid break-inside-avoid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-3 py-2">
            <span className="font-mono text-c5">{i + 1}</span>
            <span className="flex items-center gap-2 text-c1">
              <span className="h-4 w-1 shrink-0 rounded-full" style={{ backgroundColor: t.color }} aria-hidden="true" />
              {t.name}
            </span>
            <span className="h-2.5 rounded-r-sm bg-P4" style={{ width: `${(t.count / max) * 100}%` }} aria-hidden="true" />
            <span className="text-right font-mono text-c1">
              {t.count}
              <span className="sr-only"> {t.count === 1 ? 'torcedor' : 'torcedores'}</span>
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-4 font-sans text-xs text-c5">
        Sem equipe escolhida, vale a do piloto principal.{' '}
        <Link href="/conta#pilotos" prefetch={false} className="text-c1 underline">
          Escolha a sua
        </Link>
      </p>
    </section>
  )
}
