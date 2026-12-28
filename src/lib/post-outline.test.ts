import assert from 'node:assert/strict'
import { test } from 'node:test'
import { outline, takeawayLines } from './post-outline.ts'

const text = (t: string) => ({ type: 'text', text: t })
const p = (t: string) => ({ type: 'paragraph', children: [text(t)] })
const h = (t: string, tag = 'h2') => ({ type: 'heading', tag, children: [text(t)] })
const doc = (...children: object[]) => ({ root: { type: 'root', children } })
const kinds = (c: { root: { children: object[] } }) => c.root.children.map((n) => (n as { type: string }).type)

test('índice: só h2, com endereço sem acento', () => {
  const { toc } = outline(doc(h('O que não funcionou'), p('a'), h('Detalhe', 'h3'), h('E os outros nomes?')))
  assert.deepEqual(toc, [
    { id: 'o-que-nao-funcionou', label: 'O que não funcionou' },
    { id: 'e-os-outros-nomes', label: 'E os outros nomes?' },
  ])
})

test('subtítulos repetidos, ou iguais a um id da página, não colidem', () => {
  const { toc } = outline(doc(h('Balanço'), h('Balanço'), h('Comentários'), h('???')))
  assert.deepEqual(toc.map((t) => t.id), ['balanco', 'balanco-2', 'comentarios-2', 'parte'])
})

test('subtítulo com link ou negrito: junta os pedaços', () => {
  const link = { type: 'link', children: [text('Horner')] }
  assert.equal(outline(doc({ type: 'heading', tag: 'h2', children: [text('O caso '), link] })).toc[0].label, 'O caso Horner')
})

test('"Fontes" no fim sai do texto e do índice', () => {
  const o = outline(doc(h('O anúncio'), p('a'), h('Fontes'), p('BBC')))
  assert.deepEqual(kinds(o.body), ['heading', 'paragraph'])
  assert.deepEqual(kinds(o.sources!), ['paragraph'])
  assert.equal(o.toc.length, 1)
})

test('"Fontes" no meio é um capítulo como os outros; vazia, some', () => {
  const middle = outline(doc(h('Fontes'), p('a'), h('O que esperar')))
  assert.equal(middle.sources, null)
  assert.equal(middle.toc.length, 2)
  assert.equal(outline(doc(p('a'), h('Fontes'))).sources, null)
})

test('tempo de leitura: 200 palavras por minuto, sem contar as fontes', () => {
  const words = (n: number) => p('palavra '.repeat(n))
  assert.equal(outline(doc(words(1000), h('Fontes'), words(1000))).minutes, 5)
  assert.equal(outline(doc(p('curto'))).minutes, 1)
  // Itens de lista vizinhos contam separados.
  const list = { type: 'list', children: Array.from({ length: 600 }, () => ({ type: 'listitem', children: [text('um')] })) }
  assert.equal(outline(doc(list)).minutes, 3)
})

test('não mexe no conteúdo original', () => {
  const original = doc(h('A'), h('Fontes'), p('b'))
  const before = JSON.stringify(original)
  outline(original)
  assert.equal(JSON.stringify(original), before)
})

test('"Em resumo": uma frase por linha', () => {
  assert.deepEqual(takeawayLines('- Uma\n\n  • Duas \nTrês -4'), ['Uma', 'Duas', 'Três -4'])
  assert.deepEqual(takeawayLines(null), [])
})
