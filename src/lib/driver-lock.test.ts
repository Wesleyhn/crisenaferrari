import assert from 'node:assert/strict'
import { test } from 'node:test'
import { driverLock, seasonOf, teamLocked } from './driver-lock.ts'

const lockAt = '2027-03-13T16:00:00.000Z'
const base = { now: new Date('2027-05-01T12:00:00Z'), lockAt, changedAt: null, hasDriver: true, onGrid: true }

test('antes de fecharem os palpites do 1º GP, a troca é livre', () => {
  assert.equal(driverLock({ ...base, now: new Date('2027-03-13T15:59:59Z') }), 'free')
  assert.equal(driverLock({ ...base, now: new Date(lockAt) }), 'last')
  assert.equal(driverLock({ ...base, lockAt: null }), 'free')
})

test('depois, uma troca só até o fim da temporada', () => {
  assert.equal(driverLock(base), 'last')
  assert.equal(driverLock({ ...base, changedAt: '2027-04-10T12:00:00Z' }), 'used')
  assert.equal(driverLock({ ...base, changedAt: '2026-04-10T12:00:00Z' }), 'last')
})

test('primeira escolha e piloto fora do grid não gastam a troca', () => {
  assert.equal(driverLock({ ...base, hasDriver: false, changedAt: '2027-04-10T12:00:00Z' }), 'free')
  assert.equal(driverLock({ ...base, onGrid: false, changedAt: '2027-04-10T12:00:00Z' }), 'free')
})

test('equipe: livre antes do 1º GP; depois, só para quem ainda não escolheu', () => {
  assert.equal(teamLocked({ started: false, hasTeam: true }), false)
  assert.equal(teamLocked({ started: true, hasTeam: false }), false)
  assert.equal(teamLocked({ started: true, hasTeam: true }), true)
})

test('o ano vira no horário de Brasília', () => {
  assert.equal(seasonOf(new Date('2028-01-01T02:00:00Z')), 2027)
  assert.equal(seasonOf(new Date('2028-01-01T03:00:00Z')), 2028)
})
