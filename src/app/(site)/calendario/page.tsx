import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import Countdown from '@/components/f1/Countdown'
import TeamStripe from '@/components/f1/TeamStripe'
import { countryFlag, countryPt, formatDay, formatDayLong, formatTime } from '@/lib/f1/format'
import { findNextRace, getCurrentSeason, getSeasonRaces, getSeasonWinners } from '@/lib/f1/queries'

export const metadata: Metadata = {
  title: 'Calendário da F1',
  description: 'Todos os GPs da temporada de Fórmula 1, com horários de Brasília e contagem regressiva.',
}

// Página estática: o robô da F1 manda refazer quando algo muda.
// Ela também se refaz sozinha a cada hora, para o "próximo GP" virar na hora certa.
export const revalidate = 3600

export default async function Calendario() {
  const season = await getCurrentSeason()
  const [races, winners] = await Promise.all([getSeasonRaces(season), getSeasonWinners(season)])
  const next = findNextRace(races)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Temporada ${season}`} title="Calendário.">
          {races.length} GPs. Horários de Brasília.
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
            🏁 Temporada {season} encerrada. O calendário de {season + 1} aparece aqui assim que for publicado.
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
                  <span className="text-right font-mono text-sm text-c5">
                    <span className="block text-c1">{formatDay(race.raceStart)}</span>
                    {!done && formatTime(race.raceStart)}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </main>

      <Footer />
    </div>
  )
}
