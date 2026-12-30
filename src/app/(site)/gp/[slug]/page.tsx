import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import PostsSection from '@/components/PostsSection'
import Countdown from '@/components/f1/Countdown'
import ResultsTable from '@/components/f1/ResultsTable'
import { countryFlag, countryPt, formatDayLong, formatTime } from '@/lib/f1/format'
import { findNextRace, getAllRaceSlugs, getRaceBySlug, getRaceResults, getSeasonRaces } from '@/lib/f1/queries'
import { sessionsOf } from '@/lib/f1/weekend'
import { getPostsAbout } from '@/lib/payload'
import { defaultDuel, duelPath } from '@/lib/telemetry/duel'
import { getRaceLaps, getRacePaces } from '@/lib/telemetry/queries'

type Props = { params: Promise<{ slug: string }> }

// Refaz a cada hora, para a contagem regressiva aparecer/sumir na hora certa.
export const revalidate = 3600

export async function generateStaticParams() {
  return (await getAllRaceSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const race = await getRaceBySlug((await params).slug)
  if (!race) return { title: 'Página não encontrada' }
  return {
    title: `${race.name} ${race.season}`,
    description: `${race.name} ${race.season} em ${race.circuitName}: horários das sessões e resultado.`,
  }
}

export default async function GpPage({ params }: Props) {
  const race = await getRaceBySlug((await params).slug)
  if (!race) notFound()

  const [results, seasonRaces, posts, laps, paces] = await Promise.all([
    getRaceResults(race.id),
    getSeasonRaces(race.season),
    getPostsAbout('races', race.id),
    getRaceLaps(race.id),
    getRacePaces(race.id),
  ])
  const index = seasonRaces.findIndex((r) => r.id === race.id)
  const prev = seasonRaces[index - 1]
  const next = seasonRaces[index + 1]
  const isNextRace = findNextRace(seasonRaces)?.id === race.id

  const sessions = sessionsOf(race)
  const lapDuel = defaultDuel(laps)
  const paceDuel = defaultDuel(paces)
  const duels = [
    ...(lapDuel ? [{ view: 'volta' as const, title: 'Raio-X da volta', where: 'na classificação', a: lapDuel[0].driver, b: lapDuel[1].driver }] : []),
    ...(paceDuel ? [{ view: 'corrida' as const, title: 'Ritmo de corrida', where: 'volta a volta', a: paceDuel[0].driver, b: paceDuel[1].driver }] : []),
  ]

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro
          eyebrow={`Temporada ${race.season} · Etapa ${race.round}`}
          title={`${countryFlag(race.country)} ${race.name}`}
          back={{ href: '/calendario', label: 'Calendário' }}
        >
          <p>
            {race.circuitName} · {race.locality}, {countryPt(race.country)}
          </p>
        </PageIntro>

        {isNextRace && (
          <div className="fade-in stagger-3 mb-10 flex flex-wrap items-center gap-6 rounded-xl bg-P1 p-6">
            <span className="font-sans text-xs tracking-widest text-c1/80 uppercase">Largada em</span>
            <Countdown target={race.raceStart} />
          </div>
        )}

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_2fr]">
          <section aria-labelledby="programacao" className="fade-in stagger-4">
            <h2 id="programacao" className="mb-4 font-display text-3xl font-semibold text-c1">
              Programação
            </h2>
            <ol className="overflow-hidden rounded-xl border border-b3">
              {sessions.map((session) => (
                <li
                  key={session.label}
                  className={`flex items-center justify-between gap-4 border-b border-b3 px-4 py-3 font-sans text-sm last:border-b-0 ${
                    session.label === 'Corrida' ? 'bg-P1/10' : 'bg-b2'
                  }`}
                >
                  <span className="text-c1">{session.label}</span>
                  <span className="text-right text-c5">
                    <span className="first-letter:uppercase">{formatDayLong(session.at)}</span>
                    <span className="ml-2 font-mono text-c1">{formatTime(session.at)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-2 font-sans text-xs text-c5">Horários de Brasília.</p>
            {duels.length > 0 && (
              <div className="mt-6 flex flex-col gap-3">
                {duels.map((d) => (
                  <Link
                    key={d.view}
                    href={duelPath(race.slug, d.a.slug, d.b.slug, d.view)}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-b4 bg-b2 p-4 font-sans transition-colors hover:border-c5"
                  >
                    <span>
                      <span className="block text-sm text-c5">{d.title}</span>
                      <span className="block font-medium text-c1">
                        {d.a.lastName} × {d.b.lastName} {d.where}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-c1 transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="fade-in stagger-5 flex flex-col gap-10">
            <section aria-labelledby="resultado">
              <h2 id="resultado" className="mb-4 font-display text-3xl font-semibold text-c1">
                Resultado da corrida
              </h2>
              {results.race.length > 0 ? (
                <ResultsTable results={results.race} caption={`Resultado da corrida, ${race.name}`} />
              ) : (
                <p className="rounded-xl border border-b3 bg-b2 p-6 font-sans text-c5">
                  O resultado aparece aqui na manhã seguinte à corrida.
                </p>
              )}
            </section>

            {results.sprint.length > 0 && (
              <section aria-labelledby="sprint">
                <h2 id="sprint" className="mb-4 font-display text-3xl font-semibold text-c1">
                  Resultado da sprint
                </h2>
                <ResultsTable results={results.sprint} caption={`Resultado da sprint, ${race.name}`} />
              </section>
            )}
          </div>
        </div>

        <PostsSection
          eyebrow="No blog"
          title={`Posts sobre o ${race.name}`}
          posts={posts}
          className="mt-16 border-t border-b3 pt-12"
        />

        <nav aria-label="Outros GPs" className="mt-16 flex justify-between gap-4 border-t border-b3 pt-8 font-sans text-sm">
          {prev ? (
            <Link href={`/gp/${prev.slug}`} className="text-c5 transition-colors hover:text-c1">
              ← {prev.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/gp/${next.slug}`} className="text-right text-c5 transition-colors hover:text-c1">
              {next.name} →
            </Link>
          )}
        </nav>
      </main>

      <Footer />
    </div>
  )
}
