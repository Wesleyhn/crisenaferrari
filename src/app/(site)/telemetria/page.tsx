import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import PageIntro from '@/components/PageIntro'
import DuelView from '@/components/telemetry/DuelView'
import { defaultDuel, duelPath } from '@/lib/telemetry/duel'
import { getRaceLaps, getTelemetryRaces } from '@/lib/telemetry/queries'

// Página estática. O robô (/api/cron/sync-f1) refaz o site quando chega uma classificação nova.
export const revalidate = 3600

// O duelo do momento: a dupla da Ferrari na classificação mais recente.
async function getCurrentDuel() {
  const [race] = await getTelemetryRaces()
  const laps = race ? await getRaceLaps(race.id) : []
  const pair = defaultDuel(laps)
  return race && pair ? { race, laps, a: pair[0], b: pair[1] } : null
}

export async function generateMetadata(): Promise<Metadata> {
  const duel = await getCurrentDuel()
  const description = 'Compare a volta mais rápida de dois pilotos na classificação da F1: velocidade, freio e acelerador, explicados em português simples.'
  return {
    title: 'Telemetria: Raio-X da volta',
    description,
    ...(duel && {
      openGraph: {
        title: 'Raio-X da volta · Crise na Ferrari',
        description,
        images: [{ url: `${duelPath(duel.race.slug, duel.a.driver.slug, duel.b.driver.slug)}/imagem`, width: 1200, height: 630, alt: 'Comparação da volta mais rápida de dois pilotos' }],
      },
    }),
  }
}

export default async function TelemetryPage() {
  const duel = await getCurrentDuel()
  if (duel) return <DuelView {...duel} />

  return (
    <div className="flex min-h-dvh flex-col bg-b1">
      <Header />
      <main className="container m-auto flex-1 px-4 py-12 max-md:py-8">
        <PageIntro eyebrow="Telemetria" title="Raio-X da volta">
          <p>A comparação aparece aqui depois da próxima classificação.</p>
        </PageIntro>
      </main>
      <Footer />
    </div>
  )
}
