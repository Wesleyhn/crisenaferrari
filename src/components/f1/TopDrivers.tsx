import Link from 'next/link'
import { getDriverFollowers } from '@/lib/f1/followers'
import { MAX_DRIVERS } from '@/lib/fan-limits'
import { payload } from '@/lib/payload'

const LIMIT = 10

// Os pilotos mais escolhidos pelos torcedores do site (a versão pública do que o painel mostra).
export default async function TopDrivers() {
  const drivers = (await getDriverFollowers(await payload())).filter((d) => d.count > 0).slice(0, LIMIT)
  if (drivers.length === 0) return null
  const max = drivers[0].count
  const width = (n: number) => ({ width: `${(n / max) * 100}%` })

  return (
    <section aria-labelledby="mais-escolhidos" className="fade-in stagger-3 mb-12 rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <h2 id="mais-escolhidos" className="font-display text-3xl font-semibold text-c1">
          Os mais escolhidos pela torcida
        </h2>
        <p className="flex gap-4 font-sans text-xs text-c5">
          <span className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-P4" aria-hidden="true" /> Principal
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm bg-c5/60" aria-hidden="true" /> Também acompanha
          </span>
        </p>
      </div>

      {/* columns: a lista desce pela primeira coluna e continua na segunda, mantendo a ordem. */}
      <ol className="gap-x-10 font-sans text-sm md:columns-2">
        {drivers.map((d, i) => (
          <li key={d.slug} className="break-inside-avoid">
            <Link
              href={`/pilotos/${d.slug}`}
              title={`${d.main} como principal, ${d.count - d.main} também acompanha(m)`}
              className="group grid grid-cols-[1.5rem_minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-3 py-2"
            >
              <span className="font-mono text-c5">{i + 1}</span>
              <span className="flex items-center gap-2 text-c1 group-hover:underline">
                <span className="h-4 w-1 shrink-0 rounded-full" style={{ backgroundColor: d.color }} aria-hidden="true" />
                {d.name}
              </span>
              <span className="flex gap-0.5" aria-hidden="true">
                {d.main > 0 && <span className="h-2.5 rounded-r-sm bg-P4" style={width(d.main)} />}
                {d.count > d.main && <span className="h-2.5 rounded-r-sm bg-c5/60" style={width(d.count - d.main)} />}
              </span>
              <span className="text-right font-mono text-c1">
                {d.count}
                <span className="sr-only"> {d.count === 1 ? 'torcedor' : 'torcedores'}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <p className="mt-4 font-sans text-xs text-c5">
        Cada torcedor pode acompanhar até {MAX_DRIVERS} pilotos.{' '}
        <Link href="/conta" prefetch={false} className="text-c1 underline">
          Escolha os seus
        </Link>
      </p>
    </section>
  )
}
