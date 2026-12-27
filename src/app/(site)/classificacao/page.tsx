import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import TeamStripe from '@/components/f1/TeamStripe'
import { formatPoints, nationalityFlag, teamColor } from '@/lib/f1/format'
import { getDriverStandings, getStandingsSeason, getTeamStandings } from '@/lib/f1/queries'

export const metadata: Metadata = {
  title: 'Classificação da F1',
  description: 'Classificação do Mundial de Pilotos e de Construtores da Fórmula 1.',
}

export default async function Classificacao() {
  const season = await getStandingsSeason()
  const [drivers, teams] = await Promise.all([getDriverStandings(season), getTeamStandings(season)])
  const afterRound = drivers[0]?.afterRound
  const leaderPoints = drivers[0]?.points ?? 0
  const teamLeaderPoints = teams[0]?.points ?? 0

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Temporada ${season}`} title="Classificação.">
          {afterRound ? `Atualizada após a etapa ${afterRound}.` : 'Ainda sem corridas na temporada.'}
        </PageIntro>

        <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
          <section aria-labelledby="pilotos" className="fade-in stagger-3">
            <h2 id="pilotos" className="mb-4 font-display text-3xl font-semibold text-c1">
              Pilotos
            </h2>
            <div className="overflow-x-auto rounded-xl border border-b3">
              <table className="w-full font-sans text-sm">
                <thead className="bg-b2 text-left text-xs tracking-widest text-c5 uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3">Pos</th>
                    <th scope="col" className="px-4 py-3">Piloto</th>
                    <th scope="col" className="px-4 py-3 max-md:hidden">Equipe</th>
                    <th scope="col" className="px-4 py-3 text-right">Vit</th>
                    <th scope="col" className="px-4 py-3 text-right">Pts</th>
                    <th scope="col" className="px-4 py-3 text-right max-sm:hidden">Dif</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((row) => {
                    const team = typeof row.team === 'object' ? row.team : null
                    const isFerrari = team?.slug === 'ferrari'
                    return (
                      <tr key={row.id} className={`border-t border-b3 ${isFerrari ? 'bg-P1/10' : ''}`}>
                        <td className="px-4 py-3 font-mono text-c1">{row.position}</td>
                        <td className="px-4 py-3">
                          <Link href={`/pilotos/${row.driver.slug}`} className="flex items-center gap-3 font-medium text-c1 hover:text-P4">
                            <TeamStripe color={team?.color} />
                            <span aria-hidden="true">{nationalityFlag(row.driver.nationality)}</span>
                            {row.driver.fullName}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-c5 max-md:hidden">{team?.name}</td>
                        <td className="px-4 py-3 text-right font-mono text-c5">{row.wins}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-c1">{formatPoints(row.points)}</td>
                        <td className="px-4 py-3 text-right font-mono text-c5 max-sm:hidden">
                          {row.position === 1 ? '—' : `-${formatPoints(leaderPoints - row.points)}`}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="construtores" className="fade-in stagger-4">
            <h2 id="construtores" className="mb-4 font-display text-3xl font-semibold text-c1">
              Construtores
            </h2>
            <ol className="flex flex-col gap-2">
              {teams.map((row) => (
                <li
                  key={row.id}
                  className={`rounded-xl border px-4 py-3 ${row.team.slug === 'ferrari' ? 'border-P1 bg-P1/10' : 'border-b3 bg-b2'}`}
                >
                  <div className="flex items-center gap-3 font-sans text-sm">
                    <span className="w-6 font-mono text-c5">{row.position}</span>
                    <TeamStripe color={row.team.color} />
                    <span className="flex-1 font-medium text-c1">{row.team.name}</span>
                    <span className="font-mono font-semibold text-c1">{formatPoints(row.points)}</span>
                  </div>
                  {/* Barra proporcional aos pontos do líder */}
                  <div className="mt-2 ml-9 h-1 rounded-full bg-b3" aria-hidden="true">
                    <div
                      className="h-1 rounded-full"
                      style={{
                        width: `${teamLeaderPoints ? (row.points / teamLeaderPoints) * 100 : 0}%`,
                        backgroundColor: teamColor(row.team.color),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
