import assert from 'node:assert/strict'
import { test } from 'node:test'
import { partnersFor } from './x-partners.ts'

const page = (handle: string) => ({ name: handle, handle })
const ferrari = { name: 'Ferrari', color: 'E8002D', xPages: [page('equipe')] }
const hamilton = { lastName: 'Hamilton', xPages: [page('lewis')], team: ferrari }
const leclerc = { lastName: 'Leclerc', xPages: [page('charles'), page('Lewis')], team: ferrari }

test('principal, equipe dele e depois os outros, sem repetir', () => {
  assert.deepEqual(
    partnersFor([hamilton, leclerc]).map((p) => [p.handle, p.about, p.color]),
    [['lewis', 'Hamilton', 'E8002D'], ['equipe', 'Ferrari', 'E8002D'], ['charles', 'Leclerc', 'E8002D']],
  )
})

test('sem perfis, ou com a equipe não carregada, a lista vem vazia', () => {
  assert.deepEqual(partnersFor([]), [])
  assert.deepEqual(partnersFor([{ lastName: 'Sainz', xPages: null, team: 7 }]), [])
})
