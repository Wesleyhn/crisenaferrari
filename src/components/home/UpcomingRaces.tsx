import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { countryFlag, formatDay, formatTime } from '@/lib/f1/format'
import { listUpcoming, type HomeF1, type HomeWec } from '@/lib/home'

// As próximas corridas da Ferrari, F1 e WEC juntas, em ordem de data.
export default function UpcomingRaces({ f1, wec, limit = 4 }: { f1: HomeF1; wec: HomeWec; limit?: number }) {
  const items = listUpcoming(f1, wec, limit)

  return (
    <section aria-labelledby="proximas" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading id="proximas" eyebrow="Agenda" title="Próximas corridas" href="/calendario" linkLabel="Calendário completo →" />
      {items.length > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {items.map((i) => (
            <li key={i.key}>
              <Link href={i.href} className="flex h-full flex-col gap-1 rounded-2xl border border-b4 bg-b2 p-4 font-sans transition-colors hover:border-c5">
                <span className="flex items-center gap-2 text-xs text-c5">
                  <span className="rounded bg-c1 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-b1">{i.series}</span>
                  {i.detail}
                </span>
                <span className="text-c1">
                  {countryFlag(i.country)} {i.name}
                </span>
                <span className="text-sm text-c5">
                  {formatDay(i.raceStart)} · {formatTime(i.raceStart)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Link
          href="/calendario"
          className="block rounded-2xl border border-b4 bg-b2 p-6 font-sans text-c5 transition-colors hover:border-c5"
        >
          <strong className="text-c1">As corridas de {f1.season + 1} aparecem aqui em breve.</strong> Assim que as datas da
          F1 e do WEC entrarem no site, a agenda fica aqui com o horário de Brasília.
        </Link>
      )}
    </section>
  )
}
