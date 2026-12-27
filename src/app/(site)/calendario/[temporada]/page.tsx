import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import SeasonCalendar from '@/components/f1/SeasonCalendar'
import { getAllSeasons, getCurrentSeason } from '@/lib/f1/queries'

type Props = { params: Promise<{ temporada: string }> }

export const revalidate = 3600

// Uma página por temporada que já saiu do /calendario (ex.: /calendario/2026).
export async function generateStaticParams() {
  const [seasons, current] = await Promise.all([getAllSeasons(), getCurrentSeason()])
  return seasons.filter((s) => s !== current).map((s) => ({ temporada: String(s) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { temporada } = await params
  return {
    title: `Calendário da F1 ${temporada}`,
    description: `Todos os GPs da temporada ${temporada} de Fórmula 1 e quem venceu cada um.`,
  }
}

export default async function CalendarioTemporada({ params }: Props) {
  const { temporada } = await params
  const season = (await getAllSeasons()).find((s) => String(s) === temporada)
  if (!season) notFound()
  // Temporário de propósito: no ano que vem este endereço passa a ter página própria.
  if (season === (await getCurrentSeason())) redirect('/calendario')
  return <SeasonCalendar season={season} />
}
