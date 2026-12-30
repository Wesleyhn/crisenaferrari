import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import PaceView from '@/components/telemetry/PaceView'
import { duelPath, fallbackDuel, parseDuel } from '@/lib/telemetry/duel'
import { describePace } from '@/lib/telemetry/pace'
import { getPaceDuel, racer } from '@/lib/telemetry/queries'

type Props = { params: Promise<{ slug: string; duelo: string }> }

// Como na volta da classificação: o primeiro acesso monta a página, e os próximos recebem pronta.
export const revalidate = 86400
export const generateStaticParams = () => []

async function load({ params }: Props) {
  const { slug, duelo } = await params
  const pair = parseDuel(duelo)
  return pair && getPaceDuel(slug, ...pair)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const duel = await load(props)
  if (!duel?.a || !duel.b) return { title: 'Página não encontrada' }
  const { race, a, b } = duel
  const title = `${a.driver.lastName} × ${b.driver.lastName}: ritmo de corrida, ${race.name} ${race.season}`
  const description = describePace(racer(a), racer(b))
  const [first, second] = [a, b].sort((x, y) => (x.position ?? 99) - (y.position ?? 99))
  return {
    title,
    description,
    alternates: { canonical: duelPath(race.slug, first.driver.slug, second.driver.slug, 'corrida') },
    openGraph: { title, description, images: [{ url: `${duelPath(race.slug, a.driver.slug, b.driver.slug, 'corrida')}/imagem`, width: 1200, height: 630, alt: title }] },
  }
}

export default async function PacePage(props: Props) {
  const duel = await load(props)
  if (!duel) notFound()
  const { race, paces, a, b } = duel
  if (a && b) return <PaceView race={race} paces={paces} a={a} b={b} />

  const [x, y] = fallbackDuel(paces, a, b)
  redirect(duelPath(race.slug, x.driver.slug, y.driver.slug, 'corrida'))
}
