import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isNewAccount, partnerState } from './state.ts'

const endsAt = '2027-03-13T16:00:00.000Z'

test('a parceria só entrega ligada e dentro do prazo', () => {
  const before = new Date('2027-02-01T12:00:00Z')
  assert.equal(partnerState({ active: true, endsAt }, before), 'open')
  assert.equal(partnerState({ active: false, endsAt }, before), 'off')
  assert.equal(partnerState({ endsAt }, before), 'off')
  assert.equal(partnerState({ active: true, endsAt }, new Date(endsAt)), 'ended')
})

test('conta nova é a criada até um dia antes do resgate', () => {
  const now = new Date('2027-02-02T12:00:00Z')
  assert.equal(isNewAccount('2027-02-02T11:59:00Z', now), true)
  assert.equal(isNewAccount('2027-02-01T12:00:00Z', now), true)
  assert.equal(isNewAccount('2027-02-01T11:59:00Z', now), false)
})
