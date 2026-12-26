import Link from 'next/link'
import { formatDayLong, formatTime } from '@/lib/f1/format'
import { payload } from '@/lib/payload'
import { findOpenRace } from '@/lib/pool/save'
import { MAX_POINTS, closesAt } from '@/lib/pool/score'

// Convite para o bolão na home: qual GP está aberto e até quando.
export default async function PoolCard() {
  const race = await findOpenRace(await payload())

  return (
    <section aria-label="Bolão" className="fade-in container m-auto mb-12 px-4">
      <Link
        href="/bolao"
        className="group flex items-center justify-between gap-6 rounded-2xl border border-b4 bg-b2 p-6 transition-colors hover:border-c5 max-md:p-5"
      >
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
        </span>
        <span aria-hidden="true" className="font-sans text-2xl text-c1 transition-transform group-hover:translate-x-1">
          →
        </span>
      </Link>
    </section>
  )
}
