import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AVATARS, type AvatarKey } from './avatars.ts'
import { canUseAvatar, primaOraLabel } from './prima-ora.ts'

test('capacete dourado: só para quem tem o número', () => {
  assert.equal(canUseAvatar('oro', 12), true)
  assert.equal(canUseAvatar('oro', null), false)
  assert.equal(canUseAvatar('oro', undefined), false)
})

test('os outros capacetes continuam livres para todos', () => {
  const others = (Object.keys(AVATARS) as AvatarKey[]).filter((key) => key !== 'oro')
  assert.ok(others.length > 0 && others.every((key) => canUseAvatar(key, null)))
})

test('texto do selo', () => assert.equal(primaOraLabel(7), 'Prima Ora nº 7'))
