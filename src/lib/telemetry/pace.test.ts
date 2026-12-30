import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildPace, cleanLaps, comparePace, describePace, gaps, neutralPeriods, orderChanged, stintsOf, type PaceLap } from './pace.ts'

const T0 = Date.parse('2026-07-26T13:00:00Z')
const iso = (ms: number) => new Date(T0 + ms).toISOString()

// Uma corrida inventada: `time(n)` dá o tempo da volta, em milésimos.
function race(total: number, time: (n: number) => number, outs: number[] = [], delay = 0) {
  let clock = delay
  return Array.from({ length: total }, (_, i) => {
    const n = i + 1
    const lap = { lap_number: n, date_start: iso(clock), lap_duration: time(n) / 1000, is_pit_out_lap: outs.includes(n) }
    clock += time(n)
    return lap
  })
}
const stint = (lap_start: number, lap_end: number, compound: string, tyre_age_at_start = 0) => ({ lap_start, lap_end, compound, tyre_age_at_start })
const simple = (total: number, time: number, delay = 0): PaceLap[] => buildPace(race(total, () => time, [], delay), [stint(1, total, 'HARD')], [], T0)

test('pneus: a troca vale na saída dos boxes, mesmo com o trecho uma volta adiantado', () => {
  const laps = buildPace(race(20, () => 90_000, [11]), [stint(1, 9, 'MEDIUM', 3), stint(10, 20, 'HARD')], [], T0)
  assert.deepEqual(stintsOf(laps).map((s) => [s.tyre, s.from, s.to, s.age]), [['M', 1, 10, 3], ['H', 11, 20, 0]])
  assert.equal(laps[9].in, 1)
  assert.equal(laps[10].out, 1)
  assert.equal(laps[19].age, 9)
})

test('voltas limpas: sem largada, boxes, safety car nem volta com problema', () => {
  const time = (n: number) => (n === 15 ? 99_000 : 90_000)
  const neutral = [{ from: T0 + 5 * 90_000 + 1000, to: T0 + 6 * 90_000 + 1000 }] // pega as voltas 6 e 7
  const laps = buildPace(race(20, time, [11]), [stint(1, 10, 'SOFT'), stint(11, 20, 'HARD')], neutral, T0)
  assert.deepEqual(cleanLaps(laps).map((l) => l.n), [2, 3, 4, 5, 8, 9, 12, 13, 14, 16, 17, 18, 19, 20])
})

test('voltas limpas: a chuva muda o ritmo, e as voltas molhadas continuam valendo', () => {
  const laps = buildPace(race(30, (n) => (n < 16 ? 90_000 : 105_000), [16]), [stint(1, 15, 'SOFT'), stint(16, 30, 'INTERMEDIATE')], [], T0)
  assert.equal(cleanLaps(laps).length, 27) // fora: a largada, a entrada e a saída dos boxes
})

test('períodos neutralizados: safety car, bandeira vermelha só no texto e final sem aviso', () => {
  const m = (min: number, message: string, flag: string | null = null) => ({ date: iso(min * 60_000), category: 'Other', flag, message })
  const at = (min: number) => T0 + min * 60_000
  assert.deepEqual(
    neutralPeriods([m(0, 'GREEN LIGHT - PIT EXIT OPEN', 'GREEN'), m(5, 'SAFETY CAR DEPLOYED'), m(6, 'RED FLAG - RACE SUSPENDED'), m(40, 'STANDING START'), m(43, 'STANDING START'), m(60, 'VSC DEPLOYED'), m(62, 'VSC ENDING'), m(90, 'CHEQUERED FLAG', 'CHEQUERED')]),
    [{ from: at(5), to: at(40) }, { from: at(60), to: at(62) }],
  )
  assert.deepEqual(neutralPeriods([m(5, 'SAFETY CAR DEPLOYED')]), [{ from: at(5), to: Infinity }])
})

test('ritmo e distância, em qualquer ordem', () => {
  const [fast, slow] = [simple(20, 90_000), simple(20, 90_180, 500)]
  assert.deepEqual(comparePace(fast, slow), { diff: -180, laps: 19 })
  assert.deepEqual(comparePace(slow, fast), { diff: 180, laps: 19 })
  assert.deepEqual(gaps(fast, slow).at(-1), { n: 20, gap: 500 + 20 * 180 })
  assert.equal(comparePace(simple(4, 90_000), slow), null)
})

test('a frase', () => {
  const lec = { name: 'Leclerc', laps: simple(20, 90_000), position: 2 }
  const ham = { name: 'Hamilton', laps: simple(20, 90_180, 500), position: 5 }
  const text = 'Leclerc teve o melhor ritmo: 0,18 segundo mais rápido por volta, e chegou na frente, em 2º.'
  assert.equal(describePace(lec, ham), text)
  assert.equal(describePace(ham, lec), text)
  assert.equal(
    describePace({ ...lec, laps: simple(20, 90_000, 30_000), position: 5 }, { ...ham, position: 3 }),
    'Leclerc teve o melhor ritmo: 0,18 segundo mais rápido por volta. Mesmo assim, Hamilton chegou na frente, em 3º.',
  )
  assert.equal(
    describePace(lec, { name: 'Hamilton', laps: simple(7, 90_180), position: null, status: 'dnf' }),
    'Leclerc teve o melhor ritmo: 0,18 segundo mais rápido por volta. Hamilton abandonou na volta 7.',
  )
  assert.match(describePace(lec, { ...ham, laps: simple(20, 90_010, 5000) }), /^Leclerc e Hamilton tiveram praticamente o mesmo ritmo\. Leclerc chegou na frente, em 2º\.$/)
})

test('punição de tempo: a frase segue o resultado oficial e avisa', () => {
  const lec = { name: 'Leclerc', laps: simple(20, 90_100, 1000), position: 4 }
  const ham = { name: 'Hamilton', laps: simple(20, 90_000), position: 5 }
  assert.equal(orderChanged(lec, ham), true)
  assert.match(describePace(lec, ham), /Mesmo assim, Leclerc ficou na frente no resultado oficial, em 4º\.$/)
  assert.equal(orderChanged({ ...lec, position: 6 }, ham), false)
})
