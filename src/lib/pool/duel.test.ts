import assert from 'node:assert/strict'
import { test } from 'node:test'
import { duel } from './duel.ts'

const teams = [
  { id: 1, name: 'Ferrari', color: '#f00', fans: 50 },
  { id: 2, name: 'Red Bull', color: '#00f', fans: 20 },
  { id: 3, name: 'Haas', color: '#fff', fans: 1 },
]
// Cada número é um torcedor diferente com um palpite.
const votes = (team: number, ...points: (number | null)[]) => points.map((p, i) => ({ fan: team * 100 + i, team, points: p }))
const short = (d: ReturnType<typeof duel>) => d.rows.map((r) => [r.name, r.position, r.average, r.players, r.missing])

test('antes do primeiro resultado: ordem por quem mais jogou, sem posição', () => {
  const d = duel(teams, [...votes(2, null, null, null), ...votes(1, null)])
  assert.equal(d.started, false)
  assert.deepEqual(short(d), [['Red Bull', null, null, 3, 0], ['Ferrari', null, null, 1, 2], ['Haas', null, null, 0, 3]])
})

test('vale a média: torcida menor pode ganhar da maior', () => {
  const d = duel(teams, [...votes(1, 10, 10, 4, 4), ...votes(2, 9, 9, 9)])
  assert.deepEqual(short(d).slice(0, 2), [['Red Bull', 1, 9, 3, 0], ['Ferrari', 2, 7, 4, 0]])
})

test('sem 3 torcedores pontuados fica fora da disputa, mesmo com média alta', () => {
  const same = [30, 30, 30].map((points) => ({ fan: 300, team: 3, points })) // uma pessoa só, em 3 GPs
  const d = duel(teams, [...votes(1, 1, 1, 1), ...same, ...votes(2, 20, null, null)])
  assert.deepEqual(short(d), [['Ferrari', 1, 1, 3, 0], ['Red Bull', null, null, 3, 2], ['Haas', null, null, 1, 2]])
})

test('mesma média divide a posição', () => {
  const d = duel(teams, [...votes(1, 5, 5, 5), ...votes(2, 5, 5, 5), ...votes(3, 1, 1, 1)])
  assert.deepEqual(d.rows.map((r) => r.position), [1, 1, 3])
})
