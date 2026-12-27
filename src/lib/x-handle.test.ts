import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanXHandle, isXHandle, xUrl } from './x-handle.ts'

test('aceita @, nome solto e link inteiro', () => {
  for (const typed of ['@criseferrari_', 'criseferrari_', ' https://x.com/criseferrari_ ', 'x.com/criseferrari_?s=21', 'https://twitter.com/criseferrari_/status/123']) {
    assert.equal(cleanXHandle(typed), 'criseferrari_')
  }
  assert.equal(xUrl('criseferrari_'), 'https://x.com/criseferrari_')
})

test('recusa o que não é um @ do X', () => {
  for (const typed of ['', 'https://site-falso.com/x', 'tem espaço', 'nome_comprido_demais', 'x.com', 'javascript:alert(1)']) {
    assert.equal(isXHandle(cleanXHandle(typed)), false, typed)
  }
})
