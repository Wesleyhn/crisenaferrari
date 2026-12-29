import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isSubscriber } from './subscriber.ts'

test('só vale com a data no futuro', () => {
  const now = new Date('2027-01-10T12:00:00Z')
  assert.equal(isSubscriber({ subscriberUntil: '2027-01-10T12:00:01Z' }, now), true)
  assert.equal(isSubscriber({ subscriberUntil: '2027-01-10T12:00:00Z' }, now), false)
  for (const none of [null, undefined, {}, { subscriberUntil: null }, { subscriberUntil: 'x' }]) assert.equal(isSubscriber(none, now), false)
})
