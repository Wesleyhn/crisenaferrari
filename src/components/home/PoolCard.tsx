import Link from 'next/link'
import FanDuel from '@/components/FanDuel'
import HelmetAvatar from '@/components/HelmetAvatar'
import { PicksChart } from '@/components/PopularPicks'
import { editionForRace } from '@/lib/avatars'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { getCurrentSeason } from '@/lib/f1/queries'
import { payload } from '@/lib/payload'
import { getPopularPicks } from '@/lib/pool/popular-query'
import { getDuel } from '@/lib/pool/queries'
import { findOpenRace } from '@/lib/pool/save'
import { MAX_POINTS, POOL_HOOK, closesAt } from '@/lib/pool/score'

// Convite para o bolão na home: qual GP está aberto, até quando e os palpites mais feitos.
// O gráfico só aparece com palpites suficientes (MIN_PICKS), como na página do bolão.
const DUEL_ROWS = 4 // as primeiras; todas aparecem em /bolao

export default async function PoolCard() {
  const p = await payload()
  const [race, duel] = await Promise.all([findOpenRace(p), getCurrentSeason().then((season) => getDuel(p, season))])
  const edition = race && editionForRace(race.slug)
  const popular = race ? await getPopularPicks(p, race.id) : null

  return (
    <section aria-label="Bolão" className="fade-in container m-auto mb-12 px-4">
      <div className="rounded-2xl border border-b4 bg-b2 transition-colors has-[a:hover]:border-c5">
        <Link href="/bolao" className="group flex items-center justify-between gap-6 p-6 max-md:p-5">
          <span>
            <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
              <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
              Bolão {race ? `· ${race.name} aberto` : ''}
            </span>
            <span className="mt-2 block font-display text-4xl font-bold text-c1 max-md:text-3xl">
              {POOL_HOOK}
            </span>
            <span className="mt-1 block font-sans text-sm text-c5">
              {race
                ? `Ferrarista ou rival, dê o seu palpite no pódio e no tamanho da crise até ${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))} (Brasília). Vale até ${MAX_POINTS} pontos.`
                : 'Palpite no pódio e na posição das Ferraris. Abre com o próximo GP; veja como funciona.'}
            </span>
            {edition && (
              <span className="mt-4 flex items-center gap-3 font-sans text-sm text-c5">
                <HelmetAvatar avatar={edition.value} className="size-12 shrink-0" />
                <span>
                  Quem palpitar ganha o capacete <strong className="font-medium text-c1">{edition.label}</strong>.
                </span>
              </span>
            )}
          </span>
          <span aria-hidden="true" className="font-sans text-2xl text-c1 transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
        {popular?.groups && (
          <div className="border-t border-b4 p-6 max-md:p-5">
            <p className="mb-5 font-sans text-sm text-c5">
              <strong className="font-medium text-c1">Os palpites mais feitos.</strong> {popular.total} até agora; só a soma aparece.
            </p>
            <PicksChart groups={popular.groups} className="sm:grid-cols-2 lg:grid-cols-4" />
          </div>
        )}
        {duel.rows.some((r) => r.players > 0) && (
          <div className="grid gap-x-10 gap-y-4 border-t border-b4 p-6 max-md:p-5 lg:grid-cols-[1fr_2fr]">
            <div>
              <h3 className="font-display text-3xl font-semibold text-c1">Duelo de torcidas</h3>
              <p className="mt-1 font-sans text-sm text-c5">
                {duel.started ? 'Média de pontos por palpite: tamanho não ganha.' : 'Qual torcida já entrou no bolão? Cada palpite conta para a sua.'}
              </p>
              <Link href="/bolao#duelo" className="mt-3 inline-block font-sans text-sm text-c1 underline transition-colors hover:text-P4">
                Ver todas as torcidas
              </Link>
            </div>
            <FanDuel duel={duel} limit={DUEL_ROWS} />
          </div>
        )}
      </div>
    </section>
  )
}
