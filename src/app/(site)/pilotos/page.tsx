import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import TopDrivers from '@/components/f1/TopDrivers'
import { formatPoints, nationalityFlag, teamColor } from '@/lib/f1/format'
import { getAllDrivers, getDriverStandings, getStandingsSeason } from '@/lib/f1/queries'

export const metadata: Metadata = {
  title: 'Pilotos da F1',
  description: 'Todos os pilotos da temporada de Fórmula 1.',
}

// Refaz a cada hora, para a contagem dos mais escolhidos acompanhar os novos cadastros.
export const revalidate = 3600

export default async function Pilotos() {
  const season = await getStandingsSeason()
  const standings = await getDriverStandings(season)
  // Antes da 1ª corrida do ano não existe classificação: mostra os pilotos cadastrados, sem posição nem pontos.
  const preseason = standings.length === 0
  const rows = preseason
    ? (await getAllDrivers()).map((driver) => ({ id: driver.id, driver, team: driver.team, points: null, position: null }))
    : standings

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />

      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Temporada ${season}`} title="Pilotos.">
          {preseason && 'A temporada ainda não começou. As equipes são atualizadas na primeira corrida.'}
        </PageIntro>

        <TopDrivers />

        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {rows.map(({ id, driver, team, points, position }, i) => {
            const t = typeof team === 'object' ? team : null
            return (
              <li key={id} className="fade-in" style={{ '--stagger': Math.min(i + 3, 10) } as React.CSSProperties}>
                <Link
                  href={`/pilotos/${driver.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-b3 bg-b2 transition-colors hover:border-b4"
                >
                  <div
                    // overflow-hidden: no hover a foto cresce (scale-105) só dentro desta área
                    className="relative aspect-square overflow-hidden"
                    style={{ background: `linear-gradient(160deg, ${teamColor(t?.color)}55, transparent 70%)` }}
                  >
                    <span className="absolute top-3 left-4 font-display text-5xl font-bold text-c1/20">{driver.number}</span>
                    {!driver.headshotUrl && (
                      // Sem foto (piloto reserva, por exemplo): a sigla grande ocupa o lugar.
                      <span
                        className="absolute inset-0 flex items-center justify-center font-display text-6xl font-bold"
                        style={{ color: teamColor(t?.color) }}
                        aria-hidden="true"
                      >
                        {driver.code}
                      </span>
                    )}
                    {driver.headshotUrl && (
                      <Image
                        src={driver.headshotUrl}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-contain object-bottom transition-transform group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1 border-t-2 p-4" style={{ borderColor: teamColor(t?.color) }}>
                    <span className="font-sans text-sm text-c5">
                      {nationalityFlag(driver.nationality)} {driver.firstName}
                    </span>
                    <span className="font-display text-2xl leading-none font-bold text-c1 uppercase">{driver.lastName}</span>
                    <span className="mt-2 flex flex-wrap justify-between gap-x-2 font-sans text-xs text-c5">
                      <span>{t?.name}</span>
                      {position !== null && (
                        <span className="font-mono">
                          P{position} · {formatPoints(points)} pts
                        </span>
                      )}
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </main>

      <Footer />
    </div>
  )
}
