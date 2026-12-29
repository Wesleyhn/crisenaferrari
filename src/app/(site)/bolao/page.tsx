import type { Metadata } from 'next'
import Link from 'next/link'
import FanDuel from '@/components/FanDuel'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import HelmetAvatar from '@/components/HelmetAvatar'
import PageIntro from '@/components/PageIntro'
import PopularPicks from '@/components/PopularPicks'
import PrimaOraBadge from '@/components/PrimaOraBadge'
import { countryFlag, formatDayLong, formatTime } from '@/lib/f1/format'
import { asTeam, getAllDrivers, getCurrentSeason } from '@/lib/f1/queries'
import { editionForRace } from '@/lib/avatars'
import { ensureFan, getAuthUser } from '@/lib/fans'
import { payload } from '@/lib/payload'
import { ferrariLineup } from '@/lib/pool/lineup'
import { getPopularPicks } from '@/lib/pool/popular-query'
import { MIN_PLAYERS } from '@/lib/pool/duel'
import { getDuel, getPool, type Entry, type RankRow } from '@/lib/pool/queries'
import { POINTS, POOL_HOOK, POOL_INVITE, closesAt, ferrariText } from '@/lib/pool/score'
import Leagues from './Leagues'
import PickForm from './PickForm'
import SharePick from './SharePick'

export const metadata: Metadata = {
  title: 'Bolão',
  description: POOL_INVITE,
  // A imagem vem de opengraph-image.tsx, ao lado deste arquivo.
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Crise na Ferrari', title: POOL_HOOK, description: POOL_INVITE },
}

const rules = [
  { points: POINTS.podiumExact, text: 'Piloto do pódio na posição certa (vale para cada um dos três)' },
  { points: POINTS.podiumAny, text: 'Piloto no pódio, mas em outra posição' },
  { points: POINTS.pole, text: 'Quem larga em 1º' },
  { points: POINTS.ferrariExact, text: 'Posição exata de cada piloto da Ferrari (ou que ele não termina)' },
  { points: POINTS.ferrariNear, text: 'Piloto da Ferrari errando por uma posição' },
]

const cardClass = 'rounded-2xl border border-b4 bg-b2 p-6 max-md:p-4'
const h2Class = 'mb-4 font-display text-3xl font-semibold text-c1'

// Página dinâmica: lê a sessão (cookies) e o relógio a cada visita, porque o prazo não pode atrasar.
export default async function PoolPage() {
  const user = await getAuthUser()
  const fan = user ? await ensureFan(user) : null
  const [season, drivers] = await Promise.all([getCurrentSeason(), getAllDrivers()])
  const p = await payload()
  const [{ open, mine, mineDoc, ranking, last }, duel] = await Promise.all([getPool(p, season, fan?.id ?? null), getDuel(p, season)])
  // A torcida de quem está vendo: a equipe escolhida ou, sem escolha, a do piloto principal.
  const favorite = fan?.favoriteDriver && typeof fan.favoriteDriver === 'object' ? fan.favoriteDriver.id : fan?.favoriteDriver
  const myTeam = asTeam(fan?.favoriteTeam)?.id ?? asTeam(drivers.find((d) => d.id === favorite)?.team)?.id ?? null
  const edition = open && editionForRace(open.slug)
  const popular = open ? await getPopularPicks(p, open.id) : null

  const options = drivers.map((d) => {
    const team = asTeam(d.team)?.name
    return { id: d.id, label: `${d.firstName} ${d.lastName}${team ? ` (${team})` : ''}` }
  })
  const ferraris = ferrariLineup(drivers).map((d) => ({ id: d.id, name: d.lastName }))
  const names = new Map(drivers.map((d) => [d.id, d.lastName]))
  const nameOf = (id?: number | null) => (id ? (names.get(id) ?? '–') : '–')

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header still />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow={`Temporada ${open?.season ?? season}`} title="Bolão." still>
          <strong className="font-medium text-c1">{POOL_HOOK}</strong> {POOL_INVITE}
        </PageIntro>

        <div className="grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
          <div className="flex min-w-0 flex-col gap-10">
            <section aria-labelledby="palpite" className={cardClass}>
              {open ? (
                <>
                  <h2 id="palpite" className="font-display text-4xl font-bold text-c1 max-md:text-3xl">
                    {countryFlag(open.country)} {open.name}
                  </h2>
                  <p className="mt-1 mb-6 font-sans text-sm text-c5">
                    Palpites até {formatDayLong(closesAt(open))}, {formatTime(closesAt(open))} (Brasília)
                    {open.sessions?.qualifying ? ', quando começa a classificação.' : ', na largada.'}
                  </p>
                  {edition && (
                    <p className="mb-6 flex items-center gap-3 rounded-xl border border-b4 bg-b1 p-3 font-sans text-sm text-c5">
                      <HelmetAvatar avatar={edition.value} className="size-14 shrink-0" />
                      <span>
                        {mine ? (
                          <>
                            O capacete <strong className="text-c1">{edition.label}</strong> já é seu: aparece em Minha conta quando
                            os palpites fecharem.
                          </>
                        ) : (
                          <>
                            Quem palpitar neste GP ganha o capacete <strong className="text-c1">{edition.label}</strong>. Depois que
                            os palpites fecharem, ninguém mais consegue.
                          </>
                        )}
                      </span>
                    </p>
                  )}
                  {!fan ? (
                    <div className="font-sans">
                      <p className="mb-4 text-c5">Ferrarista ou rival, todo mundo palpita sobre a Ferrari e pontua para a própria torcida. Para jogar, entre com a sua conta. É grátis.</p>
                      <div className="flex flex-wrap gap-3">
                        <Link href="/entrar?modo=criar&next=/bolao" className="flex h-12 items-center rounded-xl bg-P4 px-6 font-medium text-c1">
                          Criar conta
                        </Link>
                        <Link href="/entrar?next=/bolao" className="flex h-12 items-center rounded-xl border border-b4 px-6 text-c1 transition-colors hover:border-c5">
                          Já tenho conta
                        </Link>
                      </div>
                    </div>
                  ) : fan.blocked ? (
                    <p className="font-sans text-c5">Sua conta está bloqueada e não participa do bolão. Fale com os ADMs.</p>
                  ) : !fan.handle ? (
                    <div className="font-sans">
                      <p className="mb-4 text-c5">Falta só o seu nickname: é o nome que aparece para os outros no ranking.</p>
                      <Link href="/conta#nickname" className="inline-flex h-12 items-center rounded-xl bg-P4 px-6 font-medium text-c1">
                        Escolher nickname
                      </Link>
                    </div>
                  ) : (
                    <>
                      {/* key: GP novo = formulário novo, sem sobrar escolha do anterior. */}
                      <PickForm key={open.id} raceId={open.id} drivers={options} ferraris={ferraris} pick={mine} />
                      {mineDoc && <SharePick doc={mineDoc} race={open.name} />}
                    </>
                  )}
                </>
              ) : (
                <>
                  <h2 id="palpite" className="font-display text-3xl font-bold text-c1">
                    Nenhum GP aberto agora
                  </h2>
                  <p className="mt-2 font-sans text-c5">
                    O bolão abre assim que o próximo GP entrar no{' '}
                    <Link href="/calendario" className="text-c1 underline">
                      calendário
                    </Link>
                    .{!fan && ' Aproveite para criar a sua conta.'}
                  </p>
                  {!fan && (
                    <Link href="/entrar?modo=criar&next=/bolao" className="mt-4 inline-flex h-12 items-center rounded-xl bg-P4 px-6 font-sans font-medium text-c1">
                      Criar conta
                    </Link>
                  )}
                </>
              )}
            </section>

            <Leagues fan={fan} ranking={ranking} />

            {popular && <PopularPicks data={popular} />}

            {last && (
              <section aria-labelledby="ultimo">
                <h2 id="ultimo" className={h2Class}>
                  Palpites: {last.race.name}
                </h2>
                <p className="mb-4 font-sans text-sm text-c5">
                  {last.outcome
                    ? `Resultado: ${last.outcome.podium.map(nameOf).join(', ')}. Largou em 1º: ${nameOf(last.outcome.pole)}. Ferraris: ${last.outcome.ferraris.map((f) => ferrariText(f, nameOf)).join(' e ')}.`
                    : 'Palpites fechados. Os pontos saem na manhã seguinte à corrida.'}
                </p>
                <ul className="flex flex-col gap-2">
                  {last.entries.map((e) => (
                    <EntryItem key={e.fanId} entry={e} me={e.fanId === fan?.id} nameOf={nameOf} />
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-10">
            {duel.rows.length > 0 && (
              <section aria-labelledby="duelo" className={cardClass}>
                <h2 id="duelo" className="font-display text-3xl font-semibold text-c1">
                  Duelo de torcidas
                </h2>
                <p className="mt-1 mb-4 font-sans text-sm text-c5">
                  {duel.started
                    ? 'Média de pontos por palpite na temporada.'
                    : 'Quem já palpitou em cada torcida. A disputa por pontos começa no primeiro resultado.'}
                </p>
                <FanDuel duel={duel} mine={myTeam} />
                <p className="mt-4 border-t border-b4 pt-4 font-sans text-xs text-c5">
                  A sua torcida é a equipe principal que você escolhe em{' '}
                  <Link href="/conta#pilotos" className="text-c1 underline">
                    Minha conta
                  </Link>
                  . Sem escolha, vale a do seu piloto. Como vale a média, torcida pequena também ganha: bastam {MIN_PLAYERS} pessoas palpitando.
                </p>
              </section>
            )}

            <section aria-labelledby="ranking">
              <h2 id="ranking" className={h2Class}>
                Ranking
              </h2>
              {ranking.length > 0 ? (
                <Ranking rows={ranking} me={fan?.id ?? null} />
              ) : (
                <p className={`${cardClass} font-sans text-c5`}>O ranking começa no primeiro GP com palpites.</p>
              )}
            </section>

            <section aria-labelledby="regras">
              <h2 id="regras" className={h2Class}>
                Como pontua
              </h2>
              <ul className={`${cardClass} flex flex-col gap-3 font-sans text-sm text-c5`}>
                {rules.map((r) => (
                  <li key={r.text} className="flex gap-3">
                    <span className="w-6 shrink-0 text-right font-mono text-c1">{r.points}</span>
                    {r.text}
                  </li>
                ))}
                <li className="border-t border-b4 pt-3">
                  Vale o resultado oficial da corrida (a sprint não conta). Se a FIA punir alguém depois, os pontos são refeitos.
                  No empate, fica na frente quem tem mais acertos exatos.
                </li>
                <li>Dá para trocar o palpite até o prazo. Antes disso, só a soma de todos aparece; o palpite de cada um, só depois que fecha.</li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

function Ranking({ rows, me }: { rows: RankRow[]; me: number | null }) {
  return (
    <table className="w-full overflow-hidden rounded-xl bg-b2 font-sans text-sm text-c5">
      <caption className="sr-only">Ranking do bolão</caption>
      <thead>
        <tr className="border-b border-b4 text-left text-xs">
          <th scope="col" className="px-3 py-2 font-normal">
            #
          </th>
          <th scope="col" className="py-2 font-normal">
            Torcedor
          </th>
          <th scope="col" className="px-2 py-2 text-right font-normal">
            GPs
          </th>
          <th scope="col" className="px-3 py-2 text-right font-normal">
            Pontos
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.fanId} className={`border-b border-b3 last:border-b-0 ${r.fanId === me ? 'bg-P1/20' : ''}`}>
            <td className="px-3 py-2 font-mono text-c1">{r.position}</td>
            <th scope="row" className="py-2 text-left font-normal text-c1">
              <span className="flex items-center gap-2">
                <HelmetAvatar avatar={r.avatar} className="size-7 shrink-0" />
                <span className="break-words [word-break:break-word]">
                  {r.name}
                  {r.fanId === me && <span className="text-c5"> (você)</span>} <PrimaOraBadge number={r.founder} short />
                </span>
              </span>
            </th>
            <td className="px-2 py-2 text-right font-mono">{r.races}</td>
            <td className="px-3 py-2 text-right font-mono text-c1">{r.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function EntryItem({ entry, me, nameOf }: { entry: Entry; me: boolean; nameOf: (id?: number | null) => string }) {
  const { pick, score } = entry
  return (
    <li className={`flex items-center gap-3 rounded-xl border px-4 py-3 font-sans text-sm ${me ? 'border-P4/50 bg-P1/10' : 'border-b3 bg-b2'}`}>
      <HelmetAvatar avatar={entry.avatar} className="size-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-c1 [word-break:break-word]">
          {entry.name}
          {me && <span className="text-c5"> (você)</span>} <PrimaOraBadge number={entry.founder} short />
        </p>
        <p className="text-c5">
          {pick.podium.map(nameOf).join(', ')} · larga em 1º: {nameOf(pick.pole)} · Ferraris: {pick.ferraris.map((f) => ferrariText(f, nameOf)).join(' e ')}
        </p>
      </div>
      {score && (
        <span className="shrink-0 text-right">
          <span className="font-mono text-2xl text-c1">{score.total}</span>
          <span className="block text-xs text-c5">{score.total === 1 ? 'ponto' : 'pontos'}</span>
        </span>
      )}
    </li>
  )
}
