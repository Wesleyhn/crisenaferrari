import Link from 'next/link'
import HelmetAvatar from '@/components/HelmetAvatar'
import { PicksChart } from '@/components/PopularPicks'
import { editionForRace } from '@/lib/avatars'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { payload } from '@/lib/payload'
import { getPopularPicks } from '@/lib/pool/popular-query'
import { findOpenRace } from '@/lib/pool/save'
import { MAX_POINTS, closesAt } from '@/lib/pool/score'

// Convite para o bolão na home: qual GP está aberto, até quando e os palpites mais feitos.
// O gráfico só aparece com palpites suficientes (MIN_PICKS), como na página do bolão.
export default async function PoolCard() {
  const p = await payload()
  const race = await findOpenRace(p)
  const edition = race && editionForRace(race.slug)
  const popular = race ? await getPopularPicks(p, race.id) : null

  return (
    <section aria-label="Bolão" className="fade-in container m-auto mb-12 px-4">
      <div className="rounded-2xl border border-b4 bg-b2 transition-colors has-[a:hover]:border-c5">
        <Link href="/bolao" className="group flex items-center justify-between gap-6 p-6 max-md:p-5">
          <span>
            <span className="flex items-center gap-3 font-sans text-xs tracking-widest text-c5 uppercase">
              <span className="size-2 rounded-full bg-P4" aria-hidden="true" />
              Bolão {race ? '· palpites abertos' : ''}
            </span>
            <span className="mt-2 block font-display text-4xl font-bold text-c1 max-md:text-3xl">
              {race ? `Dê o seu palpite: ${race.name}` : 'Você entende mais que a estratégia da Ferrari?'}
            </span>
            <span className="mt-1 block font-sans text-sm text-c5">
              {race
                ? `Até ${formatDayLong(closesAt(race))}, ${formatTime(closesAt(race))} (Brasília). Vale até ${MAX_POINTS} pontos.`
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
            <PicksChart total={popular.total} groups={popular.groups} className="sm:grid-cols-2 lg:grid-cols-4" />
          </div>
        )}
      </div>
    </section>
  )
}
