// Escreve uma agenda no formato iCalendar (.ics, RFC 5545), que iPhone, Google e Outlook leem.
// Funções puras, testadas em ics.test.ts.

export type AgendaEvent = {
  uid: string // fixo para sempre: é por ele que o celular sabe que é o MESMO evento com horário novo
  title: string
  start: string // ISO, em UTC
  minutes: number
  location?: string
  description?: string
  url?: string
  updatedAt: string
  alarmMinutes?: number // aviso antes de começar (o Google costuma ignorar)
}

// No formato, vírgula, ponto e vírgula, barra e quebra de linha têm significado próprio.
const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

// 2027-03-14T15:00:00.000Z → 20270314T150000Z. Em UTC, cada celular mostra no fuso do dono.
const utc = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '')

// Nenhuma linha pode passar de 75 bytes: a continuação começa com um espaço.
// Contamos bytes, e não letras, porque "ã" ocupa 2 e um emoji, 4 ou mais.
export function foldLine(line: string) {
  const parts: string[] = []
  let current = ''
  let size = 0
  for (const char of line) {
    const bytes = Buffer.byteLength(char)
    if (size + bytes > 75) {
      parts.push(current)
      current = ' '
      size = 1
    }
    current += char
    size += bytes
  }
  return [...parts, current].join('\r\n')
}

export function buildCalendar(name: string, events: AgendaEvent[]) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Crise na Ferrari//Agenda//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `NAME:${escapeText(name)}`,
    `X-WR-CALNAME:${escapeText(name)}`,
    'COLOR:crimson', // sugestão: nem todo aplicativo aceita
    'X-APPLE-CALENDAR-COLOR:#D91720',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
    ...events.flatMap((e) => {
      const start = new Date(e.start)
      return [
        'BEGIN:VEVENT',
        `UID:${e.uid}@crisenaferrari.com.br`,
        `DTSTAMP:${utc(new Date(e.updatedAt))}`,
        `LAST-MODIFIED:${utc(new Date(e.updatedAt))}`,
        `DTSTART:${utc(start)}`,
        `DTEND:${utc(new Date(start.getTime() + e.minutes * 60_000))}`,
        `SUMMARY:${escapeText(e.title)}`,
        ...(e.location ? [`LOCATION:${escapeText(e.location)}`] : []),
        ...(e.description ? [`DESCRIPTION:${escapeText(e.description)}`] : []),
        ...(e.url ? [`URL:${e.url}`] : []),
        'TRANSP:TRANSPARENT', // não marca a pessoa como "ocupada"
        ...(e.alarmMinutes
          ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(e.title)}`, `TRIGGER:-PT${e.alarmMinutes}M`, 'END:VALARM']
          : []),
        'END:VEVENT',
      ]
    }),
    'END:VCALENDAR',
  ]
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

// "6 horas" → 360. O Catar é por distância (1812 km), com limite de 10 horas.
export function wecMinutes(duration?: string | null) {
  const hours = duration?.match(/^(\d+)\s*h/i)?.[1]
  if (hours) return Number(hours) * 60
  return /km/i.test(duration ?? '') ? 600 : 360
}
