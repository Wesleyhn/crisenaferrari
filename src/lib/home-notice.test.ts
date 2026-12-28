import assert from 'node:assert/strict'
import { test } from 'node:test'
import { homeNotice, type NoticeInput } from './home-notice.ts'

const base: NoticeInput = {
  blocked: false,
  hasDriver: true,
  hasNickname: true,
  race: { name: 'GP da Austrália', until: '13 de março', picked: true },
  newHelmet: null,
  team: { name: 'Ferrari', chosen: true },
}
const href = (o: Partial<NoticeInput>) => homeNotice({ ...base, ...o })?.href ?? null

test('tudo em dia (ou conta bloqueada): nenhum aviso', () => {
  assert.equal(homeNotice(base), null)
  assert.equal(href({ blocked: true, hasDriver: false }), null)
})

test('o mais importante vem primeiro: piloto, palpite, capacete, equipe', () => {
  const all = { hasDriver: false, race: { ...base.race!, picked: false }, newHelmet: 'Bahrein', team: { name: 'Ferrari', chosen: false } }
  assert.equal(href(all), '/conta#pilotos')
  assert.equal(href({ ...all, hasDriver: true }), '/bolao')
  assert.equal(href({ ...all, hasDriver: true, race: base.race }), '/conta#capacete')
  assert.equal(href({ ...all, hasDriver: true, race: base.race, newHelmet: null }), '/conta#pilotos')
})

test('sem nickname, o convite para palpitar leva ao nickname', () => {
  assert.equal(href({ hasNickname: false, race: { ...base.race!, picked: false } }), '/conta#nickname')
  assert.equal(href({ hasNickname: false, race: null }), null)
})

test('equipe: sem piloto com equipe, não há o que perguntar', () => {
  assert.equal(href({ team: null }), null)
})
