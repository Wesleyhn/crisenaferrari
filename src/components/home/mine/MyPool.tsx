import Link from 'next/link'
import FanDuel from '@/components/FanDuel'
import HelmetAvatar from '@/components/HelmetAvatar'
import { editionForRace } from '@/lib/avatars'
import { countryFlag, formatDayLong, formatTime } from '@/lib/f1/format'
import { getAllDrivers, getCurrentSeason } from '@/lib/f1/queries'
import { leaguesOf } from '@/lib/leagues/db'
import { getMyPool, teamOf } from '@/lib/my-home'
import { payload } from '@/lib/payload'
import { getDuel } from '@/lib/pool/queries'
import { MAX_POINTS, closesAt, ferrariText } from '@/lib/pool/score'
import { isSubscriber } from '@/lib/subscriber'
import type { Fan } from '@/payload-types'

const TOP = 3 // torcidas no cartão, mais a da pessoa se ela estiver fora
const button = 'flex h-11 items-center self-start rounded-xl px-5 text-sm font-medium text-c1'

// O bolão pela visão de quem está logado: o palpite, os pontos, a posição e a torcida da pessoa.
export default async function MyPool({ fan }: { fan: Fan }) {
  if (fan.blocked) return null
  const [{ open, mine, ranking, last }, duel, drivers, leagues] = await Promise.all([
    getMyPool(fan.id),
    getCurrentSeason().then(async (season) => getDuel(await payload(), season)),
    getAllDrivers(),
    payload().then((p) => leaguesOf(p, fan.id)),
  ])
  const nameOf = (id?: number | null) => drivers.find((d) => d.id === id)?.lastName ?? '–'
  const row = ranking.find((r) => r.fanId === fan.id)
  const lastScore = last?.entries.find((e) => e.fanId === fan.id)?.score
  const edition = open && editionForRace(open.slug)
  const myTeam = teamOf(fan)?.id ?? null
  const teams = duel.rows.filter((r, i) => i < TOP || r.id === myTeam)

  const stats = [
    { label: 'Posição', value: row ? `${row.position}º` : '–', note: row ? `de ${ranking.length}` : '' },
    { label: 'Pontos', value: row ? String(row.points) : '0', note: '' },
    { label: 'Último GP', value: lastScore ? `+${lastScore.total}` : '–', note: '' },
  ]

  return (
    <section aria-labelledby="seu-bolao" className="motion-safe:animate-menu-in container m-auto mb-12 px-4 font-sans">
      <div className="grid rounded-2xl border border-b4 bg-b2 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-5 p-6 max-md:p-5">
          <div>
            <span className="flex items-center gap-3 text-xs tracking-widest text-c5 uppercase">
              <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
              Seu bolão
            </span>
            <h2 id="seu-bolao" className="mt-2 font-display text-4xl font-bold text-c1 max-md:text-3xl">
              {open ? `${countryFlag(open.country)} ${open.name}` : 'Nenhum GP aberto agora'}
            </h2>
            <p className="mt-1 text-sm text-c5">
              {open
                ? `${mine ? 'Dá para trocar até' : `Vale até ${MAX_POINTS} pontos. Fecha`} ${formatDayLong(closesAt(open))}, ${formatTime(closesAt(open))} (Brasília).`
                : 'Os palpites abrem assim que o próximo GP entrar no calendário.'}
            </p>
          </div>

          {mine && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-c5">Seu pódio</dt>
              <dd className="text-c1">{mine.podium.map(nameOf).join(', ')}</dd>
              <dt className="text-c5">Larga em 1º</dt>
              <dd className="text-c1">{nameOf(mine.pole)}</dd>
              <dt className="text-c5">Ferraris</dt>
              <dd className="text-c1">
                {mine.ferraris.map((f) => ferrariText(f, nameOf)).join(', ')}
              </dd>
            </dl>
          )}

          {edition && (
            <p className="flex items-center gap-3 text-sm text-c5">
              <HelmetAvatar avatar={edition.value} className="size-12 shrink-0" />
              <span>
                O capacete <strong className="font-medium text-c1">{edition.label}</strong> {mine ? 'já é seu: chega quando os palpites fecharem.' : 'é de quem palpitar neste GP.'}
              </span>
            </p>
          )}

          <dl className="grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-b4 bg-b1 px-3 py-2">
                <dt className="text-[11px] tracking-wider text-c5 uppercase">{s.label}</dt>
                <dd className="font-mono text-xl text-c1">
                  {s.value} {s.note && <span className="text-xs text-c5">{s.note}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href={open && !fan.handle ? '/conta#nickname' : '/bolao'}
              className={`${button} ${open && !mine ? 'bg-P4 transition-opacity hover:opacity-90' : 'border border-b4 transition-colors hover:border-c5'}`}
            >
              {!open ? 'Ver o bolão' : !fan.handle ? 'Escolher nickname para jogar' : mine ? 'Ver ou trocar o palpite' : 'Dar o meu palpite'}
            </Link>
            {open && mine && (
              <Link href="/bolao#compartilhar" className="py-2 text-sm text-c1 underline transition-colors hover:text-P4">
                Compartilhar
              </Link>
            )}
            {(leagues.length > 0 || isSubscriber(fan)) && (
              <Link href="/bolao#ligas" className="py-2 text-sm text-c1 underline transition-colors hover:text-P4">
                {leagues.length > 0 ? 'Suas ligas' : 'Criar uma liga'}
              </Link>
            )}
          </div>
        </div>

        {teams.length > 0 && (
          <div className="border-b4 p-6 max-lg:border-t max-md:p-5 lg:border-l">
            <h3 className="font-display text-2xl font-semibold text-c1">Duelo de torcidas</h3>
            <p className="mt-1 mb-3 text-sm text-c5">{duel.started ? 'Média de pontos por palpite.' : 'Quem já palpitou em cada torcida.'}</p>
            <FanDuel duel={{ ...duel, rows: teams }} mine={myTeam} />
            <Link href="/bolao#duelo" className="mt-3 inline-block text-sm text-c1 underline transition-colors hover:text-P4">
              Ver todas as torcidas
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
