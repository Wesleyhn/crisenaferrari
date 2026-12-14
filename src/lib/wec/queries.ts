import { cache } from 'react'
import { payload } from '@/lib/payload'
import type { WecCar, WecEvent } from '@/payload-types'

// Leituras do WEC para as páginas do site. cache(): dentro de uma mesma página,
// chamar duas vezes a mesma função não vai duas vezes ao banco.

// Uma corrida de endurance dura até 24 h: a etapa só deixa de ser "a próxima" depois disso.
const RACE_LENGTH_MS = 24 * 60 * 60 * 1000

export const classLabel = (c?: string | null) => (c === 'lmgt3' ? 'LMGT3' : 'Hypercar')

// Temporada mostrada em /wec: a mais recente cadastrada no painel (ou o ano atual).
export const getWecSeason = cache(async () => {
  const { docs } = await (await payload()).find({ collection: 'wec-events', sort: '-season', limit: 1, depth: 0 })
  return docs[0]?.season ?? new Date().getFullYear()
})

export const getWecEvents = cache(async (season: number) => {
  const { docs } = await (await payload()).find({
    collection: 'wec-events',
    where: { season: { equals: season } },
    sort: 'raceStart',
    depth: 1, // traz o carro da Ferrari de cada linha do resultado
    limit: 30,
  })
  return docs
})

export const getWecCars = cache(async (season: number) => {
  const { docs } = await (await payload()).find({
    collection: 'wec-cars',
    where: { season: { equals: season } },
    sort: 'number',
    depth: 0,
    limit: 20,
  })
  return docs
})

export const getWecEventBySlug = cache(async (slug: string) => {
  const { docs } = await (await payload()).find({
    collection: 'wec-events',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

export async function getAllWecSlugs() {
  const { docs } = await (await payload()).find({ collection: 'wec-events', depth: 0, limit: 200, select: { slug: true } })
  return docs.map((d) => d.slug).filter((s): s is string => Boolean(s))
}

export const findNextWecEvent = (events: WecEvent[], now = new Date()) =>
  events.find((e) => new Date(e.raceStart).getTime() + RACE_LENGTH_MS > now.getTime()) ?? null

// --- Resultado ---------------------------------------------------------------

export type ResultRow = NonNullable<WecEvent['results']>[number]

export const asCar = (car: ResultRow['car']): WecCar | null => (car && typeof car === 'object' ? car : null)

// Nome de cada linha: o carro da Ferrari cadastrado ou o texto digitado ("#7 Toyota").
export const entrantName = (row: ResultRow) => {
  const car = asCar(row.car)
  return car ? `#${car.number} ${car.team}` : (row.entrant ?? '—')
}

// Linha da Ferrari: carro cadastrado no painel ou, se o robô não achou o cadastro,
// o nome da equipe (as equipes da Ferrari no WEC correm como "AF Corse").
export const isFerrariRow = (row: ResultRow) => Boolean(asCar(row.car)) || /ferrari|af corse/i.test(row.entrant ?? '')

const byPosition = (a: ResultRow, b: ResultRow) => (a.position ?? 999) - (b.position ?? 999)

// Resultado separado por classe, Hypercar primeiro, cada uma em ordem de posição.
export function resultsByClass(event: WecEvent) {
  const rows = event.results ?? []
  return (['hypercar', 'lmgt3'] as const)
    .map((c) => ({ carClass: c, label: classLabel(c), rows: rows.filter((r) => r.carClass === c).sort(byPosition) }))
    .filter((group) => group.rows.length > 0)
}

// Para a lista do calendário: quem venceu na Hypercar e a melhor Ferrari.
export function eventSummary(event: WecEvent) {
  const hyper = (event.results ?? []).filter((r) => r.carClass === 'hypercar').sort(byPosition)
  const winner = hyper.find((r) => r.position === 1) ?? null
  const bestFerrari = hyper.find(isFerrariRow) ?? null
  return { winner, bestFerrari, done: hyper.length > 0 }
}
