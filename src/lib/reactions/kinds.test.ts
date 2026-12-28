import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isReaction, toCounts } from './kinds.ts'

test('só aceita as reações da lista', () => {
  assert.ok(isReaction('forza'))
  for (const bad of ['Forza', '', null, undefined, 1, ['forza'], 'toString']) assert.equal(isReaction(bad), false)
})

test('reação sem voto conta zero; valor desconhecido fica de fora', () => {
  assert.deepEqual(toCounts([]), { forza: 0, crise: 0, burrada: 0 })
  assert.deepEqual(toCounts([{ kind: 'crise', count: '12' }, { kind: 'outra', count: '3' }]), { forza: 0, crise: 12, burrada: 0 })
})
