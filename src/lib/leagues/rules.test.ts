import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CODE_ALPHABET, cleanLeagueName, isLeagueCode, leagueNameProblem, standings } from './rules.ts'

test('nome da liga', () => {
  assert.equal(cleanLeagueName('  Família   do Zé \n'), 'Família do Zé')
  for (const ok of ['Família', "Sant'Anna & Cia", '1º andar!', 'Box 27']) assert.equal(leagueNameProblem(ok), null, ok)
  for (const bad of ['', 'ab', 'a'.repeat(31), 'site.com', 'http://x', '<b>oi</b>', '---', 'Лига', 'oi\u202egol']) assert.notEqual(leagueNameProblem(bad), null, bad)
})

test('código do convite', () => {
  assert.ok(isLeagueCode('abcdefgh29'))
  assert.ok(isLeagueCode(CODE_ALPHABET.slice(0, 10)) && isLeagueCode(CODE_ALPHABET.slice(-10)))
  for (const c of CODE_ALPHABET) assert.ok(isLeagueCode(c.repeat(10)), c)
  for (const bad of ['abc', 'abcdefgh20', 'abcdefghl2', 'ABCDEFGH22', 'abcdefgh22/', null, 5]) assert.equal(isLeagueCode(bad), false)
})

const m = (fanId: number, name: string) => ({ fanId, name })
const r = (fanId: number, points: number, exact = 0) => ({ fanId, points, exact, races: 1 })

test('a posição é a da liga, e não a do ranking geral', () => {
  const rows = standings([m(3, '@c'), m(1, '@a')], [r(9, 30), r(3, 20), r(8, 15), r(1, 10)])
  assert.deepEqual(rows.map((x) => [x.fanId, x.position, x.points]), [[3, 1, 20], [1, 2, 10]])
})

test('empate divide a posição, e o próximo pula', () => {
  const rows = standings([m(1, '@a'), m(2, '@b'), m(3, '@c')], [r(1, 20, 2), r(2, 20, 2), r(3, 20, 1)])
  assert.deepEqual(rows.map((x) => x.position), [1, 1, 3])
})

test('quem ainda não tem corrida fica no fim, por nome e sem posição', () => {
  const rows = standings([m(1, '@z'), m(2, '@b'), m(3, '@c')], [r(3, 0)])
  assert.deepEqual(rows.map((x) => [x.name, x.position]), [['@c', 1], ['@b', null], ['@z', null]])
})
