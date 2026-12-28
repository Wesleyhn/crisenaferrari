// O fim de semana de corrida: que GP é, o que já passou e o que vem agora.
// Só funções puras, testadas em weekend.test.ts. Quem usa é a home pessoal e a página do GP.

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

type RaceTimes = {
  raceStart: string
  sessions?: {
    fp1?: string | null
    fp2?: string | null
    fp3?: string | null
    sprintQualifying?: string | null
    sprint?: string | null
    qualifying?: string | null
  } | null
}

export type Session = { label: string; at: string; minutes: number }

// As sessões que existem neste GP, em ordem de horário. A corrida vem por último.
export function sessionsOf(race: RaceTimes): Session[] {
  const s = race.sessions
  return [
    { label: 'Treino livre 1', at: s?.fp1, minutes: 60 },
    { label: 'Treino livre 2', at: s?.fp2, minutes: 60 },
    { label: 'Treino livre 3', at: s?.fp3, minutes: 60 },
    { label: 'Classificação da sprint', at: s?.sprintQualifying, minutes: 45 },
    { label: 'Sprint', at: s?.sprint, minutes: 60 },
    { label: 'Classificação', at: s?.qualifying, minutes: 60 },
    { label: 'Corrida', at: race.raceStart, minutes: 180 }, // o mesmo prazo de findNextRace
  ]
    .filter((x): x is Session => Boolean(x.at))
    .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
}

const startOf = (s: Session) => new Date(s.at).getTime()
const endOf = (s: Session) => startOf(s) + s.minutes * 60 * 1000

// Dia no calendário de Brasília (UTC-3, sem horário de verão), contado a partir de 1/1/1970.
// Aquele dia foi uma quinta: por isso todo múltiplo de 7 também é.
const dayOf = (ms: number) => Math.floor((ms - 3 * HOUR) / DAY)
const thursdayOf = (day: number) => day - (day % 7)
const midnight = (day: number) => day * DAY + 3 * HOUR

export type Weekend<R> = {
  race: R
  phase: 'before' | 'after' // antes do fim da corrida, ou depois dele
  sessions: (Session & { state: 'done' | 'live' | 'next' | 'later' })[]
  endsAt: number // quando a home volta ao normal
  changesIn: number // daqui a quantos ms o que está na tela fica velho
}

// Vai da quinta antes da corrida até a quarta seguinte. Fora disso, null.
// Se o primeiro treino cair antes da quinta, começa no dia dele.
export function weekendOf<R extends RaceTimes>(races: R[], now: Date): Weekend<R> | null {
  const t = now.getTime()
  const found = races
    .map((race) => {
      const sessions = sessionsOf(race)
      const thursday = thursdayOf(dayOf(new Date(race.raceStart).getTime()))
      const startsAt = midnight(Math.min(thursday, dayOf(startOf(sessions[0]))))
      return { race, sessions, startsAt, endsAt: midnight(thursday + 7) }
    })
    .filter((w) => w.startsAt <= t && t < w.endsAt)
    // Dois GPs ao mesmo tempo: vale o que está chegando.
    .sort((a, b) => b.startsAt - a.startsAt)[0]
  if (!found) return null

  const { race, sessions, endsAt } = found
  const next = sessions.find((s) => startOf(s) > t)
  const changes = [...sessions.flatMap((s) => [startOf(s), endOf(s)]), endsAt].filter((at) => at > t)
  return {
    race,
    endsAt,
    phase: t < endOf(sessions.at(-1)!) ? 'before' : 'after',
    sessions: sessions.map((s) => ({ ...s, state: endOf(s) <= t ? 'done' : startOf(s) <= t ? 'live' : s === next ? 'next' : 'later' })),
    changesIn: Math.min(...changes) - t,
  }
}
