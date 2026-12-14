import type { Payload } from 'payload'
import { type OwResult, fetchEvent, fetchSeasonEvents, fetchSessionResults, findRaceSession } from './openwec'

// Robô do WEC: preenche a aba "Resultado" das etapas cadastradas no painel
// com os dados da OpenWEC. O calendário e os carros continuam sendo cadastrados
// pelos ADMs (a OpenWEC só tem a etapa depois que ela acontece).
//
// Regras de convivência com o painel:
//   - Etapa e OpenWEC se encontram pela temporada + número da etapa.
//   - Se um ADM preencheu ou corrigiu o resultado à mão, o robô não mexe mais
//     (campo resultsSource = 'manual', marcado pelo hook em WecEvents.ts).
//   - Resultado recente é consultado de novo por alguns dias (punições mudam a ordem).

export const ROBOT_CONTEXT = 'wecRobot'

type CarClass = 'hypercar' | 'lmgt3'
const CLASSES: Record<string, CarClass> = { HYPERCAR: 'hypercar', LMGT3: 'lmgt3' }
const PODIUM = 3
// A corrida mais longa tem 24h; a OpenWEC atualiza depois do fim de semana.
const RACE_HOURS = 24
const RECHECK_DAYS = 5

export type ResultRowData = {
  carClass: CarClass
  position: number | null
  car: number | null
  entrant: string | null
  note: string | null
}

type RowLike = { carClass?: string | null; position?: number | null; car?: number | { id: number } | null; entrant?: string | null; note?: string | null }

type StoredEvent = {
  id: number
  title?: string | null
  season: number
  round: number
  raceStart: string
  resultsSource?: 'openwec' | 'manual' | null
  results?: RowLike[] | null
}

export type WecSyncOptions = { season?: number; now?: Date; dryRun?: boolean }

export type WecSyncReport = {
  season: number
  updated: string[] // etapas que ganharam ou mudaram de resultado
  carsCreated: string[] // carros da Ferrari que o robô cadastrou sozinho
  unchanged: string[]
  skipped: { event: string; reason: string }[]
  preview?: Record<string, ResultRowData[]> // só no dryRun: o que seria gravado
  ms: number
}

const entrantText = (r: OwResult) => {
  const name = `#${r.car_number} ${r.team ?? r.vehicle ?? ''}`.trim()
  return isFerrari(r) && r.vehicle && !/ferrari/i.test(name) ? `${name} · ${r.vehicle}` : name
}

const isFerrari = (r: OwResult) => /ferrari/i.test(`${r.vehicle ?? ''} ${r.team ?? ''}`)

// Transforma o resultado bruto da OpenWEC nas linhas da aba Resultado:
// pódio de cada classe + todos os carros da Ferrari, com a posição DENTRO da classe.
export function buildResultRows(results: OwResult[], carsByNumber: Map<string, number>): ResultRowData[] {
  // A OpenWEC avisa que às vezes repete a mesma linha: fica só a primeira de cada carro.
  const seen = new Set<string>()
  const unique = results.filter((r) => {
    const key = `${r.car_class}#${r.car_number}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  const rows: ResultRowData[] = []
  for (const [owClass, carClass] of Object.entries(CLASSES)) {
    const inClass = unique
      .filter((r) => r.car_class === owClass)
      .sort((a, b) => (a.position ?? 999) - (b.position ?? 999))

    inClass.forEach((r, index) => {
      const classPosition = index + 1
      const classified = r.status === 'Classified'
      if (classPosition > PODIUM && !isFerrari(r)) return

      const carId = isFerrari(r) ? (carsByNumber.get(r.car_number) ?? null) : null
      rows.push({
        carClass,
        position: classified ? classPosition : null,
        car: carId,
        // Carro sem cadastro no painel aparece como texto ("#7 Toyota Racing").
        // Ferrari de equipe cliente leva o modelo junto, para o site reconhecer e destacar.
        entrant: carId ? null : entrantText(r),
        note: classified ? null : r.status === 'Retired' ? 'Abandonou' : (r.status ?? null),
      })
    })
  }
  return rows
}

// "Nyck DE" + "VRIES" → "Nyck De Vries": a cronometragem manda sobrenomes em MAIÚSCULAS.
const tidyName = (first: string, last: string) =>
  `${first} ${last}`
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length > 1 && word === word.toUpperCase() ? word[0] + word.slice(1).toLowerCase() : word))
    .join(' ')

// Carros novos para a coleção Carros: só as Ferraris da Hypercar (os protagonistas).
// As LMGT3 de clientes mudam muito (em Le Mans entram equipes que não correm o ano todo),
// então ficam como texto no resultado, a não ser que um ADM cadastre.
// Carro que já existe nunca é alterado: o que o ADM escreveu vale.
export function newFerrariCars(results: OwResult[], season: number, carsByNumber: Map<string, number>) {
  const seen = new Set<string>()
  return results
    .filter((r) => r.car_class === 'HYPERCAR' && isFerrari(r) && r.drivers.length > 0)
    .filter((r) => !carsByNumber.has(r.car_number) && !seen.has(r.car_number) && seen.add(r.car_number))
    .map((r) => ({
      season,
      number: r.car_number,
      carClass: 'hypercar' as const,
      team: r.team ?? 'Ferrari',
      model: (r.vehicle ?? 'Ferrari').replace(/^Ferrari\s+/i, ''),
      // Equipe com "Ferrari" no nome é a de fábrica (Ferrari AF Corse); as outras são clientes.
      factory: /ferrari/i.test(r.team ?? ''),
      drivers: r.drivers.slice(0, 4).map((d) => ({ name: tidyName(d.first_name, d.last_name) })),
    }))
}

// Busca o resultado da corrida de uma etapa na OpenWEC (null = ainda não tem).
export async function fetchRaceResults(season: number, round: number) {
  const owEvent = (await fetchSeasonEvents(season)).find((e) => e.round === round)
  if (!owEvent) return null
  const detail = await fetchEvent(owEvent.id)
  const race = detail && findRaceSession(detail.sessions)
  if (!race) return null
  const results = await fetchSessionResults(race.id)
  return results.length > 0 ? { owEvent, race, results } : null
}

export async function syncWec(payload: Payload, options: WecSyncOptions = {}): Promise<WecSyncReport> {
  const started = Date.now()
  const now = options.now ?? new Date()
  const season = options.season ?? now.getUTCFullYear()
  const report: WecSyncReport = { season, updated: [], carsCreated: [], unchanged: [], skipped: [], ms: 0 }
  if (options.dryRun) report.preview = {}

  const [{ docs: events }, { docs: cars }] = await Promise.all([
    payload.find({ collection: 'wec-events', where: { season: { equals: season } }, pagination: false, depth: 0 }),
    payload.find({ collection: 'wec-cars', where: { season: { equals: season } }, pagination: false, depth: 0 }),
  ])
  const carsByNumber = new Map(cars.map((car) => [String(car.number).replace('#', '').trim(), car.id]))

  // Uma chamada só para a lista de etapas da temporada na OpenWEC.
  const owEvents = await fetchSeasonEvents(season)

  for (const event of events as unknown as StoredEvent[]) {
    const label = event.title ?? `Etapa ${event.round}`
    const raceEnd = new Date(event.raceStart).getTime() + RACE_HOURS * 3600_000

    if (raceEnd > now.getTime()) continue // ainda não aconteceu
    if (event.resultsSource === 'manual') {
      report.skipped.push({ event: label, reason: 'resultado preenchido à mão no painel' })
      continue
    }
    const hasResults = (event.results?.length ?? 0) > 0
    const recent = now.getTime() - raceEnd < RECHECK_DAYS * 86_400_000
    if (hasResults && !recent) continue // resultado já gravado e estabilizado

    const owEvent = owEvents.find((e) => e.round === event.round)
    if (!owEvent) {
      report.skipped.push({ event: label, reason: 'a OpenWEC ainda não tem esta etapa' })
      continue
    }
    const detail = await fetchEvent(owEvent.id)
    const race = detail && findRaceSession(detail.sessions)
    const results = race ? await fetchSessionResults(race.id) : []
    if (results.length === 0) {
      report.skipped.push({ event: label, reason: 'a OpenWEC ainda não tem o resultado da corrida' })
      continue
    }

    // Ferrari da Hypercar que ainda não está em Carros: o robô cadastra com a tripulação.
    for (const car of newFerrariCars(results, season, carsByNumber)) {
      const title = `#${car.number} ${car.team}`
      if (options.dryRun) {
        report.carsCreated.push(`${title} (seria cadastrado)`)
        continue
      }
      const doc = await payload.create({ collection: 'wec-cars', data: car as never, depth: 0 })
      carsByNumber.set(car.number, doc.id)
      report.carsCreated.push(title)
    }

    const rows = buildResultRows(results, carsByNumber)
    if (sameRows(event.results ?? [], rows)) {
      report.unchanged.push(label)
      continue
    }

    if (options.dryRun) {
      report.preview![label] = rows
    } else {
      await payload.update({
        collection: 'wec-events',
        id: event.id,
        data: { results: rows, resultsSource: 'openwec' } as never,
        depth: 0,
        context: { [ROBOT_CONTEXT]: true }, // avisa o hook que quem está gravando é o robô
      })
    }
    report.updated.push(label)
  }

  report.ms = Date.now() - started
  return report
}

// Compara só o que importa (sem os ids internos de cada linha).
export const normalizeRows = (rows: RowLike[]) =>
  JSON.stringify(
    rows.map((r) => [
      r.carClass ?? null,
      r.position ?? null,
      (typeof r.car === 'object' && r.car ? r.car.id : r.car) ?? null,
      r.entrant || null,
      r.note || null,
    ]),
  )

const sameRows = (a: RowLike[], b: ResultRowData[]) => normalizeRows(a) === normalizeRows(b)
