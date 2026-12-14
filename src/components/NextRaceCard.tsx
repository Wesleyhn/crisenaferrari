import Link from 'next/link'
import Countdown from '@/components/f1/Countdown'
import { countryFlag, formatDay, formatDayLong, formatTime } from '@/lib/f1/format'
import { findNextRace, getCurrentSeason, getSeasonRaces } from '@/lib/f1/queries'
import { findNextWecEvent, getWecEvents, getWecSeason } from '@/lib/wec/queries'

// Uma corrida de qualquer categoria, no formato que o card precisa.
export type UpcomingRace = {
  series: 'F1' | 'WEC'
  name: string
  country?: string | null
  raceStart: string
  href: string
  detail: string // "Etapa 3" ou "6 horas · Etapa 2"
}

// Função pura: recebe as candidatas e devolve [a próxima, a seguinte de outra categoria].
export function pickUpcoming(candidates: (UpcomingRace | null)[]) {
  const sorted = candidates
    .filter((race): race is UpcomingRace => race !== null)
    .sort((a, b) => new Date(a.raceStart).getTime() - new Date(b.raceStart).getTime())
  return { next: sorted[0] ?? null, after: sorted[1] ?? null }
}

async function getUpcoming() {
  const [f1Season, wecSeason] = await Promise.all([getCurrentSeason(), getWecSeason()])
  const [races, events] = await Promise.all([getSeasonRaces(f1Season), getWecEvents(wecSeason)])
  const gp = findNextRace(races)
  const wec = findNextWecEvent(events)

  return pickUpcoming([
    gp && {
      series: 'F1',
      name: gp.name,
      country: gp.country,
      raceStart: gp.raceStart,
      href: `/gp/${gp.slug}`,
      detail: `Etapa ${gp.round}`,
    },
    wec && {
      series: 'WEC',
      name: wec.name,
      country: wec.country,
      raceStart: wec.raceStart,
      href: `/wec/${wec.slug}`,
      detail: [wec.duration, `Etapa ${wec.round}`].filter(Boolean).join(' · '),
    },
  ])
}

// Card da home: a próxima corrida da Ferrari, seja na F1 ou no WEC, com contagem regressiva.
// Some quando as duas temporadas estão sem corrida marcada (entre o fim e o novo calendário).
export default async function NextRaceCard({ className = '' }: { className?: string }) {
  const { next, after } = await getUpcoming()
  if (!next) return null

  return (
    <section aria-labelledby="proxima-corrida" className={`container m-auto mb-12 px-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl bg-P1 p-6 max-md:p-5">
        <div>
          <span className="flex items-center gap-2 font-sans text-xs tracking-widest text-c1/80 uppercase">
            <span className="rounded bg-c1 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-normal text-P1">{next.series}</span>
            Próxima corrida · {next.detail}
          </span>
          <h2 id="proxima-corrida" className="mt-2 font-display text-4xl font-bold text-c1 max-md:text-3xl">
            <Link href={next.href} className="hover:underline">
              {countryFlag(next.country)} {next.name}
            </Link>
          </h2>
          <p className="mt-1 font-sans text-sm text-c1/80 first-letter:uppercase">
            {formatDayLong(next.raceStart)} · largada às {formatTime(next.raceStart)} (Brasília)
          </p>
          {after && (
            <p className="mt-3 font-sans text-xs text-c1/80">
              Depois:{' '}
              <Link href={after.href} className="underline hover:text-c1">
                {after.name}
              </Link>{' '}
              ({after.series}), {formatDay(after.raceStart)}
            </p>
          )}
        </div>
        <Countdown target={next.raceStart} />
      </div>
    </section>
  )
}
