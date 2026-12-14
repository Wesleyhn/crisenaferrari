import Image from 'next/image'
import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { formatPoints, teamColor } from '@/lib/f1/format'
import type { HomeF1 } from '@/lib/home'

// Os dois pilotos da Ferrari lado a lado, com os números da temporada.
export default function OurDrivers({ data }: { data: HomeF1 }) {
  const drivers = data.ferrari.drivers
  if (drivers.length === 0) return null

  return (
    <section aria-labelledby="nossos-pilotos" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading id="nossos-pilotos" eyebrow="Scuderia Ferrari" title="Nossos pilotos" href="/pilotos" linkLabel="Todos os pilotos →" />
      <ul className="grid gap-4 md:grid-cols-2">
        {drivers.map(({ driver, team, standing, podiums }) => {
          const color = teamColor(team?.color)
          const stats = [
            { label: 'Posição', value: `P${standing.position}` },
            { label: 'Pontos', value: formatPoints(standing.points) },
            { label: 'Vitórias', value: String(standing.wins) },
            { label: 'Pódios', value: String(podiums) },
          ]
          return (
            <li key={driver.id}>
              <Link
                href={`/pilotos/${driver.slug}`}
                className="group flex overflow-hidden rounded-2xl border border-b4 bg-b2 transition-colors hover:border-c5"
              >
                <div
                  className="relative w-36 shrink-0 max-sm:w-28"
                  style={{ background: `linear-gradient(160deg, ${color}55, transparent 70%)` }}
                >
                  {driver.number != null && (
                    <span className="absolute top-1 left-3 font-display text-6xl font-bold opacity-30" style={{ color }} aria-hidden="true">
                      {driver.number}
                    </span>
                  )}
                  {driver.headshotUrl && (
                    <Image src={driver.headshotUrl} alt="" fill sizes="144px" className="object-contain object-bottom" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="font-display text-3xl leading-none font-bold text-c1 uppercase">
                    <span className="block text-lg font-medium text-c5 normal-case">{driver.firstName}</span>
                    {driver.lastName}
                  </h3>
                  <dl className="grid grid-cols-4 gap-2 max-sm:grid-cols-2 max-sm:gap-y-1">
                    {stats.map((s) => (
                      <div key={s.label}>
                        <dt className="font-sans text-[10px] tracking-wider text-c5 uppercase">{s.label}</dt>
                        <dd className="font-mono text-lg text-c1">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <span className="font-sans text-sm text-c5 transition-colors group-hover:text-c1">Ver piloto →</span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
