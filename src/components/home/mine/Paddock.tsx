import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { countryFlag, formatDay, formatPoints, formatTime, positionLabel, teamColor } from '@/lib/f1/format'
import { asDriver, asTeam, getHomeF1, getHomeWec, listUpcoming } from '@/lib/home'
import { driversOf, teamOf } from '@/lib/my-home'
import { ferrariInWec } from '@/lib/wec/ferrari'
import type { Fan } from '@/payload-types'

type Line = { key: string | number; position: string; name: string; color: string; value: string; href?: string; mine: boolean }

// Resultado, campeonato, agenda e WEC em quatro cartões. Os pilotos da pessoa entram na lista mesmo
// quando estão fora do pódio ou dos primeiros, e aparecem marcados.
export default async function Paddock({ fan }: { fan: Fan }) {
  const [f1, wec] = await Promise.all([getHomeF1(), getHomeWec()])
  const mine = new Set(driversOf(fan).map((d) => d.id))
  const { last: lastWec, next: nextWec, cars } = ferrariInWec(wec)
  const upcoming = listUpcoming(f1, wec, 4)
  const team = teamOf(fan)
  const myTeam = f1.teamStandings.find((s) => s.team.id === team?.id)

  const result: Line[] = (f1.lastRace?.results ?? []).flatMap((r) => {
    const driver = asDriver(r.driver)
    if (!driver || !(mine.has(driver.id) || (r.position && r.position <= 3))) return []
    const position = positionLabel(r.positionText)
    return [{
      key: r.id,
      position: /^\d+$/.test(position) ? `P${position}` : position,
      name: driver.fullName,
      color: teamColor(asTeam(r.team)?.color),
      value: `+${formatPoints(r.points)}`,
      href: `/pilotos/${driver.slug}`,
      mine: mine.has(driver.id),
    }]
  })
  const standings: Line[] = f1.driverStandings
    .filter((s, i) => i < 5 || mine.has(s.driver.id))
    .map((s) => ({
      key: s.id,
      position: `P${s.position}`,
      name: s.driver.fullName,
      color: teamColor(asTeam(s.team ?? s.driver.team)?.color),
      value: formatPoints(s.points),
      href: `/pilotos/${s.driver.slug}`,
      mine: mine.has(s.driver.id),
    }))

  return (
    <section aria-labelledby="paddock-titulo" className="motion-safe:animate-menu-in container m-auto mb-16 px-4">
      <SectionHeading id="paddock-titulo" eyebrow="Resumo" title="No paddock" />
      <div className="grid gap-4 md:grid-cols-2">
        {f1.lastRace && (
          <Card title={`Última corrida · ${countryFlag(f1.lastRace.race.country)} ${f1.lastRace.race.name}`} href={`/gp/${f1.lastRace.race.slug}`} link="Resultado completo">
            <Lines rows={result} />
          </Card>
        )}
        {standings.length > 0 && (
          <Card title={`Campeonato ${f1.season}`} href="/classificacao" link="Classificação completa">
            <Lines rows={standings} />
            {myTeam && (
              <p className="mt-3 border-t border-b4 px-2 pt-3 text-sm text-c5">
                A sua equipe: <span className="text-c1">{myTeam.team.name}</span>, <span className="font-mono text-c1">P{myTeam.position}</span> com{' '}
                <span className="font-mono text-c1">{formatPoints(myTeam.points)}</span> pontos
              </p>
            )}
          </Card>
        )}
        <Card title="Próximas corridas" href="/calendario" link="Calendário">
          {upcoming.length > 0 ? (
            <ul className="flex flex-col">
              {upcoming.map((i) => (
                <li key={i.key}>
                  <Link href={i.href} className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-b3">
                    <span className="w-9 shrink-0 rounded bg-c1 py-0.5 text-center font-mono text-[10px] font-semibold text-b1">{i.series}</span>
                    <span className="min-w-0 flex-1 truncate text-c1">
                      {countryFlag(i.country)} {i.name}
                    </span>
                    <span className="shrink-0 text-xs text-c5">
                      {formatDay(i.raceStart)} · {formatTime(i.raceStart)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-2 text-sm text-c5">As próximas datas aparecem aqui assim que entrarem no calendário.</p>
          )}
        </Card>
        <Card title="Ferrari no WEC" href="/wec" link="Ver o WEC">
          <ul className="flex flex-col">
            {cars.map((c) => (
              <li key={c.number} className={`flex items-center gap-3 rounded-lg px-2 py-2 ${c.number === fan.wecCar ? 'bg-P1/20' : ''}`}>
                <span className="w-10 font-mono text-lg text-c1">#{c.number}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-c5">{c.crew || c.line}</span>
                {c.result && <span className="font-mono text-c1">{c.result}</span>}
              </li>
            ))}
          </ul>
          {(lastWec || nextWec) && (
            <p className="mt-3 border-t border-b4 px-2 pt-3 text-sm text-c5">
              {lastWec && `Última: ${lastWec.name}. `}
              {nextWec && `Próxima: ${nextWec.name}, ${formatDay(nextWec.raceStart)}.`}
            </p>
          )}
        </Card>
      </div>
    </section>
  )
}

function Card({ title, href, link, children }: { title: string; href: string; link: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl border border-b4 bg-b2 p-5 font-sans max-md:p-4">
      <h3 className="mb-3 px-2 text-xs tracking-widest text-c5 uppercase">{title}</h3>
      {children}
      <Link href={href} className="mt-auto self-start px-2 pt-4 text-sm text-c5 transition-colors hover:text-c1">
        {link} →
      </Link>
    </div>
  )
}

function Lines({ rows }: { rows: Line[] }) {
  return (
    <ol className="flex flex-col gap-0.5">
      {rows.map((r) => (
        <li key={r.key} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${r.mine ? 'bg-P1/20' : ''}`}>
          <span className="w-10 shrink-0 font-mono text-c1">{r.position}</span>
          <span className="h-5 w-1 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-c1">
            {r.href ? (
              <Link href={r.href} className="hover:underline">
                {r.name}
              </Link>
            ) : (
              r.name
            )}
            {r.mine && <span className="sr-only"> (você acompanha)</span>}
          </span>
          <span className="font-mono text-sm text-c5">{r.value}</span>
        </li>
      ))}
    </ol>
  )
}
