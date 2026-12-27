import type { Metadata } from 'next'
import SeasonCalendar from '@/components/f1/SeasonCalendar'
import { getCurrentSeason } from '@/lib/f1/queries'

export const metadata: Metadata = {
  title: 'Calendário da F1',
  description: 'Todos os GPs da temporada de Fórmula 1, com horários de Brasília e contagem regressiva.',
}

// Página estática: o robô da F1 manda refazer quando algo muda.
// Ela também se refaz sozinha a cada hora, para o "próximo GP" virar na hora certa.
export const revalidate = 3600

export default async function Calendario() {
  return <SeasonCalendar season={await getCurrentSeason()} />
}
