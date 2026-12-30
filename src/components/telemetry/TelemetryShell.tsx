import Link from 'next/link'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import { countryFlag } from '@/lib/f1/format'
import { duelPath, type View } from '@/lib/telemetry/duel'
import { getRaceLaps, getRacePaces, getTelemetryRaces } from '@/lib/telemetry/queries'
import type { Driver, Race } from '@/payload-types'
import DuelPicker from './DuelPicker'

type Entry = { driver: Driver; position?: number | null; status?: string | null }
type Props = { view: View; title: string; intro: string; race: Race; entries: Entry[]; a: Entry; b: Entry; children: React.ReactNode }

const tabs: { view: View; label: string }[] = [
  { view: 'volta', label: 'Volta da classificação' },
  { view: 'corrida', label: 'Ritmo de corrida' },
]

const result = (e: Entry) => (e.status === 'dnf' ? ' (abandonou)' : e.status === 'dsq' ? ' (desclassificado)' : e.position ? ` (${e.position}º)` : '')

// O que as duas páginas de telemetria têm em comum: topo, abas, escolha dos pilotos e crédito.
export default async function TelemetryShell({ view, title, intro, race, entries, a, b, children }: Props) {
  const [races, laps, paces] = await Promise.all([
    getTelemetryRaces(view === 'corrida' ? 'race-paces' : 'telemetry-laps'),
    getRaceLaps(race.id),
    getRacePaces(race.id),
  ])
  // Entre o sábado e o domingo só existe a classificação: a aba da corrida aparece quando houver o que mostrar.
  const ready = { volta: laps.length > 1, corrida: paces.length > 1 }

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow="Telemetria" title={title}>
          <p className="max-w-2xl">{intro}</p>
        </PageIntro>

        {ready.volta && ready.corrida && (
          <nav aria-label="O que comparar" className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-b2 p-1 font-sans text-sm md:max-w-md">
            {tabs.map((tab) => (
              <Link
                key={tab.view}
                href={duelPath(race.slug, a.driver.slug, b.driver.slug, tab.view)}
                scroll={false}
                aria-current={tab.view === view ? 'page' : undefined}
                className={`flex min-h-11 items-center justify-center rounded-xl px-2 text-center transition-colors ${tab.view === view ? 'bg-b4 font-medium text-c1' : 'text-c5 hover:text-c1'}`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        )}

        <DuelPicker
          view={view}
          race={race.slug}
          a={a.driver.slug}
          b={b.driver.slug}
          races={races.map((r) => ({ value: r.slug, label: `${countryFlag(r.country)} ${r.name} ${r.season}` }))}
          drivers={entries.map((e) => ({ value: e.driver.slug, label: `${e.driver.fullName}${result(e)}` }))}
        />

        {children}

        <p className="mt-12 max-w-3xl border-t border-b3 pt-6 font-sans text-xs leading-relaxed text-c5">
          {view === 'volta' ? 'Os tempos são os oficiais da classificação. ' : 'Os tempos de volta são os da cronometragem da corrida, e a distância entre os carros é aproximada, em décimos. '}
          A velocidade é medida cerca de quatro vezes por segundo, e os pontos entre as medições são
          estimados: use o gráfico para comparar o jeito de pilotar, e os setores para contar os milésimos. Dados da{' '}
          <a href="https://openf1.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
            OpenF1
          </a>
          , adaptados, sob a licença{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer" className="underline hover:text-c1">
            CC BY-NC-SA 4.0
          </a>
          . Este site não é oficial e não tem ligação com a Fórmula 1 nem com as equipes.
        </p>
      </main>
      <Footer />
    </div>
  )
}
