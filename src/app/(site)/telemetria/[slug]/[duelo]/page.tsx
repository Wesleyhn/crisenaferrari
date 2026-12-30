import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import DuelView from '@/components/telemetry/DuelView'
import { defaultDuel, describeDuel, duelPath, parseDuel } from '@/lib/telemetry/duel'
import { getDuel, timed } from '@/lib/telemetry/queries'

type Props = { params: Promise<{ slug: string; duelo: string }> }

// São mais de 10 mil duelos possíveis: nenhum é montado no build. O primeiro acesso monta, e os próximos recebem pronto.
export const revalidate = 86400
export const generateStaticParams = () => []

async function load({ params }: Props) {
  const { slug, duelo } = await params
  const pair = parseDuel(duelo)
  return pair && getDuel(slug, ...pair)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const duel = await load(props)
  if (!duel?.a || !duel.b) return { title: 'Página não encontrada' }
  const { race, a, b } = duel
  const title = `${a.driver.lastName} × ${b.driver.lastName}: Raio-X da volta, ${race.name} ${race.season}`
  const description = describeDuel(timed(a), timed(b))
  const path = duelPath(race.slug, a.driver.slug, b.driver.slug)
  // Os dois lados trocados mostram a mesma comparação: para o Google, vale o endereço com o mais bem colocado primeiro.
  const [first, second] = [a, b].sort((x, y) => (x.position ?? 99) - (y.position ?? 99))
  return {
    title,
    description,
    alternates: { canonical: duelPath(race.slug, first.driver.slug, second.driver.slug) },
    openGraph: { title, description, images: [{ url: `${path}/imagem`, width: 1200, height: 630, alt: title }] },
  }
}

export default async function DuelPage(props: Props) {
  const duel = await load(props)
  if (!duel) notFound()
  const { race, laps, a, b } = duel
  if (a && b) return <DuelView race={race} laps={laps} a={a} b={b} />

  // Trocou de GP e um dos dois não marcou tempo lá: mantém quem correu, contra o outro da dupla padrão.
  const pair = defaultDuel(laps)!
  const kept = a ?? b
  const rival = pair.find((l) => l.id !== kept?.id)!
  const [x, y] = kept ? (a ? [kept, rival] : [rival, kept]) : pair
  redirect(duelPath(race.slug, x.driver.slug, y.driver.slug))
}
