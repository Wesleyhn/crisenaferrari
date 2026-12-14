import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import PostsSection from '@/components/PostsSection'
import Countdown from '@/components/f1/Countdown'
import WecResults from '@/components/wec/WecResults'
import { countryFlag, countryPt, formatDayLong, formatTime } from '@/lib/f1/format'
import { getPostsAbout } from '@/lib/payload'
import { findNextWecEvent, getAllWecSlugs, getWecEventBySlug, getWecEvents, resultsByClass } from '@/lib/wec/queries'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  return (await getAllWecSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getWecEventBySlug((await params).slug)
  if (!event) return { title: 'Página não encontrada' }
  return {
    title: `${event.name} ${event.season} · WEC`,
    description: `${event.name} ${event.season}${event.circuitName ? ` em ${event.circuitName}` : ''}: horários e resultado da Ferrari.`,
  }
}

export default async function WecEventPage({ params }: Props) {
  const event = await getWecEventBySlug((await params).slug)
  if (!event) notFound()

  const [seasonEvents, posts] = await Promise.all([getWecEvents(event.season), getPostsAbout('wecEvents', event.id)])
  const index = seasonEvents.findIndex((e) => e.id === event.id)
  const prev = seasonEvents[index - 1]
  const next = seasonEvents[index + 1]
  const isNext = findNextWecEvent(seasonEvents)?.id === event.id
  const classes = resultsByClass(event)

  const sessions = [...(event.sessions ?? []).map((s) => ({ label: s.label, at: s.at })), { label: 'Corrida', at: event.raceStart }].sort(
    (a, b) => a.at.localeCompare(b.at),
  )
  const place = [event.circuitName, event.locality && `${event.locality}, ${countryPt(event.country)}`].filter(Boolean).join(' · ')

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro
          eyebrow={`WEC ${event.season} · ${event.round}ª etapa${event.duration ? ` · ${event.duration}` : ''}`}
          title={`${countryFlag(event.country)} ${event.name}`}
          back={{ href: '/wec', label: 'WEC' }}
        >
          {place && <p>{place}</p>}
        </PageIntro>

        {isNext && (
          <div className="fade-in stagger-3 mb-10 flex flex-wrap items-center gap-6 rounded-xl bg-P1 p-6">
            <span className="font-sans text-xs tracking-widest text-c1/80 uppercase">Largada em</span>
            <Countdown target={event.raceStart} />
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
                  key={`${session.label}-${session.at}`}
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
          </section>

          <section aria-labelledby="resultado" className="fade-in stagger-5">
            <h2 id="resultado" className="mb-4 font-display text-3xl font-semibold text-c1">
              Resultado
            </h2>
            {classes.length > 0 ? (
              <div className="flex flex-col gap-6">
                {classes.map((group) => (
                  <WecResults key={group.carClass} label={group.label} rows={group.rows} />
                ))}
                {event.resultsSource === 'openwec' && (
                  <p className="font-sans text-xs text-c5">
                    Resultado:{' '}
                    <a href="https://www.openwec.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
                      OpenWEC
                    </a>{' '}
                    / Al Kamel Systems.
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl border border-b3 bg-b2 p-6 font-sans text-c5">O resultado aparece aqui depois da bandeirada.</p>
            )}
          </section>
        </div>

        <PostsSection eyebrow="No blog" title={`Posts sobre ${event.name}`} posts={posts} className="mt-16 border-t border-b3 pt-12" />

        <nav aria-label="Outras etapas" className="mt-16 flex justify-between gap-4 border-t border-b3 pt-8 font-sans text-sm">
          {prev ? (
            <Link href={`/wec/${prev.slug}`} className="text-c5 transition-colors hover:text-c1">
              ← {prev.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/wec/${next.slug}`} className="text-right text-c5 transition-colors hover:text-c1">
              {next.name} →
            </Link>
          )}
        </nav>
      </main>

      <Footer />
    </div>
  )
}
