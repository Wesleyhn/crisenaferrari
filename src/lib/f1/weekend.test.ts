import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sessionsOf, weekendOf } from './weekend.ts'

// Horários reais de 2027, em UTC. Brasília é UTC-3.
const bahrein = {
  slug: 'bahrein',
  raceStart: '2027-03-14T15:00:00.000Z',
  sessions: { fp1: '2027-03-12T11:30:00.000Z', sprintQualifying: '2027-03-12T15:30:00.000Z', sprint: '2027-03-13T12:00:00.000Z', qualifying: '2027-03-13T16:00:00.000Z' },
}
const arabia = { slug: 'arabia', raceStart: '2027-03-21T18:00:00.000Z', sessions: { fp1: '2027-03-19T13:30:00.000Z' } }
const australia = { slug: 'australia', raceStart: '2027-04-04T05:00:00.000Z', sessions: { fp1: '2027-04-02T01:30:00.000Z' } }
const races = [bahrein, arabia, australia]
const at = (iso: string) => weekendOf(races, new Date(iso))

test('sessões em ordem de horário, só as que existem', () => {
  assert.deepEqual(sessionsOf(bahrein).map((s) => s.label), ['Treino livre 1', 'Classificação da sprint', 'Sprint', 'Classificação', 'Corrida'])
})

test('começa na quinta, à meia-noite de Brasília', () => {
  assert.equal(at('2027-03-11T02:59:59Z'), null)
  assert.equal(at('2027-03-11T03:00:00Z')?.race.slug, 'bahrein')
  // Austrália: o primeiro treino já é na noite de quinta no Brasil.
  assert.equal(at('2027-04-01T02:59:59Z'), null)
  assert.equal(at('2027-04-01T03:00:00Z')?.race.slug, 'australia')
})

test('a fase muda 3 horas depois da largada', () => {
  assert.equal(at('2027-03-14T17:59:59Z')?.phase, 'before')
  assert.equal(at('2027-03-14T18:00:00Z')?.phase, 'after')
})

test('os pontos ficam até quarta; com GP seguido, a quinta já é do próximo', () => {
  assert.equal(at('2027-03-18T02:59:59Z')?.race.slug, 'bahrein')
  assert.equal(at('2027-03-18T03:00:00Z')?.race.slug, 'arabia')
  assert.equal(at('2027-03-25T03:00:00Z'), null) // sem GP na semana seguinte
})

test('marca o que passou, o que está valendo e o próximo', () => {
  const states = (iso: string) => at(iso)?.sessions.map((s) => s.state)
  assert.deepEqual(states('2027-03-12T11:30:00Z'), ['live', 'next', 'later', 'later', 'later'])
  assert.deepEqual(states('2027-03-12T12:30:00Z'), ['done', 'next', 'later', 'later', 'later'])
  assert.deepEqual(states('2027-03-14T18:00:00Z'), ['done', 'done', 'done', 'done', 'done'])
})

test('diz em quanto tempo a tela fica velha', () => {
  assert.equal(at('2027-03-12T11:29:00Z')?.changesIn, 60_000) // o treino começa
  assert.equal(at('2027-03-12T12:29:00Z')?.changesIn, 60_000) // e termina
  assert.equal(at('2027-03-18T02:59:00Z')?.changesIn, 60_000) // a home volta ao normal
})

test('sem horários das sessões, usa só a largada', () => {
  const only = { raceStart: '2027-03-14T15:00:00.000Z', sessions: null }
  assert.equal(weekendOf([only], new Date('2027-03-11T03:00:00Z'))?.sessions.length, 1)
  assert.equal(weekendOf([], new Date()), null)
})
