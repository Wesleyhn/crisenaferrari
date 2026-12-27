import assert from 'node:assert/strict'
import { test } from 'node:test'
import { partnersFor } from './x-partners.ts'

const page = (handle: string) => ({ name: handle, handle })
const ferrari = { name: 'Ferrari', xPages: [page('equipe')] }
const hamilton = { lastName: 'Hamilton', xPages: [page('lewis')], team: ferrari }
const leclerc = { lastName: 'Leclerc', xPages: [page('charles'), page('Lewis')], team: ferrari }

test('principal, equipe dele e depois os outros, sem repetir', () => {
  assert.deepEqual(
    partnersFor([hamilton, leclerc], 6).map((p) => [p.handle, p.about]),
    [['lewis', 'Hamilton'], ['equipe', 'Ferrari'], ['charles', 'Leclerc']],
  )
  assert.equal(partnersFor([hamilton, leclerc], 2).length, 2)
})

test('sem perfis, ou com a equipe não carregada, a lista vem vazia', () => {
  assert.deepEqual(partnersFor([], 3), [])
  assert.deepEqual(partnersFor([{ lastName: 'Sainz', xPages: null, team: 7 }], 3), [])
})
