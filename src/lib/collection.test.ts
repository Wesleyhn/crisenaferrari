import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AVATARS, DRIVER_AVATAR, EDITIONS, avatarOptions, editionForRace, helmetOf, isDriverHelmet, type Avatar } from './avatars.ts'
import { avatarToSave, canUseAvatar, editionStatus, lostAvatar, wonEditions } from './collection.ts'
import { HELMET_ART } from './helmet-art.ts'

const race = (closed: boolean, picked: boolean) => [{ slug: '2027-bahrein', closed, picked }]

test('edição do GP: só ganha quem palpitou, e só depois que o prazo fecha', () => {
  assert.equal(editionStatus('bahrein', [], race(false, false)), 'open')
  assert.equal(editionStatus('bahrein', [], race(false, true)), 'waiting')
  assert.equal(editionStatus('bahrein', [], race(true, true)), 'won')
  assert.equal(editionStatus('bahrein', [], race(true, false)), 'missed')
  assert.deepEqual(wonEditions([], race(false, true)), [])
  assert.deepEqual(wonEditions([], race(true, true)), ['bahrein'])
})

test('edição sem GP: só quem recebeu à mão, e os outros nem ficam sabendo', () => {
  assert.equal(editionStatus('monaco', [], race(true, true)), null)
  assert.deepEqual(wonEditions(['monaco'], race(true, false)), ['monaco'])
})

test('formulário forjado não veste capacete que a pessoa não tem', () => {
  assert.equal(canUseAvatar('monaco', { won: [] }), false)
  assert.equal(canUseAvatar('monaco', { won: ['monaco'] }), true)
  assert.equal(canUseAvatar('oro', { won: ['monaco'] }), false)
  assert.equal(canUseAvatar('oro', { founderNumber: 12, won: [] }), true)
  assert.equal(canUseAvatar('inventado', { won: ['inventado'] }), false)
})

test('os capacetes comuns continuam livres para todos', () => {
  const free = avatarOptions.filter((o) => !(AVATARS[o.value] as Avatar).edition && !(AVATARS[o.value] as Avatar).founderOnly && !isDriverHelmet(o.value))
  assert.equal(free.length, 8)
  assert.ok(free.every((o) => canUseAvatar(o.value, { won: [] })))
})

test('toda edição tem pintura, e o GP certo aponta para ela', () => {
  assert.ok(EDITIONS.every((e) => HELMET_ART[e.value]?.length > 0))
  assert.equal(editionForRace('2027-bahrein')?.value, 'bahrein')
  assert.equal(editionForRace('2027-monaco'), undefined)
})

test('capacete de piloto: 22 no grid, todos com pintura e número', () => {
  const helmets = avatarOptions.filter((o) => isDriverHelmet(o.value))
  assert.equal(helmets.length, 22)
  assert.ok(helmets.every((o) => HELMET_ART[o.value]?.some((l) => l.top)))
  assert.equal(helmetOf('max-verstappen'), 'verstappen')
  assert.equal(helmetOf('ocon'), undefined)
})

test('o capacete de piloto acompanha o piloto principal', () => {
  const fan = { won: [], driverSlug: 'leclerc' }
  assert.equal(avatarToSave(DRIVER_AVATAR, fan), 'leclerc')
  assert.equal(avatarToSave('hamilton', fan), 'leclerc') // forjado, ou de antes da troca
  assert.equal(avatarToSave(DRIVER_AVATAR, { won: [], driverSlug: null }), null)
  assert.equal(avatarToSave('nero', fan), 'nero')
  assert.equal(avatarToSave('monaco', fan), null)
})

test('tirar a liberação tira o capacete, mas não mexe nos outros', () => {
  assert.equal(lostAvatar('fiorano', []), true)
  assert.equal(lostAvatar('fiorano', ['monaco']), true)
  assert.equal(lostAvatar('fiorano', ['fiorano']), false)
  assert.equal(lostAvatar('bahrein', []), false) // ganho no bolão: não depende da liberação
  assert.equal(lostAvatar('leclerc', []), false)
  assert.equal(lostAvatar(null, []), false)
})
