import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickToken, pickVersion, readPickToken } from './share.ts'

process.env.PAYLOAD_SECRET = 'segredo-de-teste'

test('o link do palpite só abre com a assinatura certa', () => {
  const token = pickToken(12)
  assert.equal(readPickToken(token), 12)
  assert.equal(readPickToken(token.replace('12-', '13-')), null) // o id de outra pessoa
  for (const bad of ['', '12', '12-', token.slice(0, -1), `${token}x`, `0${token}`.replace('012', '1 2')]) assert.equal(readPickToken(bad), null)
})

test('trocar o palpite muda o endereço', () => {
  assert.notEqual(pickVersion('2026-12-29T10:00:00.000Z'), pickVersion('2026-12-29T10:00:05.000Z'))
})
