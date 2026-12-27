import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MAX_POINTS, closesAt, outcomeFrom, parsePick, rank, scorePick, sortFerraris, type Pick } from './score.ts'

// Pilotos 1 a 6; a Ferrari é a equipe 9 (pilotos 3 e 4).
const results = [
  { driver: 1, team: 7, position: 1, positionText: '1', grid: 2 },
  { driver: 2, team: 7, position: 2, positionText: '2', grid: 1 },
  { driver: 3, team: 9, position: 3, positionText: '3', grid: 3 },
  { driver: 5, team: 8, position: 4, positionText: '4', grid: 5 },
  { driver: 4, team: 9, position: 5, positionText: '5', grid: 4 },
]
const outcome = outcomeFrom(results, 9)
// O piloto 3 e o 4, cada um na sua posição.
const at = (three: number, four: number): Pick['ferraris'] => [{ driver: 3, position: three }, { driver: 4, position: four }]
const old = (best: number, other: number): Pick['ferraris'] => [{ driver: null, position: best }, { driver: null, position: other }]
const pick = (p: Partial<Pick> = {}): Pick => ({ podium: [1, 2, 3], pole: 2, ferraris: at(3, 5), ...p })

test('lê o resultado oficial', () => {
  assert.deepEqual(outcome, { podium: [1, 2, 3], pole: 2, ferraris: at(3, 5) })
})

test('palpite perfeito vale o máximo', () => {
  assert.equal(MAX_POINTS, 30)
  assert.deepEqual(scorePick(pick(), outcome), { total: 30, exact: 6, podium: 15, pole: 5, ferraris: 10 })
})

test('pódio fora de ordem vale 2 por piloto', () => {
  assert.equal(scorePick(pick({ podium: [2, 1, 6] }), outcome).podium, 4)
})

test('Ferrari errando por uma posição vale 2; por duas, nada', () => {
  assert.equal(scorePick(pick({ ferraris: at(4, 7) }), outcome).ferraris, 2)
})

test('com nome, vale a posição daquele piloto; trocar os dois não pontua', () => {
  assert.equal(scorePick(pick({ ferraris: at(5, 3) }), outcome).ferraris, 0)
  assert.equal(scorePick(pick({ ferraris: [{ driver: 6, position: 3 }, { driver: 4, position: 5 }] }), outcome).ferraris, 5) // o 6 não correu pela Ferrari
})

test('palpite antigo, sem nome, segue a regra de antes', () => {
  assert.equal(scorePick(pick({ ferraris: old(3, 5) }), outcome).ferraris, 10)
  assert.equal(scorePick(pick({ ferraris: old(4, 7) }), outcome).ferraris, 2)
})

test('abandono: vale exato, mas não conta como "quase"', () => {
  const retired = outcomeFrom(
    results.map((r) => (r.driver === 4 ? { ...r, position: 20, positionText: 'R' } : r)),
    9,
  )
  assert.deepEqual(retired.ferraris, at(3, 0))
  assert.equal(scorePick(pick({ ferraris: at(3, 0) }), retired).ferraris, 10)
  const bothOut = { ...retired, ferraris: at(0, 0) }
  assert.equal(scorePick(pick({ ferraris: at(1, 2) }), bothOut).ferraris, 0) // 1 está a "um" de 0, mas não é quase
})

test('Ferrari com um carro só, ou sem ninguém no grid 1, não quebra', () => {
  const odd = outcomeFrom(results.filter((r) => r.driver !== 4 && r.driver !== 2), 9)
  assert.deepEqual(scorePick(pick(), odd), { total: 15, exact: 3, podium: 10, pole: 0, ferraris: 5 })
})

test('ranking divide posição só quando empata em tudo', () => {
  const rows = rank([
    { id: 'a', points: 10, exact: 1 },
    { id: 'b', points: 12, exact: 0 },
    { id: 'c', points: 10, exact: 2 },
    { id: 'd', points: 10, exact: 1 },
    { id: 'e', points: 0, exact: 0 },
  ])
  assert.deepEqual(rows.map((r) => `${r.position}${r.id}`), ['1b', '2c', '3a', '3d', '5e'])
})

test('formulário: valida e ordena', () => {
  const ids = [1, 2, 3, 4]
  const places = (a: string, b: string) => [{ driver: 3, position: a }, { driver: 4, position: b }]
  const raw = (o = {}) => ({ podium: ['1', '2', '3'], pole: '1', ferraris: places('5', '3'), ...o })
  assert.deepEqual(parsePick(raw(), ids), { podium: [1, 2, 3], pole: 1, ferraris: [{ driver: 4, position: 3 }, { driver: 3, position: 5 }] })
  assert.deepEqual(sortFerraris(at(0, 7)).map((f) => f.position), [7, 0])
  assert.match(String(parsePick(raw({ podium: ['1', '1', '3'] }), ids)), /duas vezes/)
  assert.match(String(parsePick(raw({ podium: ['1', '2', '99'] }), ids)), /três pilotos/)
  assert.match(String(parsePick(raw({ pole: '' }), ids)), /larga em 1º/)
  assert.match(String(parsePick(raw({ ferraris: places('', '3') }), ids)), /dois pilotos da Ferrari/)
  assert.match(String(parsePick(raw({ ferraris: places('4', '4') }), ids)), /mesma posição/)
  assert.match(String(parsePick(raw({ ferraris: places('4', '23') }), ids)), /inválida/)
  assert.deepEqual((parsePick(raw({ ferraris: places('0', '0') }), ids) as Pick).ferraris, at(0, 0))
})

test('fecha na classificação; sem horário dela, na largada', () => {
  assert.equal(closesAt({ raceStart: 'B', sessions: { qualifying: 'A' } }), 'A')
  assert.equal(closesAt({ raceStart: 'B', sessions: null }), 'B')
})
