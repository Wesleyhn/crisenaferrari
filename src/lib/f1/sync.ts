import type { CollectionSlug, Payload } from 'payload'
import {
  type ApiConstructor,
  type ApiDriver,
  type ApiRace,
  type ApiResult,
  fetchCalendar,
  fetchConstructorStandings,
  fetchDriverStandings,
  fetchResults,
  fetchSeasonResults,
  toIso,
} from './jolpica'
import { apiIdToSlug, gpNamePt, raceSlug } from './names'
import { carNumber } from './numbers'
import { fetchDriverExtras, hiResHeadshot } from './openf1'

// Robô de sincronização (um pequeno ETL):
//   Extract   → busca os dados nas APIs (jolpica.ts e openf1.ts)
//   Transform → converte para o formato das nossas tabelas (funções *Data abaixo)
//   Load      → grava no banco com "upsert": cria se não existe, atualiza se mudou.
//
// Idempotência: rodar duas vezes seguidas não duplica nada nem regrava o que não mudou.
// Quem garante é o campo `apiId` (único no banco) + a comparação antes de gravar.

type F1Collection = 'teams' | 'drivers' | 'races' | 'results' | 'driver-standings' | 'team-standings'
type Doc = { id: number; apiId: string } & Record<string, unknown>
type Data = Record<string, unknown>

export type SyncOptions = {
  season?: number | 'current'
  // full: baixa os resultados de todos os GPs já disputados (carga inicial).
  // Sem full: só os GPs recentes ou ainda sem resultado (uso diário).
  full?: boolean
  now?: Date
}

export type SyncReport = {
  season: number
  created: Partial<Record<F1Collection, number>>
  updated: Partial<Record<F1Collection, number>>
  unchanged: number
  racesChecked: string[] // GPs cujos resultados foram consultados nesta rodada
  ms: number
}

// GPs que terminaram há menos de N dias são consultados de novo, porque
// a FIA às vezes muda o resultado depois (punições, desclassificações).
const RECHECK_DAYS = 4

export async function syncF1(payload: Payload, options: SyncOptions = {}): Promise<SyncReport> {
  const started = Date.now()
  const now = options.now ?? new Date()
  const report: SyncReport = { season: 0, created: {}, updated: {}, unchanged: 0, racesChecked: [], ms: 0 }

  // ---------- Memória do que já está no banco: apiId → registro ----------
  const cache = new Map<F1Collection, Map<string, Doc>>()

  async function load(collection: F1Collection) {
    const { docs } = await payload.find({
      collection: collection as CollectionSlug,
      pagination: false, // tudo de uma vez: são poucas centenas de linhas
      depth: 0, // relações vêm só como id, que é o que comparamos
    })
    cache.set(collection, new Map((docs as unknown as Doc[]).map((doc) => [doc.apiId, doc])))
  }

  async function upsert(collection: F1Collection, apiId: string, data: Data): Promise<number> {
    const existing = cache.get(collection)!.get(apiId)

    if (!existing) {
      const doc = (await payload.create({
        collection: collection as CollectionSlug,
        data: { apiId, ...data } as never,
        depth: 0,
      })) as unknown as Doc
      cache.get(collection)!.set(apiId, doc)
      report.created[collection] = (report.created[collection] ?? 0) + 1
      return doc.id
    }

    if (sameData(existing, data)) {
      report.unchanged++
      return existing.id
    }

    const doc = (await payload.update({
      collection: collection as CollectionSlug,
      id: existing.id,
      data: data as never,
      depth: 0,
    })) as unknown as Doc
    cache.get(collection)!.set(apiId, doc)
    report.updated[collection] = (report.updated[collection] ?? 0) + 1
    return doc.id
  }

  // ---------- 1. Calendário ----------
  const calendar = await fetchCalendar(options.season ?? 'current')
  if (calendar.length === 0) throw new Error(`Nenhum GP encontrado para a temporada ${options.season}`)
  const season = Number(calendar[0].season)
  report.season = season

  await Promise.all(
    (['teams', 'drivers', 'races', 'results', 'driver-standings', 'team-standings'] as const).map(load),
  )

  const raceIds = new Map<number, number>() // etapa → id do GP no banco
  for (const race of calendar) {
    raceIds.set(Number(race.round), await upsert('races', raceApiId(race), raceData(race)))
  }

  // ---------- 2. Resultados ----------
  const upsertResults = async (round: number, type: 'race' | 'sprint', results: ApiResult[]) => {
    for (const result of results) {
      const teamId = await upsert('teams', result.Constructor.constructorId, teamData(result.Constructor))
      const driverId = await upsert('drivers', result.Driver.driverId, driverData(result.Driver, season))
      await upsert('results', `${season}-${round}-${type}-${result.Driver.driverId}`, {
        race: raceIds.get(round),
        driver: driverId,
        team: teamId,
        type,
        position: toNumber(result.position),
        positionText: result.positionText,
        points: Number(result.points),
        grid: toNumber(result.grid),
        laps: toNumber(result.laps),
        status: result.status ?? null,
        time: result.Time?.time ?? null,
        fastestLapRank: toNumber(result.FastestLap?.rank),
        fastestLapTime: result.FastestLap?.Time?.time ?? null,
      })
    }
  }

  // Anota no GP quando os resultados foram baixados. Na carga completa só anota
  // GPs que ainda não tinham data, para uma segunda rodada não regravar os 23.
  const markSynced = async (race: ApiRace, onlyIfMissing = false) => {
    report.racesChecked.push(gpNamePt(race.raceName))
    const stored = cache.get('races')!.get(raceApiId(race))
    if (onlyIfMissing && stored?.resultsSyncedAt) return
    await upsert('races', raceApiId(race), { ...raceData(race), resultsSyncedAt: now.toISOString() })
  }

  if (options.full) {
    // Carga inicial: poucas chamadas grandes em vez de duas por GP.
    const [races, sprints] = await Promise.all([
      fetchSeasonResults(season, 'race'),
      fetchSeasonResults(season, 'sprint'),
    ])
    for (const race of calendar) {
      const round = Number(race.round)
      const raceResults = races.get(round) ?? []
      if (raceResults.length === 0) continue
      await upsertResults(round, 'race', raceResults)
      await upsertResults(round, 'sprint', sprints.get(round) ?? [])
      await markSynced(race, true)
    }
  } else {
    for (const race of calendar) {
      if (!needsResults(race, cache.get('races')!.get(raceApiId(race)), now)) continue
      const round = Number(race.round)
      const raceResults = await fetchResults(season, round, 'race')
      if (raceResults.length === 0) continue // a API ainda não publicou
      await upsertResults(round, 'race', raceResults)
      if (race.Sprint) await upsertResults(round, 'sprint', await fetchResults(season, round, 'sprint'))
      await markSynced(race)
    }
  }

  // ---------- 3. Classificação do campeonato (+ equipe atual, foto e cor) ----------
  const [driverStandings, teamStandings, extras] = await Promise.all([
    fetchDriverStandings(season),
    fetchConstructorStandings(season),
    fetchDriverExtras(),
  ])

  const teamColors = new Map<string, string>() // constructorId → cor

  if (driverStandings) {
    const afterRound = Number(driverStandings.round)
    for (const [i, standing] of driverStandings.DriverStandings.entries()) {
      // A equipe atual é a última da lista (piloto que trocou de equipe no meio do ano tem duas).
      const constructor = standing.Constructors.at(-1)
      const teamId = constructor ? await upsert('teams', constructor.constructorId, teamData(constructor)) : null
      const extra = standing.Driver.code ? extras.get(standing.Driver.code) : undefined
      if (constructor && extra?.team_colour) teamColors.set(constructor.constructorId, extra.team_colour)

      const driverId = await upsert('drivers', standing.Driver.driverId, {
        ...driverData(standing.Driver, season),
        team: teamId,
        ...(extra?.headshot_url && { headshotUrl: hiResHeadshot(extra.headshot_url) }),
      })
      await upsert('driver-standings', `${season}-${standing.Driver.driverId}`, {
        season,
        afterRound,
        position: toNumber(standing.position) ?? i + 1,
        points: Number(standing.points),
        wins: Number(standing.wins),
        driver: driverId,
        team: teamId,
      })
    }
  }

  if (teamStandings) {
    const afterRound = Number(teamStandings.round)
    for (const [i, standing] of teamStandings.ConstructorStandings.entries()) {
      const id = standing.Constructor.constructorId
      const color = teamColors.get(id)
      const teamId = await upsert('teams', id, { ...teamData(standing.Constructor), ...(color && { color }) })
      await upsert('team-standings', `${season}-${id}`, {
        season,
        afterRound,
        position: toNumber(standing.position) ?? i + 1,
        points: Number(standing.points),
        wins: Number(standing.wins),
        team: teamId,
      })
    }
  }

  report.ms = Date.now() - started
  return report
}

// ---------- Transform: JSON da API → linhas das nossas tabelas ----------

export const raceApiId = (race: ApiRace) => `${race.season}-${race.round}`

export function raceData(race: ApiRace): Data {
  const season = Number(race.season)
  const name = gpNamePt(race.raceName)
  return {
    slug: raceSlug(season, name),
    season,
    round: Number(race.round),
    name,
    apiName: race.raceName,
    circuitName: race.Circuit.circuitName,
    locality: race.Circuit.Location.locality,
    country: race.Circuit.Location.country,
    hasSprint: Boolean(race.Sprint),
    raceStart: toIso({ date: race.date, time: race.time }),
    sessions: {
      fp1: toIso(race.FirstPractice),
      fp2: toIso(race.SecondPractice),
      fp3: toIso(race.ThirdPractice),
      sprintQualifying: toIso(race.SprintQualifying),
      sprint: toIso(race.Sprint),
      qualifying: toIso(race.Qualifying),
    },
  }
}

const teamData = (team: ApiConstructor): Data => ({
  slug: apiIdToSlug(team.constructorId),
  name: team.name.replace(/ F1 Team$/, ''), // "Haas F1 Team" → "Haas"
  nationality: team.nationality ?? null,
})

const driverData = (driver: ApiDriver, season: number): Data => ({
  slug: apiIdToSlug(driver.driverId),
  fullName: `${driver.givenName} ${driver.familyName}`,
  firstName: driver.givenName,
  lastName: driver.familyName,
  code: driver.code ?? null,
  number: carNumber(driver.driverId, season, toNumber(driver.permanentNumber)),
  nationality: driver.nationality ?? null,
  // Só a data, ao meio-dia UTC, para o fuso horário não mudar o dia.
  dateOfBirth: driver.dateOfBirth ? `${driver.dateOfBirth}T12:00:00.000Z` : null,
})

// Precisa buscar resultado deste GP? Só se já largou e (ainda não tem resultado ou é recente).
function needsResults(race: ApiRace, stored: Doc | undefined, now: Date) {
  const start = new Date(toIso({ date: race.date, time: race.time })!)
  if (start > now) return false
  if (!stored?.resultsSyncedAt) return true
  return now.getTime() - start.getTime() < RECHECK_DAYS * 24 * 60 * 60 * 1000
}

const toNumber = (value?: string | null) => {
  if (value === undefined || value === null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

// Compara só os campos que vamos gravar. null e undefined contam como iguais,
// e datas são comparadas pelo instante (o banco pode devolver outro formato).
function sameData(existing: Record<string, unknown>, data: Data): boolean {
  return Object.entries(data).every(([key, value]) => sameValue(existing[key], value))
}

function sameValue(a: unknown, b: unknown): boolean {
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true
  if (typeof a === 'string' && typeof b === 'string' && isIsoDate(a) && isIsoDate(b)) {
    return new Date(a).getTime() === new Date(b).getTime()
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return Object.entries(b).every(([key, value]) => sameValue((a as Data)[key], value))
  }
  return a === b
}

const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}T/.test(value)
