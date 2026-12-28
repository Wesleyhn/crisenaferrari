import Image from 'next/image'
import Link from 'next/link'
import HelmetAvatar from '@/components/HelmetAvatar'
import { buildFanProfile, type FanProfile } from '@/lib/fan-profile'
import type { Fan } from '@/payload-types'

// O piloto principal, com os números da temporada, e quem mais a pessoa acompanha.
// Enquanto a busca não volta, a página mostra DriverSkeleton no lugar (Suspense em inicio/page.tsx).
export default async function MyDriver({ fan }: { fan: Fan }) {
  const me = await buildFanProfile(fan)

  // Sem piloto principal, o convite para escolher é o aviso do alto da página.
  if (!me.driver) {
    if (me.otherDrivers.length === 0 && !me.wecCar) return null
    return (
      <section className="motion-safe:animate-menu-in container m-auto mb-12 px-4" aria-label="Quem você acompanha">
        <Extras me={me} />
      </section>
    )
  }

  const d = me.driver
  const result = d.lastRace && /^\d+$/.test(d.lastRace.result) ? `P${d.lastRace.result}` : d.lastRace?.result
  const stats = [
    { label: 'Campeonato', value: d.position ?? '–' },
    { label: 'Pontos', value: d.points ?? '0' },
    { label: 'Vitórias', value: String(d.wins) },
    { label: 'Pódios', value: String(d.podiums) },
  ]

  return (
    <section className="motion-safe:animate-menu-in container m-auto mb-12 px-4" aria-labelledby="seu-piloto">
      <div
        className="relative overflow-hidden rounded-2xl border border-b4 bg-b2"
        style={{ borderTopColor: d.color, borderTopWidth: 4 }}
      >
        <div className="flex items-stretch gap-6 max-md:flex-col max-md:gap-0">
          {/* Foto com o número do piloto ao fundo, na cor da equipe */}
          <div
            className="relative aspect-square w-56 shrink-0 max-md:w-full max-md:max-h-64"
            style={{ background: `linear-gradient(160deg, ${d.color}55, transparent 70%)` }}
          >
            {d.number != null && (
              <span
                className="absolute top-2 left-4 font-display text-8xl font-bold opacity-30"
                style={{ color: d.color }}
                aria-hidden="true"
              >
                {d.number}
              </span>
            )}
            {d.headshotUrl && (
              <Image src={d.headshotUrl} alt="" fill sizes="(max-width: 768px) 100vw, 224px" className="object-contain object-bottom" />
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 p-6 max-md:pt-4">
            <div>
              <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
                <HelmetAvatar avatar={me.avatar} className="size-7 shrink-0" />
                <span>
                  Seu piloto
                  {me.fanSince && <span className="normal-case tracking-normal"> · acompanha a F1 desde {me.fanSince}</span>}
                </span>
              </span>
              <h2 id="seu-piloto" className="mt-1 font-display text-5xl leading-none font-bold text-c1 uppercase max-md:text-4xl">
                <span className="block text-2xl font-medium text-c5 normal-case">{d.firstName}</span>
                {d.lastName}
              </h2>
              {d.team && <p className="mt-1 font-sans text-sm text-c5">{d.team}</p>}
            </div>

            <dl className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-b4 bg-b1 px-3 py-2">
                  <dt className="font-sans text-[11px] tracking-wider text-c5 uppercase">{s.label}</dt>
                  <dd className="font-mono text-xl text-c1">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-sans text-sm">
              {d.lastRace ? (
                <Link href={`/gp/${d.lastRace.slug}`} className="text-c5 transition-colors hover:text-c1">
                  Última corrida: <span className="text-c1">{d.lastRace.name}</span> ·{' '}
                  <span className="font-mono text-c1">{result}</span>
                </Link>
              ) : (
                <span className="text-c5">Ainda sem corridas nesta temporada.</span>
              )}
              <span className="flex gap-4">
                <Link href={`/pilotos/${d.slug}`} className="text-c1 underline transition-colors hover:text-P4">
                  Ver piloto
                </Link>
                <Link href="/conta" className="text-c5 underline transition-colors hover:text-c1">
                  Trocar
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
      <Extras me={me} />
    </section>
  )
}

// Embaixo do card principal: os outros pilotos e o carro do WEC (se o torcedor escolheu).
function Extras({ me }: { me: FanProfile }) {
  const car = me.wecCar
  if (me.otherDrivers.length === 0 && !car) return null

  return (
    <div className="mt-3 flex flex-wrap gap-3 font-sans text-sm">
      <span className="w-full text-xs tracking-widest text-c5 uppercase">Também acompanha</span>
      {me.otherDrivers.map((o) => (
        <Link
          key={o.slug}
          href={`/pilotos/${o.slug}`}
          className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-b4 bg-b2 px-4 py-3 transition-colors hover:border-c5"
          style={{ borderLeftColor: o.color, borderLeftWidth: 4 }}
        >
          <span className="flex-1">
            <span className="block text-c1">{o.name}</span>
            <span className="block text-xs text-c5">{o.points ? `${o.points} pts` : 'Sem pontos ainda'}</span>
          </span>
          <span className="font-mono text-lg text-c1">{o.position ?? '–'}</span>
        </Link>
      ))}
      {car && (
        <Link
          href="/wec"
          className="flex min-w-52 flex-1 items-center gap-3 rounded-xl border border-b4 border-l-P1 bg-b2 px-4 py-3 transition-colors hover:border-c5"
          style={{ borderLeftWidth: 4 }}
        >
          <span className="font-mono text-2xl text-c1">#{car.number}</span>
          <span className="flex-1">
            <span className="block text-c1">
              WEC{car.model ? ` · ${car.model}` : ''}
            </span>
            <span className="block text-xs text-c5">
              {car.lastResult
                ? `${car.lastResult.name}: ${car.lastResult.result}`
                : car.crew.length > 0
                  ? car.crew.join(' · ')
                  : 'Temporada ainda não começou'}
            </span>
          </span>
        </Link>
      )}
    </div>
  )
}
