import assert from 'node:assert/strict'
import { test } from 'node:test'
import { primaOraLabel } from './prima-ora.ts'

test('texto do selo', () => assert.equal(primaOraLabel(7), 'Prima Ora nº 7'))
