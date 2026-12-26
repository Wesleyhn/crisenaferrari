import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanNickname, nicknameProblem } from './nickname.ts'

test('nickname é guardado minúsculo, sem @ e sem espaço em volta', () => {
  assert.equal(cleanNickname('  @Ze_Da-Curva '), 'ze_da-curva')
  assert.equal(cleanNickname(null), '')
})

test('nickname: aceita os válidos e recusa os inválidos', () => {
  for (const ok of ['abc', 'ze_da-curva', 'tifosi51', 'a'.repeat(20)]) assert.equal(nicknameProblem(ok), null, ok)
  for (const bad of ['', 'ab', 'a'.repeat(21), 'zé_curva', 'ze curva', 'ze/curva', 'ze.curva', '___', 'admin', 'ferrari']) {
    assert.ok(nicknameProblem(bad), bad)
  }
})
