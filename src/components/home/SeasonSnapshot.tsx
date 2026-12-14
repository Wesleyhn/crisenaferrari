import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { formatPoints, teamColor } from '@/lib/f1/format'
import { FERRARI_SLUG, asTeam, type HomeF1 } from '@/lib/home'

type Row = { key: string; position: number; name: string; color: string; points: number; ferrari: boolean; href?: string }

// Os 5 primeiros e, se a Ferrari estiver fora deles, as linhas dela (com "…" quando pula posições).
function topWithFerrari(rows: Row[], size = 5) {
  const top = rows.slice(0, size)
  const extra = rows.slice(size).filter((r) => r.ferrari)
  return { top, extra }
}

function MiniTable({ title, rows }: { title: string; rows: Row[] }) {
  const { top, extra } = topWithFerrari(rows)
  const line = (r: Row) => (
    <li
      key={r.key}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 font-sans ${r.ferrari ? 'bg-P1/15 ring-1 ring-P1/60' : ''}`}
    >
      <span className="w-6 font-mono text-c5">{r.position}</span>
      <span className="h-5 w-1 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
      {r.href ? (
        <Link href={r.href} className="flex-1 truncate text-c1 hover:underline">
          {r.name}
        </Link>
      ) : (
        <span className="flex-1 truncate text-c1">{r.name}</span>
      )}
      <span className="font-mono text-c1">{formatPoints(r.points)}</span>
    </li>
  )
  return (
    <div className="rounded-2xl border border-b4 bg-b2 p-4">
      <h3 className="mb-2 px-3 font-sans text-xs tracking-widest text-c5 uppercase">{title}</h3>
      <ol className="flex flex-col gap-1">
        {top.map(line)}
        {extra.length > 0 && extra[0].position > top.length + 1 && (
          <li className="px-3 font-mono text-c5" aria-hidden="true">
            …
          </li>
        )}
        {extra.map(line)}
      </ol>
    </div>
  )
}

// "Temporada": os números da Ferrari e a classificação resumida de pilotos e equipes.
export default function SeasonSnapshot({ data }: { data: HomeF1 }) {
  const { team, podiums } = data.ferrari
  if (data.driverStandings.length === 0) return null

  const numbers = [
    { label: 'Construtores', value: team ? `P${team.position}` : '–' },
    { label: 'Pontos', value: formatPoints(team?.points) },
    { label: 'Vitórias', value: String(team?.wins ?? 0) },
    { label: 'Pódios', value: String(podiums) },
  ]

  const drivers: Row[] = data.driverStandings.map((s) => {
    const t = asTeam(s.team ?? s.driver.team)
    return {
      key: `d${s.id}`,
      position: s.position,
      name: s.driver.fullName,
      color: teamColor(t?.color),
      points: s.points,
      ferrari: t?.slug === FERRARI_SLUG,
      href: `/pilotos/${s.driver.slug}`,
    }
  })
  const teams: Row[] = data.teamStandings.map((s) => ({
    key: `t${s.id}`,
    position: s.position,
    name: s.team.name,
    color: teamColor(s.team.color),
    points: s.points,
    ferrari: s.team.slug === FERRARI_SLUG,
  }))

  return (
    <section aria-labelledby="temporada" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading
        id="temporada"
        eyebrow="Ferrari em números"
        title={`Temporada ${data.season}`}
        href="/classificacao"
        linkLabel="Classificação completa →"
      />
      <dl className="mb-4 grid grid-cols-4 gap-3 max-md:grid-cols-2">
        {numbers.map((n) => (
          <div key={n.label} className="rounded-2xl border border-b4 bg-b2 px-4 py-3">
            <dt className="font-sans text-xs tracking-wider text-c5 uppercase">{n.label}</dt>
            <dd className="font-display text-4xl font-bold text-c1">{n.value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-4 md:grid-cols-2">
        <MiniTable title="Pilotos" rows={drivers} />
        <MiniTable title="Equipes" rows={teams} />
      </div>
    </section>
  )
}
