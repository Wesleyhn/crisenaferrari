// Cadastra o calendário do WEC de 2027 de uma vez, em vez de digitar etapa por etapa no painel:
//   npm run wec:calendario            → só mostra o que cadastraria, sem gravar nada
//   npm run wec:calendario -- gravar  → grava no banco
//
// Etapa que já existe (mesma temporada e número) nunca é alterada: o que o ADM escreveu vale.
// Por isso pode rodar de novo sem medo. Mudou um horário? Corrija direto no painel.
//
// Datas e horários: páginas oficiais das corridas em https://www.fiawec.com (dez/2026).
// raceStart está em UTC (o "Z" no fim); o site converte para o horário de Brasília.
import config from '@payload-config'
import { getPayload } from 'payload'
import { formatDayLong, formatTime } from '../lib/f1/format'

const SEASON = 2027

const EVENTS = [
  { round: 1, name: '1812 km do Catar', duration: '1812 km', circuitName: 'Lusail International Circuit', locality: 'Lusail', country: 'Qatar', raceStart: '2027-03-27T10:00:00Z' },
  { round: 2, name: '6 Horas de Imola', duration: '6 horas', circuitName: 'Autódromo Enzo e Dino Ferrari', locality: 'Imola', country: 'Italy', raceStart: '2027-04-11T11:00:00Z' },
  { round: 3, name: '6 Horas de Silverstone', duration: '6 horas', circuitName: 'Silverstone Circuit', locality: 'Silverstone', country: 'UK', raceStart: '2027-04-25T11:30:00Z' },
  { round: 4, name: '6 Horas de Spa', duration: '6 horas', circuitName: 'Circuit de Spa-Francorchamps', locality: 'Stavelot', country: 'Belgium', raceStart: '2027-05-15T12:00:00Z' },
  { round: 5, name: '24 Horas de Le Mans', duration: '24 horas', circuitName: 'Circuit de la Sarthe', locality: 'Le Mans', country: 'France', raceStart: '2027-06-12T14:00:00Z' },
  { round: 6, name: '6 Horas de São Paulo', duration: '6 horas', circuitName: 'Autódromo de Interlagos', locality: 'São Paulo', country: 'Brazil', raceStart: '2027-07-11T14:30:00Z' },
  { round: 7, name: 'Lone Star Le Mans', duration: '6 horas', circuitName: 'Circuit of the Americas', locality: 'Austin', country: 'USA', raceStart: '2027-09-12T18:00:00Z' },
  // Em Fuji a largada é domingo às 11h, que no Brasil ainda é sábado às 23h.
  { round: 8, name: '6 Horas de Fuji', duration: '6 horas', circuitName: 'Fuji Speedway', locality: 'Oyama', country: 'Japan', raceStart: '2027-09-26T02:00:00Z' },
  { round: 9, name: '8 Horas do Bahrein', duration: '8 horas', circuitName: 'Bahrain International Circuit', locality: 'Sakhir', country: 'Bahrain', raceStart: '2027-11-06T11:00:00Z' },
] as const

const save = process.argv.includes('gravar')
const payload = await getPayload({ config })

const { docs } = await payload.find({
  collection: 'wec-events',
  where: { season: { equals: SEASON } },
  pagination: false,
  depth: 0,
})
const existing = new Set(docs.map((event) => event.round))

for (const event of EVENTS) {
  const label = `${event.round}ª ${event.name}: ${formatDayLong(event.raceStart)}, ${formatTime(event.raceStart)} (Brasília)`
  if (existing.has(event.round)) {
    console.log(`já existe  ${label}`)
    continue
  }
  if (save) await payload.create({ collection: 'wec-events', data: { season: SEASON, ...event }, depth: 0 })
  console.log(`${save ? 'gravada   ' : 'gravaria  '} ${label}`)
}
if (!save) console.log('\nNada foi gravado. Para gravar: npm run wec:calendario -- gravar')
process.exit(0)
