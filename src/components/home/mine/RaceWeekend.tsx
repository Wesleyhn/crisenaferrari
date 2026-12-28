import Link from 'next/link'
import RefreshIn from '@/components/RefreshIn'
import Countdown from '@/components/f1/Countdown'
import { countryFlag, formatDayLong, formatTime, formatWeekday } from '@/lib/f1/format'
import { getAllDrivers, getRaceResults } from '@/lib/f1/queries'
import type { Weekend } from '@/lib/f1/weekend'
import { getMyPool } from '@/lib/my-home'
import { MAX_POINTS, POINTS, closesAt, ferrariText, outcomeFrom, type Pick } from '@/lib/pool/score'
import { FERRARI_SLUG } from '@/lib/f1/names'
import { findNextWecEvent, getWecEvents, getWecSeason } from '@/lib/wec/queries'
import type { Fan, Race } from '@/payload-types'

type Props = { fan: Fan; weekend: Weekend<Race> }
type NameOf = (id?: number | null) => string

const section = 'motion-safe:animate-menu-in container m-auto mb-12 px-4 font-sans'
const eyebrow = 'flex items-center gap-3 text-xs tracking-widest uppercase'
const button = 'flex h-11 items-center self-start rounded-xl px-5 max-md:px-4 text-sm font-medium text-c1'
const red = `${button} bg-P4 transition-opacity hover:opacity-90`
const outline = `${button} border border-b4 transition-colors hover:border-c5`

// O alto da home de quinta até a corrida (programação e palpite) e, depois dela, até quarta (os pontos).
export default async function RaceWeekend({ fan, weekend }: Props) {
  const drivers = await getAllDrivers()
  const nameOf: NameOf = (id) => drivers.find((d) => d.id === id)?.lastName ?? '–'
  const Card = weekend.phase === 'before' ? Schedule : MyScore
  return (
    <>
      <Card fan={fan} weekend={weekend} nameOf={nameOf} />
      <RefreshIn ms={weekend.changesIn} />
    </>
  )
}

async function Schedule({ fan, weekend: { race, sessions, endsAt }, nameOf }: Props & { nameOf: NameOf }) {
  const [wecSeason, pool] = await Promise.all([getWecSeason(), fan.blocked ? null : getMyPool(fan.id)])
  const wec = findNextWecEvent(await getWecEvents(wecSeason))
  const alsoWec = wec && new Date(wec.raceStart).getTime() < endsAt ? wec : null
  const now = sessions.find((s) => s.state === 'live')
  const next = sessions.find((s) => s.state === 'next')

  return (
    <section aria-labelledby="fim-de-semana" className={section}>
      <div className="overflow-hidden rounded-2xl border border-b4 bg-b2">
        <div className="flex flex-wrap items-center justify-between gap-6 bg-P1 p-6 max-md:p-5">
          <div>
            <p className={`${eyebrow} text-c1/80`}>
              Fim de semana de corrida · Etapa {race.round}
              {race.hasSprint && ' · Com sprint'}
            </p>
            <h2 id="fim-de-semana" className="mt-2 font-display text-4xl font-bold text-c1 max-md:text-3xl">
              <Link href={`/gp/${race.slug}`} className="hover:underline">
                {countryFlag(race.country)} {race.name}
              </Link>
            </h2>
            {next && (
              <p className="mt-1 text-sm text-c1/80">
                {now ? 'Depois' : 'A seguir'}: {next.label}, {formatWeekday(next.at)} às {formatTime(next.at)}
              </p>
            )}
          </div>
          {/* key: sessão nova, relógio novo */}
          {(now ?? next) && <Countdown key={(now ?? next)!.at} target={(now ?? next)!.at} what={(now ?? next)!.label} />}
        </div>

        <div className="grid lg:grid-cols-[3fr_2fr]">
          <div className="p-6 max-md:p-5">
            <h3 className="font-display text-2xl font-semibold text-c1">Programação</h3>
            <ol className="mt-3">
              {sessions.map((s) => (
                <li
                  key={s.label}
                  className={`flex items-center justify-between gap-4 border-b border-b4 py-2 text-sm last:border-b-0 ${s.state === 'done' ? 'text-c5' : 'text-c1'}`}
                >
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {s.label}
                    {s.state === 'live' && <span className="rounded bg-P4 px-1.5 py-0.5 text-[11px] font-medium text-c1">Agora</span>}
                    {s.state === 'next' && <span className="rounded border border-c5 px-1.5 py-0.5 text-[11px]">A seguir</span>}
                    {s.state === 'done' && <span className="text-xs">Encerrado</span>}
                  </span>
                  <span className="shrink-0">
                    {formatWeekday(s.at)} <span className="ml-1 font-mono">{formatTime(s.at)}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-c5">
              Horários de Brasília.
              {alsoWec && (
                <>
                  {' '}
                  Também tem WEC:{' '}
                  <Link href={`/wec/${alsoWec.slug}`} className="text-c1 underline">
                    {alsoWec.name}
                  </Link>
                  , {formatWeekday(alsoWec.raceStart)} às {formatTime(alsoWec.raceStart)}.
                </>
              )}
            </p>
          </div>
          {pool && <MyPick fan={fan} race={race} pool={pool} nameOf={nameOf} />}
        </div>
      </div>
    </section>
  )
}

// Em que pé está o palpite deste GP. O cartão do bolão, mais abaixo, já passa para o próximo GP quando este fecha.
function MyPick({ fan, race, pool, nameOf }: { fan: Fan; race: Race; pool: Awaited<ReturnType<typeof getMyPool>>; nameOf: NameOf }) {
  const isOpen = pool.open?.id === race.id
  const closed = pool.last?.race.id === race.id ? pool.last.entries.find((e) => e.fanId === fan.id)?.pick : undefined
  const pick = isOpen ? pool.mine : closed
  const until = `${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))}`

  return (
    <div className="flex flex-col gap-4 border-b4 p-6 max-lg:border-t max-md:p-5 lg:border-l">
      <div>
        <h3 className="font-display text-2xl font-semibold text-c1">
          {pick ? (isOpen ? 'Palpite feito' : 'O seu palpite') : isOpen ? 'Falta o seu palpite' : 'Palpites fechados'}
        </h3>
        <p className="mt-1 text-sm text-c5">
          {isOpen
            ? `${pick ? 'Dá para trocar até' : `Vale até ${MAX_POINTS} pontos. Fecha`} ${until} (Brasília).`
            : pick
              ? 'Já está valendo. Os pontos chegam na manhã seguinte à corrida.'
              : 'Você não palpitou neste GP.'}
        </p>
      </div>
      {pick && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {pickLines(pick, nameOf).map((l) => (
            <div key={l.label} className="contents">
              <dt className="text-c5">{l.label}</dt>
              <dd className="text-c1">{l.text}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link href={isOpen && !fan.handle ? '/conta#nickname' : '/bolao'} className={isOpen && !pick ? red : outline}>
        {!isOpen ? 'Ver o bolão' : !fan.handle ? 'Escolher nickname para jogar' : pick ? 'Trocar o palpite' : 'Dar o meu palpite'}
      </Link>
    </div>
  )
}

const pickLines = (p: Pick, nameOf: NameOf) => [
  { label: 'Pódio', text: p.podium.map(nameOf).join(', ') },
  { label: 'Larga em 1º', text: nameOf(p.pole) },
  { label: 'Ferraris', text: p.ferraris.map((f) => ferrariText(f, nameOf)).join(', ') },
]

async function MyScore({ fan, weekend: { race }, nameOf }: Props & { nameOf: NameOf }) {
  const [{ race: results }, pool] = await Promise.all([getRaceResults(race.id), fan.blocked ? null : getMyPool(fan.id)])
  const entries = pool?.last?.race.id === race.id ? pool.last.entries : []
  const mine = entries.find((e) => e.fanId === fan.id)
  const score = mine?.score
  const place = score && 1 + entries.filter((e) => (e.score?.total ?? 0) > score.total).length
  const overall = pool?.ranking.find((r) => r.fanId === fan.id)

  const idOf = (v: number | { id: number }) => (typeof v === 'object' ? v.id : v)
  const lines = results.map((r) => ({ ...r, driver: idOf(r.driver), team: idOf(r.team) }))
  const ferrari = results.map((r) => r.team).find((t) => typeof t === 'object' && t.slug === FERRARI_SLUG)
  const outcome = lines.length > 0 ? outcomeFrom(lines, ferrari ? idOf(ferrari) : null) : null

  const title = !outcome
    ? 'Corrida encerrada'
    : score
      ? `Você fez ${score.total} ${score.total === 1 ? 'ponto' : 'pontos'}`
      : pool
        ? 'Você não palpitou neste GP'
        : 'O resultado oficial'
  const detail = !outcome
    ? mine
      ? 'Os seus pontos chegam com o resultado oficial, na manhã seguinte à corrida.'
      : 'O resultado oficial chega na manhã seguinte à corrida.'
    : score
      ? [`${place}º lugar entre os ${entries.length} palpites do GP`, overall && `${overall.position}º no ranking da temporada`].filter(Boolean).join(' · ')
      : pool?.open
        ? `Dá tempo para o próximo: ${pool.open.name}.`
        : ''

  const points = score && [
    { got: score.podium, max: POINTS.podiumExact * 3 },
    { got: score.pole, max: POINTS.pole },
    { got: score.ferraris, max: POINTS.ferrariExact * 2 },
  ]
  const official = outcome && [
    { label: 'Pódio', text: outcome.podium.map(nameOf).join(', ') },
    { label: 'Largou em 1º', text: nameOf(outcome.pole) },
    { label: 'Ferraris', text: outcome.ferraris.map((f) => ferrariText(f, nameOf)).join(', ') || '–' },
  ]
  const picked = mine && pickLines(mine.pick, nameOf)

  return (
    <section aria-labelledby="fim-de-semana" className={section}>
      <div className="flex flex-col gap-5 rounded-2xl border border-b4 bg-b2 p-6 max-md:p-5">
        <div>
          <p className={`${eyebrow} text-c5`}>
            <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
            {countryFlag(race.country)} {race.name}
          </p>
          <h2 id="fim-de-semana" className="mt-2 font-display text-5xl font-bold text-c1 max-md:text-4xl">
            {title}
          </h2>
          {detail && <p className="mt-1 text-sm text-c5">{detail}</p>}
        </div>

        {official ? (
          <ul className="grid gap-3 lg:grid-cols-3">
            {official.map((o, i) => (
              <li key={o.label} className="rounded-xl border border-b4 bg-b1 p-4 text-sm">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-xs tracking-wider text-c5 uppercase">{o.label}</span>
                  {points && (
                    <span className="font-mono text-xl text-c1">
                      +{points[i].got} <span className="text-xs text-c5">de {points[i].max}</span>
                    </span>
                  )}
                </p>
                <p className="mt-2 text-c1">{o.text}</p>
                {picked && <p className="mt-1 text-c5">Seu palpite: {picked[i].text}</p>}
              </li>
            ))}
          </ul>
        ) : (
          picked && (
            <ul className="grid gap-3 lg:grid-cols-3">
              {picked.map((l) => (
                <li key={l.label} className="rounded-xl border border-b4 bg-b1 p-4 text-sm">
                  <p className="text-xs tracking-wider text-c5 uppercase">{l.label}</p>
                  <p className="mt-2 text-c1">{l.text}</p>
                </li>
              ))}
            </ul>
          )
        )}

        <div className="flex flex-wrap gap-3">
          {pool && (
            <Link href="/bolao" className={outline}>
              Ver o ranking
            </Link>
          )}
          <Link href={`/gp/${race.slug}`} className={outline}>
            {outcome ? 'Resultado completo' : 'Página do GP'}
          </Link>
        </div>
      </div>
    </section>
  )
}
