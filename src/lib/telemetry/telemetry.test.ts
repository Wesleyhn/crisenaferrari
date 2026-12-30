import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultDuel, describeDuel, duelPath, formatGap, formatLap, parseDuel, sectorsOf } from './duel.ts'
import { brakeZones, buildTrace, checkedTrace, POINTS, referenceSpeed, similarity, type Sample } from './trace.ts'

const lec = { name: 'Leclerc', lapTime: 82004, sector1: 26982, sector2: 27941, sector3: 27081 }
const ham = { name: 'Hamilton', lapTime: 82011, sector1: 26925, sector2: 27867, sector3: 27219 }

test('tempos em português', () => {
  assert.equal(formatLap(82004), '1:22.004')
  assert.equal(formatLap(60000), '1:00.000')
  assert.equal(formatLap(59999), '0:59.999')
  assert.equal(formatGap(-57), '0,057 s')
})

test('Monza 2026: a frase e os setores, em qualquer ordem', () => {
  const text = 'Hamilton foi melhor nos setores 1 e 2, mas Leclerc tirou tudo no setor 3 e ficou na frente por 7 milésimos.'
  assert.equal(describeDuel(lec, ham), text)
  assert.equal(describeDuel(ham, lec), text)
  assert.deepEqual(sectorsOf(lec, ham).map((s) => [s.winner, s.gap]), [['b', 57], ['b', 74], ['a', 138]])
})

test('frase: três setores, empate e setor igual', () => {
  const slow = { name: 'Lento', lapTime: 83504, sector1: 27082, sector2: 28241, sector3: 28181 }
  assert.equal(describeDuel(lec, slow), 'Leclerc foi melhor nos três setores e ficou na frente por 1,500 segundo. A maior diferença veio no setor 3.')
  assert.match(describeDuel(lec, { ...lec, name: 'Gêmeo' }), /^Empate/)
  assert.equal(describeDuel(lec, { ...lec, name: 'Quase', lapTime: 82005, sector2: 27942 }), 'Leclerc ficou na frente por 1 milésimo. A diferença veio no setor 2.')
  assert.match(describeDuel(lec, { ...lec, name: 'Quase', lapTime: 82005, sector2: 27940 }), /arredondamento/)
})

test('Abu Dhabi 2026: quem ganha dois setores aparece primeiro', () => {
  const a = { name: 'Hamilton', lapTime: 84225, sector1: 17000, sector2: 36000, sector3: 31225 }
  const b = { name: 'Leclerc', lapTime: 84390, sector1: 17106, sector2: 36106, sector3: 31178 }
  assert.equal(describeDuel(b, a), 'Hamilton foi melhor nos setores 1 e 2 e ficou na frente por 0,165 segundo. Leclerc só ganhou no setor 3.')
})

test('endereço do duelo', () => {
  assert.equal(duelPath('2026-italia', 'leclerc', 'max-verstappen'), '/telemetria/2026-italia/leclerc-x-max-verstappen')
  assert.deepEqual(parseDuel('leclerc-x-max-verstappen'), ['leclerc', 'max-verstappen'])
  for (const bad of ['leclerc', 'leclerc-x-leclerc', '-x-hamilton', 'a-x-b-x-c']) assert.equal(parseDuel(bad), null)
})

test('abre com a dupla da Ferrari, ou o que houver', () => {
  const [p, l, h, v] = [{ teamName: 'Alpine' }, { teamName: 'Ferrari', n: 1 }, { teamName: 'Ferrari', n: 2 }, { teamName: null }]
  assert.deepEqual(defaultDuel([p, l, h, v]), [l, h])
  assert.deepEqual(defaultDuel([p, v, h]), [h, p])
  assert.deepEqual(defaultDuel([p, v]), [p, v])
  assert.equal(defaultDuel([l]), null)
})

const lap = (speed: (t: number) => number): Sample[] =>
  Array.from({ length: 320 }, (_, i) => ({ t: 0.1 + i * 0.25, speed: speed(i * 0.25), throttle: 104, brake: 0 }))

test('traço: velocidade constante vira metade da pista na metade do tempo', () => {
  const trace = buildTrace(lap(() => 200), 80, 20, 20)!
  assert.equal(trace.speed.length, POINTS)
  assert.ok(trace.speed.every((s) => s === 200))
  assert.ok(trace.throttle.every((s) => s === 100))
  assert.deepEqual(trace.sectors, [0.25, 0.5])
})

test('traço: quem anda mais devagar no começo chega ao meio da pista mais tarde', () => {
  const trace = buildTrace(lap((t) => (t < 40 ? 100 : 300)), 80, 40, 20)!
  assert.ok(Math.abs(trace.sectors[0] - 0.25) < 0.01)
})

test('traço: sem medições suficientes, ou com um buraco, não desenha', () => {
  assert.equal(buildTrace(lap(() => 200).slice(0, 50), 80, 20, 20), null)
  assert.equal(buildTrace(lap(() => 200).filter((s) => s.t < 30 || s.t > 35), 80, 20, 20), null)
})

test('zonas de freada', () => {
  assert.deepEqual(brakeZones([0, 1, 1, 0, 1]), [[1, 2], [4, 4]])
  assert.deepEqual(brakeZones([0, 0]), [])
})

// Uma pista inventada, medida de 4 segundos antes a 4 segundos depois da volta.
const track = (t: number) => 200 + 90 * Math.sin(t / 3) + 40 * Math.sin(t / 1.7)
const measured = (clock = 0): Sample[] => Array.from({ length: 352 }, (_, i) => ({ t: -4 + i * 0.25, speed: track(-4 + i * 0.25 - clock), throttle: 100, brake: 0 }))
const good = buildTrace(measured(), 80, 20, 20)!

test('conferência: a referência ignora o carro com defeito', () => {
  const broken = { ...good, speed: good.speed.map(() => 50) }
  assert.deepEqual(referenceSpeed([good, broken, good, good, good]), good.speed)
  assert.equal(referenceSpeed([good, good]), null)
})

test('conferência: volta boa passa igual, relógio errado é acertado, embaralhada é recusada', () => {
  assert.deepEqual(checkedTrace(measured(), 80, 20, 20, good.speed), good)
  const late = measured(-2)
  assert.ok(similarity(buildTrace(late, 80, 20, 20)!.speed, good.speed) < 0.9)
  assert.ok(similarity(checkedTrace(late, 80, 20, 20, good.speed)!.speed, good.speed) > 0.99)
  const mixed = measured().map((s, i, all) => ({ ...s, speed: all[(i * 37) % all.length].speed }))
  assert.equal(checkedTrace(mixed, 80, 20, 20, good.speed), null)
})
