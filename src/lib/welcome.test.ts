import assert from 'node:assert/strict'
import { test } from 'node:test'
import { currentStep, nextStep, stepHref, type Welcome } from './welcome.ts'

const fresh: Welcome = { hasDriver: false, hasNickname: false, canPick: true, picked: false }

test('conta nova passa por piloto, nickname e palpite', () => {
  assert.equal(nextStep(0, fresh), 1)
  assert.equal(nextStep(1, { ...fresh, hasDriver: true }), 2)
  assert.equal(nextStep(2, { ...fresh, hasDriver: true, hasNickname: true }), 3)
  assert.equal(nextStep(0, { hasDriver: true, hasNickname: true, canPick: true, picked: true }), null)
})

test('pular: segue adiante, mas sem nickname não há palpite', () => {
  assert.equal(nextStep(1, fresh), 2)
  assert.equal(nextStep(2, fresh), null)
  assert.equal(nextStep(3, { ...fresh, hasNickname: true }), null)
})

test('sem GP aberto, acaba no nickname', () => {
  assert.equal(nextStep(2, { ...fresh, hasNickname: true, canPick: false }), null)
})

test('passo do endereço: vale se fizer sentido; senão, o que falta', () => {
  assert.equal(currentStep('3', fresh), 1)
  assert.equal(currentStep('1', { ...fresh, hasDriver: true }), 1)
  assert.equal(currentStep('9', { ...fresh, hasDriver: true }), 2)
  assert.equal(stepHref(null), '/')
  assert.equal(stepHref(2), '/boas-vindas?passo=2')
})
