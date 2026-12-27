import Link from 'next/link'
import AgendaSubscribe from '@/components/AgendaSubscribe'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import Countdown from '@/components/f1/Countdown'
import TeamStripe from '@/components/f1/TeamStripe'
import { countryFlag, countryPt, formatDay, formatDayLong, formatTime } from '@/lib/f1/format'
import { siteUrl } from '@/lib/newsletter/token'
import { findNextRace, getAllSeasons, getCurrentSeason, getSeasonRaces, getSeasonWinners } from '@/lib/f1/queries'

// O calendário de uma temporada. Usado em /calendario (a atual) e /calendario/[temporada] (as outras).
export default async function SeasonCalendar({ season }: { season: number }) {
  const [races, winners, seasons, current] = await Promise.all([
    getSeasonRaces(season),
    getSeasonWinners(season),
    getAllSeasons(),
    getCurrentSeason(),
  ])
  const others = seasons.filter((s) => s !== season)
  const next = findNextRace(races)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Temporada ${season}`} title="Calendário.">
          {races.length} GPs. Horários de Brasília.
          {season === current && (
            <>
              {' '}
              <a href="#assinar" className="text-c1 underline">
                Leve para o seu celular
              </a>
              .
            </>
          )}
        </PageIntro>

        {next ? (
          <section
            aria-labelledby="proximo-gp"
            className="fade-in stagger-3 mb-12 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-P1 p-6 max-md:p-5"
          >
            <div>
              <span className="font-sans text-xs tracking-widest text-c1/80 uppercase">Próximo GP · Etapa {next.round}</span>
              <h2 id="proximo-gp" className="mt-1 font-display text-4xl font-bold text-c1">
                <Link href={`/gp/${next.slug}`} className="hover:underline">
                  {countryFlag(next.country)} {next.name}
                </Link>
              </h2>
              <p className="mt-1 font-sans text-sm text-c1/80 first-letter:uppercase">
                {formatDayLong(next.raceStart)} · largada às {formatTime(next.raceStart)}
              </p>
            </div>
            <Countdown target={next.raceStart} />
          </section>
        ) : (
          <p className="fade-in stagger-3 mb-12 rounded-xl border border-b3 bg-b2 p-6 font-sans text-c5">
            🏁 Temporada {season} encerrada.
            {season === current && ` O calendário de ${season + 1} aparece aqui assim que for publicado.`}
          </p>
        )}

        <ol className="grid gap-3 md:grid-cols-2">
          {races.map((race, i) => {
            const winner = winners.get(race.id)
            const isNext = race.id === next?.id
            const done = Boolean(winner)
            return (
              <li key={race.id} className="fade-in" style={{ '--stagger': Math.min(i + 4, 10) } as React.CSSProperties}>
                <Link
                  href={`/gp/${race.slug}`}
                  className={`group flex h-full items-center gap-5 rounded-xl border px-5 py-4 transition-colors hover:bg-b3 ${
                    isNext ? 'border-P1 bg-b2' : 'border-b3 bg-b2 hover:border-b4'
                  }`}
                >
                  <span className="w-8 font-mono text-xs text-c5">{String(race.round).padStart(2, '0')}</span>
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="flex items-center gap-2 font-display text-2xl font-semibold text-c1">
                      <span aria-hidden="true">{countryFlag(race.country)}</span>
                      {race.name}
                      {race.hasSprint && (
                        <span className="rounded bg-P5 px-1.5 py-0.5 font-sans text-[10px] font-bold tracking-wider text-b1 uppercase">
                          Sprint
                        </span>
                      )}
                    </span>
                    <span className="font-sans text-sm text-c5">
                      {race.locality}, {countryPt(race.country)}
                    </span>
                    {winner?.driver && (
                      <span className="mt-1 flex items-center gap-2 font-sans text-sm text-c1">
                        <TeamStripe color={winner.team?.color} className="h-4" />
                        🏆 {winner.driver.fullName}
                      </span>
                    )}
                  </span>
                  <span className="text-right font-mono text-sm whitespace-nowrap text-c5">
                    <span className="block text-c1">{formatDay(race.raceStart)}</span>
                    {!done && formatTime(race.raceStart)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>

        {season === current && <AgendaSubscribe options={['f1', 'f1-completo', 'tudo']} base={siteUrl()} />}

        {others.length > 0 && (
          <nav aria-label="Outras temporadas" className="mt-12 flex flex-wrap gap-3 border-t border-b3 pt-8 font-sans text-sm">
            {others.map((s) => (
              <Link
                key={s}
                href={s === current ? '/calendario' : `/calendario/${s}`}
                className="flex h-11 items-center rounded-xl border border-b4 px-5 text-c1 transition-colors hover:border-c5"
              >
                {s === current ? `Calendário de ${s}` : `Resultados de ${s}`} →
              </Link>
            ))}
          </nav>
        )}
      </main>

      <Footer />
    </div>
  )
}
