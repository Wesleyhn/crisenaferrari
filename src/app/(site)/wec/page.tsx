import type { Metadata } from 'next'
import Link from 'next/link'
import AgendaSubscribe from '@/components/AgendaSubscribe'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import PostsSection from '@/components/PostsSection'
import Countdown from '@/components/f1/Countdown'
import { countryFlag, countryPt, formatDay, formatDayLong, formatTime } from '@/lib/f1/format'
import { siteUrl } from '@/lib/newsletter/token'
import { getPostsByCategory } from '@/lib/payload'
import { classLabel, entrantName, eventSummary, findNextWecEvent, getWecCars, getWecEvents, getWecSeason } from '@/lib/wec/queries'

export const metadata: Metadata = {
  title: 'WEC: Mundial de Endurance',
  description: 'A Ferrari no Mundial de Endurance (WEC): calendário com horários de Brasília, carros, tripulações e resultados.',
}

// Estática, refeita quando os ADMs mudam algo no painel (hooks em src/collections/wec)
// e a cada hora, para a "próxima etapa" virar na hora certa.
export const revalidate = 3600

export default async function Wec() {
  const season = await getWecSeason()
  const [events, cars, posts] = await Promise.all([getWecEvents(season), getWecCars(season), getPostsByCategory('wec', 3)])
  const next = findNextWecEvent(events)

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Mundial de Endurance · Temporada ${season}`} title="WEC.">
          A Ferrari na Hypercar: calendário, carros e resultados. Horários de Brasília.
        </PageIntro>

        {next && (
          <section
            aria-labelledby="proxima-etapa"
            className="fade-in stagger-3 mb-12 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-P1 p-6 max-md:p-5"
          >
            <div>
              <span className="font-sans text-xs tracking-widest text-c1/80 uppercase">
                Próxima etapa · {next.round}ª{next.duration ? ` · ${next.duration}` : ''}
              </span>
              <h2 id="proxima-etapa" className="mt-1 font-display text-4xl font-bold text-c1">
                <Link href={`/wec/${next.slug}`} className="hover:underline">
                  {countryFlag(next.country)} {next.name}
                </Link>
              </h2>
              <p className="mt-1 font-sans text-sm text-c1/80 first-letter:uppercase">
                {formatDayLong(next.raceStart)} · largada às {formatTime(next.raceStart)}
              </p>
            </div>
            <Countdown target={next.raceStart} />
          </section>
        )}

        {cars.length > 0 && (
          <section aria-labelledby="carros" className="fade-in stagger-4 mb-14">
            <h2 id="carros" className="mb-4 font-display text-3xl font-semibold text-c1">
              Os carros da Ferrari
            </h2>
            <ul className="grid gap-3 md:grid-cols-3">
              {cars.map((car) => (
                <li key={car.id} className="relative overflow-hidden rounded-xl border border-b3 bg-b2 p-5">
                  <span aria-hidden="true" className="pointer-events-none absolute -top-4 right-2 font-display text-8xl font-bold text-P1/25">
                    {car.number}
                  </span>
                  <span className="relative font-sans text-xs tracking-widest text-c5 uppercase">
                    {classLabel(car.carClass)} · {car.factory ? 'Fábrica' : 'Cliente'}
                  </span>
                  <p className="relative mt-1 font-display text-3xl font-semibold text-c1">
                    #{car.number} {car.model}
                  </p>
                  <p className="relative font-sans text-sm text-c5">{car.team}</p>
                  {car.drivers && car.drivers.length > 0 && (
                    <ul className="relative mt-4 flex flex-col gap-1 border-t border-b3 pt-3 font-sans text-sm text-c1">
                      {car.drivers.map((d) => (
                        <li key={d.id ?? d.name}>
                          {d.name}
                          {d.nationality && <span className="text-c5"> · {d.nationality}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="calendario-wec" className="fade-in stagger-5">
          <h2 id="calendario-wec" className="mb-4 font-display text-3xl font-semibold text-c1">
            Calendário
          </h2>
          {events.length === 0 ? (
            <p className="rounded-xl border border-b3 bg-b2 p-6 font-sans text-c5">
              🏁 O calendário de {season} aparece aqui assim que os ADMs cadastrarem as etapas.
            </p>
          ) : (
            <ol className="grid gap-3 md:grid-cols-2">
              {events.map((event) => {
                const { winner, bestFerrari, done } = eventSummary(event)
                const isNext = event.id === next?.id
                return (
                  <li key={event.id}>
                    <Link
                      href={`/wec/${event.slug}`}
                      className={`group flex h-full items-center gap-5 rounded-xl border px-5 py-4 transition-colors hover:bg-b3 ${
                        isNext ? 'border-P1 bg-b2' : 'border-b3 bg-b2 hover:border-b4'
                      }`}
                    >
                      <span className="w-8 font-mono text-xs text-c5">{String(event.round).padStart(2, '0')}</span>
                      <span className="flex flex-1 flex-col gap-1">
                        <span className="flex items-center gap-2 font-display text-2xl font-semibold text-c1">
                          <span aria-hidden="true">{countryFlag(event.country)}</span>
                          {event.name}
                        </span>
                        <span className="font-sans text-sm text-c5">
                          {[event.duration, event.locality && `${event.locality}, ${countryPt(event.country)}`].filter(Boolean).join(' · ')}
                        </span>
                        {winner && <span className="mt-1 font-sans text-sm text-c1">🏆 {entrantName(winner)}</span>}
                        {bestFerrari && bestFerrari !== winner && (
                          <span className="font-sans text-sm text-c5">
                            Melhor Ferrari: {entrantName(bestFerrari)}, {bestFerrari.position ? `P${bestFerrari.position}` : 'abandonou'}
                          </span>
                        )}
                      </span>
                      <span className="text-right font-mono text-sm text-c5">
                        <span className="block text-c1">{formatDay(event.raceStart)}</span>
                        {!done && formatTime(event.raceStart)}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
          {events.some((event) => event.resultsSource === 'openwec') && (
            <p className="mt-3 font-sans text-xs text-c5">
              Resultados:{' '}
              <a href="https://www.openwec.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
                OpenWEC
              </a>{' '}
              / Al Kamel Systems.
            </p>
          )}
        </section>

        {events.length > 0 && <AgendaSubscribe options={['wec', 'tudo']} base={siteUrl()} />}

        <PostsSection eyebrow="No blog" title="Posts sobre o WEC" posts={posts} className="mt-16 border-t border-b3 pt-12" />
      </main>

      <Footer />
    </div>
  )
}
