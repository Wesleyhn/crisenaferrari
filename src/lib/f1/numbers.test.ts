import assert from 'node:assert/strict'
import { test } from 'node:test'
import { carNumber } from './numbers.ts'

test('número novo vale enquanto a fonte ainda está na temporada antiga', () => {
  assert.equal(carNumber('norris', 2026, 1), 4)
  assert.equal(carNumber('rafael_camara', 2026, 51), 50)
  assert.equal(carNumber('leclerc', 2026, 16), 16)
  assert.equal(carNumber('ocon', 2026, null), null)
})

test('na temporada nova, volta a valer a fonte', () => {
  assert.equal(carNumber('norris', 2027, 4), 4)
  assert.equal(carNumber('norris', 2028, 1), 1)
  assert.equal(carNumber('norris', 2025, 4), 4)
})
