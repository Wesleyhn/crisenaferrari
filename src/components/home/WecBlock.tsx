import Link from 'next/link'
import SectionHeading from '@/components/SectionHeading'
import { countryFlag, formatDay } from '@/lib/f1/format'
import type { HomeWec } from '@/lib/home'
import { ferrariInWec } from '@/lib/wec/ferrari'

// A Ferrari no WEC: os carros da Hypercar, a última etapa e a próxima.
// Sem temporada cadastrada ainda, mostra os números dos carros e avisa que os dados chegam sozinhos.
export default function WecBlock({ data }: { data: HomeWec }) {
  const { last, next, cars } = ferrariInWec(data)

  return (
    <section aria-labelledby="wec-home" className="fade-in container m-auto mb-16 px-4">
      <SectionHeading id="wec-home" eyebrow="Endurance" title="Ferrari no WEC" href="/wec" linkLabel="Ver o WEC →" />
      <ul className="grid gap-3 md:grid-cols-3">
        {cars.map((car) => (
          <li key={car.number} className="flex items-center gap-4 rounded-2xl border border-b4 border-l-P1 bg-b2 px-5 py-4" style={{ borderLeftWidth: 4 }}>
            <span className="font-mono text-3xl text-c1">#{car.number}</span>
            <span className="flex-1 font-sans">
              <span className="block text-sm text-c1">{car.line}</span>
              {car.crew && <span className="block text-xs text-c5">{car.crew}</span>}
            </span>
            {car.result && <span className="font-mono text-lg text-c1">{car.result}</span>}
          </li>
        ))}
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
