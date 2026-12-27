// As agendas que dá para assinar. O nome é o do arquivo: /agenda/f1.ics
export const AGENDAS = {
  f1: { name: 'Crise na Ferrari: F1', label: 'F1: classificação e corrida', detail: 'Com as sprints' },
  'f1-completo': { name: 'Crise na Ferrari: F1 completa', label: 'F1: fim de semana completo', detail: 'Com os treinos livres' },
  wec: { name: 'Crise na Ferrari: WEC', label: 'WEC', detail: 'As largadas do Mundial de Endurance' },
  tudo: { name: 'Crise na Ferrari: F1 e WEC', label: 'F1 e WEC', detail: 'Classificações, sprints e corridas' },
} as const

export type AgendaKey = keyof typeof AGENDAS
