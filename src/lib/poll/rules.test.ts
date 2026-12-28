import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_TEAM_VOTES, pollOf, pollProblem, tally } from './rules.ts'

const opts = (...texts: string[]) => texts.map((text, i) => ({ id: `o${i}`, text }))
const row = (option: string, team: string | null, count: number) => ({ option, team, color: '#fff', count })

test('painel: tudo vazio pode; pela metade, não', () => {
  assert.equal(pollProblem('', []), null)
  assert.equal(pollProblem(null, undefined), null)
  assert.equal(pollProblem('Quem?', opts('A', 'B')), null)
  for (const [q, o] of [['', opts('A', 'B')], ['Quem?', []], ['Quem?', opts('A')], ['Quem?', opts('A', 'B', 'C', 'D', 'E')], ['Quem?', opts('Sim', ' sim ')]] as const)
    assert.ok(pollProblem(q, o), JSON.stringify([q, o]))
})

test('post sem enquete completa não mostra nada', () => {
  assert.equal(pollOf(null), null)
  assert.equal(pollOf({ question: 'Quem?', options: opts('A') }), null)
  assert.equal(pollOf({ question: '  ', options: opts('A', 'B') }), null)
  assert.deepEqual(pollOf({ question: ' Quem? ', options: opts('A ', 'B') }), { question: 'Quem?', options: opts('A', 'B') })
})

test('soma os votos e ignora resposta que saiu', () => {
  const r = tally(['a', 'b'], [row('a', 'Ferrari', 3), row('b', null, 1), row('apagada', 'Ferrari', 9)])
  assert.equal(r.total, 4)
  assert.deepEqual(r.options, [{ id: 'a', count: 3, percent: 75 }, { id: 'b', count: 1, percent: 25 }])
  assert.deepEqual(tally(['a', 'b'], []).options.map((o) => o.percent), [0, 0])
})

test('torcida pequena não aparece', () => {
  assert.deepEqual(tally(['a', 'b'], [row('a', 'Ferrari', MIN_TEAM_VOTES - 1)]).teams, [])
  const r = tally(['a', 'b'], [row('a', 'Haas', 5), row('a', 'Ferrari', 6), row('b', 'Ferrari', 2)])
  assert.deepEqual(r.teams.map((t) => [t.name, t.total, t.options.map((o) => o.percent)]), [['Ferrari', 8, [75, 25]], ['Haas', 5, [100, 0]]])
})

test('não dá para descobrir um voto subtraindo as torcidas do total', () => {
  // Ferrari 10 + 1 voto da Haas: mostrar "Ferrari 10" entregaria o voto que sobra.
  assert.deepEqual(tally(['a'], [row('a', 'Ferrari', 10), row('a', 'Haas', 1)]).teams, [])
  // Com outra torcida no meio, só a menor sai: a sobra passa a ter 7 votos.
  assert.deepEqual(tally(['a'], [row('a', 'Ferrari', 10), row('a', 'McLaren', 6), row('a', 'Haas', 1)]).teams.map((t) => t.name), ['Ferrari'])
  // Sobra grande: não entrega ninguém.
  assert.equal(tally(['a'], [row('a', 'Ferrari', 10), row('a', null, 5)]).teams.length, 1)
})
