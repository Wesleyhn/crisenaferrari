import assert from 'node:assert/strict'
import { test } from 'node:test'
import { COMMENT_MAX, cleanComment, commentProblem } from './text.ts'

test('limpa espaços, linhas em branco demais e caracteres invisíveis', () => {
  assert.equal(cleanComment('  Forza!  \r\n\r\n\r\n\r\nFerrari  '), 'Forza!\n\nFerrari')
  assert.equal(cleanComment('a\u0000b\u202ec'), 'a b c')
  assert.equal(cleanComment(undefined), '')
})

test('recusa vazio e comprido demais; aceita emoji', () => {
  assert.ok(commentProblem(''))
  assert.ok(commentProblem('\u200b\u200b'))
  assert.ok(commentProblem('a'.repeat(COMMENT_MAX + 1)))
  assert.equal(commentProblem('a'.repeat(COMMENT_MAX)), null)
  assert.equal(commentProblem('😭'), null)
})
