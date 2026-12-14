import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { countryFlag, formatDay } from '@/lib/f1/format'
import { WEC_CAR_NUMBERS } from '@/lib/avatars'
import type { HomeWec } from '@/lib/home'
import { asCar, eventSummary, findNextWecEvent } from '@/lib/wec/queries'

// A Ferrari no WEC: os carros da Hypercar, a última etapa e a próxima.
// Sem temporada cadastrada ainda, mostra os números dos carros e avisa que os dados chegam sozinhos.
export default function WecBlock({ data }: { data: HomeWec }) {
  const { events, cars } = data
  const done = events.filter((e) => eventSummary(e).done)
  const last = done.at(-1) ?? null
  const next = findNextWecEvent(events)

  const hypercars = cars.filter((c) => c.carClass !== 'lmgt3')
  const carCards =
    hypercars.length > 0
      ? hypercars.map((c) => ({ number: String(c.number), line: c.model ?? 'Hypercar', crew: (c.drivers ?? []).map((d) => d.name).join(' · ') }))
      : WEC_CAR_NUMBERS.map((n) => ({ number: n, line: 'Ferrari 499P · Hypercar', crew: '' }))

  // Resultado de um carro numa etapa: ligado ao cadastro ou escrito como texto ("#51 Ferrari AF Corse").
  const resultOf = (number: string) => {
    if (!last) return null
    const row = (last.results ?? []).find(
      (r) => r.carClass === 'hypercar' && (String(asCar(r.car)?.number ?? '') === number || (r.entrant ?? '').startsWith(`#${number} `)),
    )
    if (!row) return null
    return row.position ? `P${row.position}` : 'Abandonou'
  }

  return (
    <section aria-labelledby="wec-home" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading id="wec-home" eyebrow="Endurance" title="Ferrari no WEC" href="/wec" linkLabel="Ver o WEC →" />
      <ul className="grid gap-3 md:grid-cols-3">
        {carCards.map((car) => {
          const result = resultOf(car.number)
          return (
            <li key={car.number} className="flex items-center gap-4 rounded-2xl border border-b4 border-l-P1 bg-b2 px-5 py-4" style={{ borderLeftWidth: 4 }}>
              <span className="font-mono text-3xl text-c1">#{car.number}</span>
              <span className="flex-1 font-sans">
                <span className="block text-sm text-c1">{car.line}</span>
                {car.crew && <span className="block text-xs text-c5">{car.crew}</span>}
              </span>
              {result && <span className="font-mono text-lg text-c1">{result}</span>}
            </li>
          )
        })}
      </ul>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-sans text-sm text-c5">
        {last && (
          <Link href={`/wec/${last.slug}`} className="hover:text-c1">
            Última etapa: <span className="text-c1">{countryFlag(last.country)} {last.name}</span> →
          </Link>
        )}
        {next ? (
          <Link href={`/wec/${next.slug}`} className="hover:text-c1">
            Próxima: <span className="text-c1">{countryFlag(next.country)} {next.name}</span>, {formatDay(next.raceStart)}
          </Link>
        ) : (
          !last && <span>Assim que o calendário do WEC for cadastrado, as etapas e os resultados dos carros aparecem aqui sozinhos.</span>
        )}
      </p>
    </section>
  )
}
