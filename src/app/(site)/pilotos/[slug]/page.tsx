import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import PostsSection from '@/components/PostsSection'
import XPages from '@/components/f1/XPages'
import TeamStripe from '@/components/f1/TeamStripe'
import {
  ageFrom,
  countryFlag,
  formatBirth,
  formatPoints,
  nationalityFlag,
  nationalityPt,
  positionLabel,
  teamColor,
} from '@/lib/f1/format'
import {
  asRace,
  asTeam,
  getAllDriverSlugs,
  getDriverBySlug,
  getDriverSeason,
  getStandingsSeason,
} from '@/lib/f1/queries'
import { getPostsAbout } from '@/lib/payload'
import { partnersFor } from '@/lib/x-partners'

type Props = { params: Promise<{ slug: string }> }

// Uma página estática por piloto, gerada no build.
export async function generateStaticParams() {
  return (await getAllDriverSlugs()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const driver = await getDriverBySlug((await params).slug)
  if (!driver) return { title: 'Página não encontrada' }
  const team = asTeam(driver.team)
  return {
    title: driver.fullName,
    description: `${driver.fullName}${team ? `, piloto da ${team.name}` : ''}: resultados e números na temporada de F1.`,
  }
}

export default async function PilotoPage({ params }: Props) {
  const driver = await getDriverBySlug((await params).slug)
  if (!driver) notFound()

  const season = await getStandingsSeason()
  const team = asTeam(driver.team)
  const [{ results, standing, stats }, posts] = await Promise.all([
    getDriverSeason(driver.id, season),
    getPostsAbout('drivers', driver.id),
  ])
  const color = teamColor(team?.color)
  const age = ageFrom(driver.dateOfBirth)

  const cards = [
    { label: 'Campeonato', value: standing ? `${standing.position}º` : '—' },
    { label: 'Pontos', value: formatPoints(standing?.points) },
    { label: 'Vitórias', value: stats.wins },
    { label: 'Pódios', value: stats.podiums },
    { label: 'Melhor chegada', value: Number.isFinite(stats.bestFinish) ? `${stats.bestFinish}º` : '—' },
    { label: 'Voltas mais rápidas', value: stats.fastestLaps },
  ]

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <PageIntro
            eyebrow={team ? `${team.name} · #${driver.number ?? '—'}` : `#${driver.number ?? '—'}`}
            title={driver.fullName}
            back={{ href: '/pilotos', label: 'Pilotos' }}
          >
            <p>
              {nationalityFlag(driver.nationality)} {nationalityPt(driver.nationality)}
              {driver.dateOfBirth && ` · nascido em ${formatBirth(driver.dateOfBirth)}${age ? ` (${age} anos)` : ''}`}
            </p>
          </PageIntro>

          {driver.headshotUrl && (
            <div
              className="fade-in stagger-3 relative mb-10 size-56 overflow-hidden rounded-xl border border-b3 max-md:hidden"
              style={{ background: `linear-gradient(160deg, ${color}66, transparent 75%)` }}
            >
              <Image src={driver.headshotUrl} alt={driver.fullName} fill sizes="224px" priority className="object-contain object-bottom" />
            </div>
          )}
        </div>

        <ul className="fade-in stagger-4 mb-12 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {cards.map((card) => (
            <li key={card.label} className="rounded-xl border border-t-2 border-b3 bg-b2 p-4" style={{ borderTopColor: color }}>
              <span className="block font-sans text-xs tracking-widest text-c5 uppercase">{card.label}</span>
              <span className="mt-1 block font-display text-4xl font-bold text-c1">{card.value}</span>
            </li>
          ))}
        </ul>

        <section aria-labelledby="resultados" className="fade-in stagger-5">
          <h2 id="resultados" className="mb-4 font-display text-3xl font-semibold text-c1">
            Resultados em {season}
          </h2>

          {results.length === 0 ? (
            <p className="font-sans text-c5">Nenhuma corrida disputada nesta temporada.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-b3">
              <table className="w-full font-sans text-sm">
                <thead className="bg-b2 text-left text-xs tracking-widest text-c5 uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Etapa</th>
                    <th scope="col" className="px-4 py-3">GP</th>
                    <th scope="col" className="px-4 py-3 max-md:hidden">Equipe</th>
                    <th scope="col" className="px-4 py-3 text-right">Largou</th>
                    <th scope="col" className="px-4 py-3 text-right">Chegou</th>
                    <th scope="col" className="px-4 py-3 text-right">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => {
                    const race = asRace(result.race)
                    const resultTeam = asTeam(result.team)
                    const podium = result.position && result.position <= 3
                    return (
                      <tr key={result.id} className="border-t border-b3">
                        <td className="px-4 py-3 font-mono text-c5">{race?.round}</td>
                        <td className="px-4 py-3">
                          {race && (
                            <Link href={`/gp/${race.slug}`} className="flex items-center gap-2 text-c1 hover:text-P4">
                              <span aria-hidden="true">{countryFlag(race.country)}</span>
                              {race.name}
                              {result.type === 'sprint' && (
                                <span className="rounded bg-P5 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-b1 uppercase">
                                  Sprint
                                </span>
                              )}
                            </Link>
                          )}
                        </td>
                        <td className="px-4 py-3 text-c5 max-md:hidden">
                          <span className="flex items-center gap-2">
                            <TeamStripe color={resultTeam?.color} className="h-4" />
                            {resultTeam?.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-c5">{result.grid || 'Box'}</td>
                        <td className={`px-4 py-3 text-right font-mono ${podium ? 'font-bold text-P5' : 'text-c1'}`}>
                          {positionLabel(result.positionText)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-c1">{formatPoints(result.points)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <XPages partners={partnersFor([driver], 6)} driverName={driver.lastName} />

        <PostsSection
          eyebrow="No blog"
          title={`Posts sobre ${driver.lastName}`}
          posts={posts}
          className="mt-16 border-t border-b3 pt-12"
        />
      </main>

      <Footer />
    </div>
  )
}
