import { countryPt, formatDayLong, formatTime } from '@/lib/f1/format'
import { siteUrl } from '@/lib/newsletter/token'
import { payload } from '@/lib/payload'
import { closesAt } from '@/lib/pool/score'
import type { Race, WecEvent } from '@/payload-types'
import { buildCalendar, wecMinutes, type AgendaEvent } from './ics'
import { AGENDAS, type AgendaKey } from './options'

type SessionKey = Exclude<keyof NonNullable<Race['sessions']>, 'id'>

// [sessão, nome, emoji, duração em minutos, só na agenda completa?, aviso antes]
const SESSIONS: [SessionKey, string, string, number, boolean, number?][] = [
  ['fp1', 'Treino livre 1', '🔧', 60, true],
  ['fp2', 'Treino livre 2', '🔧', 60, true],
  ['fp3', 'Treino livre 3', '🔧', 60, true],
  ['sprintQualifying', 'Classificação da sprint', '⏱️', 45, false],
  ['sprint', 'Sprint', '⚡', 60, false],
  ['qualifying', 'Classificação', '⏱️', 60, false, 60], // o bolão fecha quando ela começa
]

const place = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(', ')

function raceEvents(race: Race, full: boolean, now: Date): AgendaEvent[] {
  const url = `${siteUrl()}/gp/${race.slug}`
  const closes = closesAt(race)
  const base = {
    location: place(race.circuitName, race.locality, countryPt(race.country)),
    description: [
      `Etapa ${race.round} da F1 ${race.season}`,
      ...(new Date(closes) > now
        ? [`Bolão: palpite até ${formatDayLong(closes)}, ${formatTime(closes)} (Brasília) em ${siteUrl()}/bolao`]
        : []),
      `Tudo sobre o GP: ${url}`,
      'Sempre Ferrari.',
    ].join('\n'),
    url,
    updatedAt: race.updatedAt,
  }
  const sessions = SESSIONS.flatMap(([key, label, emoji, minutes, onlyFull, alarmMinutes]) => {
    const start = race.sessions?.[key]
    if (!start || (onlyFull && !full)) return []
    return [{ ...base, uid: `f1-${race.apiId}-${key}`, title: `${emoji} ${race.name}: ${label}`, start, minutes, alarmMinutes }]
  })
  return [
    ...sessions,
    { ...base, uid: `f1-${race.apiId}-race`, title: `🏎️ ${race.name}: Corrida`, start: race.raceStart, minutes: 120, alarmMinutes: 30 },
  ]
}

function wecEvent(event: WecEvent, cars: string[]): AgendaEvent {
  const url = `${siteUrl()}/wec/${event.slug}`
  return {
    uid: `wec-${event.id}-race`,
    title: `🏁 WEC: ${event.name}`,
    start: event.raceStart,
    minutes: wecMinutes(event.duration),
    location: place(event.circuitName, event.locality, countryPt(event.country)),
    description: [
      `Etapa ${event.round} do WEC ${event.season}${event.duration ? ` (${event.duration})` : ''}`,
      ...(cars.length > 0 ? [`Ferraris na pista: ${cars.map((n) => `#${n}`).join(', ')}`] : []),
      `Tudo sobre a etapa: ${url}`,
      'Sempre Ferrari.',
    ].join('\n'),
    url,
    updatedAt: event.updatedAt,
    alarmMinutes: 30,
  }
}

// Monta uma agenda. Entram as temporadas do ano corrente em diante, e não só "a atual":
// o calendário do ano seguinte chega antes de este acabar, e as corridas que faltam não podem sumir.
export async function getAgenda(key: AgendaKey, now = new Date()) {
  const p = await payload()
  const season = { greater_than_equal: now.getFullYear() }
  const withF1 = key !== 'wec'
  const withWec = key === 'wec' || key === 'tudo'
  const [races, wec, cars] = await Promise.all([
    withF1 ? p.find({ collection: 'races', where: { season }, sort: 'raceStart', pagination: false, depth: 0 }) : null,
    withWec ? p.find({ collection: 'wec-events', where: { season }, sort: 'raceStart', pagination: false, depth: 0 }) : null,
    withWec ? p.find({ collection: 'wec-cars', where: { season, carClass: { equals: 'hypercar' } }, sort: 'number', pagination: false, depth: 0 }) : null,
  ])
  const events = [
    ...(races?.docs ?? []).flatMap((race) => raceEvents(race, key === 'f1-completo', now)),
    ...(wec?.docs ?? []).map((event) =>
      wecEvent(event, (cars?.docs ?? []).filter((c) => c.season === event.season).map((c) => String(c.number))),
    ),
  ].sort((a, b) => a.start.localeCompare(b.start))
  return buildCalendar(AGENDAS[key].name, events)
}
