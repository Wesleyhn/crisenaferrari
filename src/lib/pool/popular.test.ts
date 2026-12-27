import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MIN_PICKS, summarizePicks, type Kind, type PopularRow } from './popular.ts'

const row = (kind: Kind, value: number, count: number, wins = 0, name: string | null = null): PopularRow => ({ kind, value, count, wins, name, color: null })

test('com poucos palpites, mostra só o total', () => {
  assert.deepEqual(summarizePicks([]), { total: 0, groups: null })
  assert.deepEqual(summarizePicks([row('pole', 1, MIN_PICKS - 1, 0, 'Leclerc')]), { total: MIN_PICKS - 1, groups: null })
})

test('ordena, desempata e calcula a porcentagem sobre os torcedores', () => {
  const { total, groups } = summarizePicks([
    row('pole', 1, 3, 0, 'Leclerc'),
    row('pole', 2, 1, 0, 'Hamilton'),
    row('podium', 2, 4, 1, 'Hamilton'),
    row('podium', 1, 4, 3, 'Leclerc'),
    row('ferrariBest', 0, 2),
    row('ferrariBest', 3, 2),
  ])
  assert.equal(total, 4)
  const byKind = Object.fromEntries(groups!.map((g) => [g.kind, g.choices.map((c) => [c.label, c.percent])]))
  assert.deepEqual(byKind.pole, [['Leclerc', 75], ['Hamilton', 25]])
  assert.deepEqual(byKind.podium, [['Leclerc', 100], ['Hamilton', 100]])
  assert.deepEqual(byKind.ferrariBest, [['3º lugar', 50], ['Não termina', 50]])
})

test('mostra os 5 primeiros e conta o resto', () => {
  const pole = summarizePicks([1, 2, 3, 4, 5, 6, 7].map((id) => row('pole', id, 1, 0, `P${id}`))).groups!.find((g) => g.kind === 'pole')!
  assert.equal(pole.choices.length, 5)
  assert.equal(pole.hidden, 2)
})
