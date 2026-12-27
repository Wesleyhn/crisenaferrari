import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ferrariLineup } from './lineup.ts'

const driver = (id: number, slug: string, team: string | null) => ({ id, slug, lastName: slug, team: team ? { slug: team } : null })

test('os dois titulares da Ferrari, mesmo quando um reserva correu', () => {
  const grid = [driver(9, 'bearman-reserva', 'ferrari'), driver(3, 'leclerc', 'ferrari'), driver(1, 'norris', 'mclaren'), driver(4, 'hamilton', 'ferrari'), driver(5, 'x', null)]
  assert.deepEqual(ferrariLineup(grid).map((d) => d.id), [4, 3])
})
