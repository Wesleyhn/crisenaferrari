// Cadastra o calendário da F1 de 2027 antes de a API do robô (Jolpica) publicar a temporada:
//   npm run f1:calendario            → só mostra o que cadastraria, sem gravar nada
//   npm run f1:calendario -- gravar  → grava no banco
//
// GP que já existe (mesmo apiId, "2027-1") nunca é alterado aqui. Quando a Jolpica publicar
// 2027, o robô diário encontra as mesmas linhas pelo apiId e passa a mantê-las atualizadas.
// Por isso os nomes seguem os da Jolpica ("Brazilian", "Mexico City") e a conversão é a do
// próprio robô (raceData): assim os endereços das páginas continuam os mesmos.
//
// Datas e horários: páginas oficiais em https://www.formula1.com/en/racing/2027 (dez/2026), em UTC.
import config from '@payload-config'
import { getPayload } from 'payload'
import { formatDayLong, formatTime } from '../lib/f1/format'
import type { ApiRace } from '../lib/f1/jolpica'
import { raceApiId, raceData } from '../lib/f1/sync'

const SEASON = 2027

type Gp = {
  gp: string
  circuit: string
  locality: string
  country: string
  fp1: string
  fp2?: string
  fp3?: string
  sprintQualifying?: string
  sprint?: string
  qualifying: string
  race: string
}

// Em ordem de data: a posição na lista é o número da etapa.
const GPS: Gp[] = [
  {
    gp: 'Bahrain', circuit: 'Bahrain International Circuit', locality: 'Sakhir', country: 'Bahrain',
    fp1: '2027-03-12T11:30Z', sprintQualifying: '2027-03-12T15:30Z', sprint: '2027-03-13T12:00Z', qualifying: '2027-03-13T16:00Z', race: '2027-03-14T15:00Z',
  },
  {
    gp: 'Saudi Arabian', circuit: 'Jeddah Corniche Circuit', locality: 'Jeddah', country: 'Saudi Arabia',
    fp1: '2027-03-19T13:30Z', fp2: '2027-03-19T17:00Z', fp3: '2027-03-20T13:30Z', qualifying: '2027-03-20T17:00Z', race: '2027-03-21T18:00Z',
  },
  {
    gp: 'Australian', circuit: 'Albert Park Grand Prix Circuit', locality: 'Melbourne', country: 'Australia',
    fp1: '2027-04-02T01:30Z', sprintQualifying: '2027-04-02T05:30Z', sprint: '2027-04-03T01:00Z', qualifying: '2027-04-03T05:00Z', race: '2027-04-04T05:00Z',
  },
  {
    gp: 'Japanese', circuit: 'Suzuka Circuit', locality: 'Suzuka', country: 'Japan',
    fp1: '2027-04-09T02:30Z', sprintQualifying: '2027-04-09T06:30Z', sprint: '2027-04-10T02:00Z', qualifying: '2027-04-10T06:00Z', race: '2027-04-11T06:00Z',
  },
  {
    gp: 'Chinese', circuit: 'Shanghai International Circuit', locality: 'Shanghai', country: 'China',
    fp1: '2027-04-16T05:30Z', fp2: '2027-04-16T09:00Z', fp3: '2027-04-17T04:30Z', qualifying: '2027-04-17T08:00Z', race: '2027-04-18T07:00Z',
  },
  {
    gp: 'Miami', circuit: 'Miami International Autodrome', locality: 'Miami', country: 'USA',
    fp1: '2027-04-30T17:30Z', fp2: '2027-04-30T21:00Z', fp3: '2027-05-01T16:30Z', qualifying: '2027-05-01T20:00Z', race: '2027-05-02T20:00Z',
  },
  {
    gp: 'Canadian', circuit: 'Circuit Gilles Villeneuve', locality: 'Montreal', country: 'Canada',
    fp1: '2027-05-21T16:30Z', sprintQualifying: '2027-05-21T20:30Z', sprint: '2027-05-22T16:00Z', qualifying: '2027-05-22T20:00Z', race: '2027-05-23T19:00Z',
  },
  {
    gp: 'Monaco', circuit: 'Circuit de Monaco', locality: 'Monte Carlo', country: 'Monaco',
    fp1: '2027-06-04T10:30Z', sprintQualifying: '2027-06-04T14:30Z', sprint: '2027-06-05T10:00Z', qualifying: '2027-06-05T14:00Z', race: '2027-06-06T13:00Z',
  },
  {
    gp: 'Portuguese', circuit: 'Autódromo Internacional do Algarve', locality: 'Portimão', country: 'Portugal',
    fp1: '2027-06-18T12:30Z', fp2: '2027-06-18T16:00Z', fp3: '2027-06-19T11:30Z', qualifying: '2027-06-19T15:00Z', race: '2027-06-20T14:00Z',
  },
  {
    gp: 'British', circuit: 'Silverstone Circuit', locality: 'Silverstone', country: 'UK',
    fp1: '2027-07-02T11:30Z', sprintQualifying: '2027-07-02T15:30Z', sprint: '2027-07-03T11:00Z', qualifying: '2027-07-03T15:00Z', race: '2027-07-04T14:00Z',
  },
  {
    gp: 'Austrian', circuit: 'Red Bull Ring', locality: 'Spielberg', country: 'Austria',
    fp1: '2027-07-09T11:30Z', fp2: '2027-07-09T15:00Z', fp3: '2027-07-10T10:30Z', qualifying: '2027-07-10T14:00Z', race: '2027-07-11T13:00Z',
  },
  {
    gp: 'Belgian', circuit: 'Circuit de Spa-Francorchamps', locality: 'Spa', country: 'Belgium',
    fp1: '2027-07-23T11:30Z', fp2: '2027-07-23T15:00Z', fp3: '2027-07-24T10:30Z', qualifying: '2027-07-24T14:00Z', race: '2027-07-25T13:00Z',
  },
  {
    gp: 'Hungarian', circuit: 'Hungaroring', locality: 'Budapest', country: 'Hungary',
    fp1: '2027-07-30T11:30Z', fp2: '2027-07-30T15:00Z', fp3: '2027-07-31T10:30Z', qualifying: '2027-07-31T14:00Z', race: '2027-08-01T13:00Z',
  },
  {
    gp: 'Italian', circuit: 'Autodromo Nazionale di Monza', locality: 'Monza', country: 'Italy',
    fp1: '2027-09-03T10:30Z', sprintQualifying: '2027-09-03T14:30Z', sprint: '2027-09-04T10:00Z', qualifying: '2027-09-04T14:00Z', race: '2027-09-05T13:00Z',
  },
  {
    gp: 'Spanish', circuit: 'Madring', locality: 'Madrid', country: 'Spain',
    fp1: '2027-09-10T11:30Z', fp2: '2027-09-10T15:00Z', fp3: '2027-09-11T10:30Z', qualifying: '2027-09-11T14:00Z', race: '2027-09-12T13:00Z',
  },
  {
    gp: 'Azerbaijan', circuit: 'Baku City Circuit', locality: 'Baku', country: 'Azerbaijan',
    fp1: '2027-09-24T08:30Z', fp2: '2027-09-24T12:00Z', fp3: '2027-09-25T08:30Z', qualifying: '2027-09-25T12:00Z', race: '2027-09-26T11:00Z',
  },
  {
    gp: 'Turkish', circuit: 'Istanbul Park', locality: 'Istanbul', country: 'Turkey',
    fp1: '2027-10-01T10:30Z', fp2: '2027-10-01T14:00Z', fp3: '2027-10-02T09:30Z', qualifying: '2027-10-02T13:00Z', race: '2027-10-03T12:00Z',
  },
  {
    gp: 'Singapore', circuit: 'Marina Bay Street Circuit', locality: 'Marina Bay', country: 'Singapore',
    fp1: '2027-10-08T09:30Z', fp2: '2027-10-08T13:00Z', fp3: '2027-10-09T09:30Z', qualifying: '2027-10-09T13:00Z', race: '2027-10-10T12:00Z',
  },
  {
    gp: 'United States', circuit: 'Circuit of the Americas', locality: 'Austin', country: 'USA',
    fp1: '2027-10-22T17:30Z', fp2: '2027-10-22T21:00Z', fp3: '2027-10-23T17:30Z', qualifying: '2027-10-23T21:00Z', race: '2027-10-24T20:00Z',
  },
  {
    gp: 'Mexico City', circuit: 'Autódromo Hermanos Rodríguez', locality: 'Mexico City', country: 'Mexico',
    fp1: '2027-10-29T17:30Z', fp2: '2027-10-29T21:00Z', fp3: '2027-10-30T17:30Z', qualifying: '2027-10-30T21:00Z', race: '2027-10-31T20:00Z',
  },
  {
    gp: 'Brazilian', circuit: 'Autódromo José Carlos Pace', locality: 'São Paulo', country: 'Brazil',
    fp1: '2027-11-05T14:30Z', sprintQualifying: '2027-11-05T18:30Z', sprint: '2027-11-06T14:00Z', qualifying: '2027-11-06T18:00Z', race: '2027-11-07T17:00Z',
  },
  {
    gp: 'Las Vegas', circuit: 'Las Vegas Strip Street Circuit', locality: 'Las Vegas', country: 'USA',
    fp1: '2027-11-19T00:30Z', fp2: '2027-11-19T04:00Z', fp3: '2027-11-20T00:30Z', qualifying: '2027-11-20T04:00Z', race: '2027-11-21T04:00Z',
  },
  {
    gp: 'Qatar', circuit: 'Lusail International Circuit', locality: 'Lusail', country: 'Qatar',
    fp1: '2027-12-03T13:30Z', sprintQualifying: '2027-12-03T17:30Z', sprint: '2027-12-04T14:00Z', qualifying: '2027-12-04T18:00Z', race: '2027-12-05T16:00Z',
  },
  {
    gp: 'Abu Dhabi', circuit: 'Yas Marina Circuit', locality: 'Abu Dhabi', country: 'UAE',
    fp1: '2027-12-10T09:30Z', sprintQualifying: '2027-12-10T13:30Z', sprint: '2027-12-11T10:00Z', qualifying: '2027-12-11T14:00Z', race: '2027-12-12T13:00Z',
  },
]

// "2027-03-14T15:00Z" → { date: "2027-03-14", time: "15:00:00Z" }, como a API manda.
const split = (utc: string) => ({ date: utc.slice(0, 10), time: `${utc.slice(11, 16)}:00Z` })
const optional = (utc?: string) => (utc ? split(utc) : undefined)

const toApiRace = (g: Gp, index: number): ApiRace => ({
  season: String(SEASON),
  round: String(index + 1),
  raceName: `${g.gp} Grand Prix`,
  ...split(g.race),
  Circuit: { circuitId: '', circuitName: g.circuit, Location: { locality: g.locality, country: g.country } },
  FirstPractice: split(g.fp1),
  SecondPractice: optional(g.fp2),
  ThirdPractice: optional(g.fp3),
  SprintQualifying: optional(g.sprintQualifying),
  Sprint: optional(g.sprint),
  Qualifying: split(g.qualifying),
})

const save = process.argv.includes('gravar')
const payload = await getPayload({ config })

const { docs } = await payload.find({
  collection: 'races',
  where: { season: { equals: SEASON } },
  pagination: false,
  depth: 0,
})
const existing = new Set(docs.map((race) => race.apiId))

for (const race of GPS.map(toApiRace)) {
  const apiId = raceApiId(race)
  const data = raceData(race)
  const start = String(data.raceStart)
  const label = `${apiId} ${data.name}${data.hasSprint ? ' [sprint]' : ''}: ${formatDayLong(start)}, ${formatTime(start)} (${data.slug})`
  if (existing.has(apiId)) {
    console.log(`já existe  ${label}`)
    continue
  }
  if (save) await payload.create({ collection: 'races', data: { apiId, ...data } as never, depth: 0 })
  console.log(`${save ? 'gravado   ' : 'gravaria  '} ${label}`)
}
if (!save) console.log('\nNada foi gravado. Para gravar: npm run f1:calendario -- gravar')
process.exit(0)
