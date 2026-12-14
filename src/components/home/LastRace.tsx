import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { countryFlag, formatDay, formatPoints, positionLabel, teamColor } from '@/lib/f1/format'
import { FERRARI_SLUG, asDriver, asTeam, type HomeF1 } from '@/lib/home'

// Última corrida da F1: o pódio e como foram as Ferraris, com link para o resultado completo.
export default function LastRace({ data }: { data: HomeF1 }) {
  const last = data.lastRace
  if (!last) return null
  const { race, results } = last

  const row = (r: (typeof results)[number]) => {
    const driver = asDriver(r.driver)
    const team = asTeam(r.team)
    return { id: r.id, driver, team, position: positionLabel(r.positionText), points: r.points }
  }
  const podium = results.filter((r) => r.position && r.position <= 3).map(row)
  const ferrari = results.filter((r) => asTeam(r.team)?.slug === FERRARI_SLUG).map(row)

  return (
    <section aria-labelledby="ultima-corrida" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading
        id="ultima-corrida"
        eyebrow={`Última corrida · Etapa ${race.round} · ${formatDay(race.raceStart)}`}
        title={`${countryFlag(race.country)} ${race.name}`}
        href={`/gp/${race.slug}`}
        linkLabel="Resultado completo →"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-b4 bg-b2 p-5">
          <h3 className="mb-3 font-sans text-xs tracking-widest text-c5 uppercase">Pódio</h3>
          <ol className="flex flex-col gap-2">
            {podium.map((p) => (
              <li key={p.id} className="flex items-center gap-3 font-sans">
                <span className="w-8 font-mono text-xl text-c1">P{p.position}</span>
                <span className="h-6 w-1 rounded-full" style={{ backgroundColor: teamColor(p.team?.color) }} aria-hidden="true" />
                <span className="flex-1 text-c1">
                  {p.driver?.fullName} <span className="text-sm text-c5">· {p.team?.name}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-P1/60 bg-P1/10 p-5">
          <h3 className="mb-3 font-sans text-xs tracking-widest text-c5 uppercase">E a Ferrari?</h3>
          <ul className="flex flex-col gap-2">
            {ferrari.map((f) => (
              <li key={f.id} className="flex items-center gap-3 font-sans">
                <span className="w-10 font-mono text-xl text-c1">{/^\d+$/.test(f.position) ? `P${f.position}` : f.position}</span>
                {f.driver ? (
                  <Link href={`/pilotos/${f.driver.slug}`} className="flex-1 text-c1 hover:underline">
                    {f.driver.fullName}
                  </Link>
                ) : (
                  <span className="flex-1" />
                )}
                <span className="font-mono text-sm text-c5">+{formatPoints(f.points)} pts</span>
              </li>
            ))}
            {ferrari.length === 0 && <li className="font-sans text-sm text-c5">Sem Ferrari no resultado.</li>}
          </ul>
        </div>
      </div>
    </section>
  )
}
