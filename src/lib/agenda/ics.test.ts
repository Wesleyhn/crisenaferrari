import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCalendar, foldLine, wecMinutes } from './ics.ts'

const event = { uid: 'f1-2027-1-race', title: '🏎️ GP: Corrida', start: '2027-03-14T15:00:00.000Z', minutes: 120, updatedAt: '2026-12-26T00:00:00.000Z' }

test('escreve o evento em UTC, com fim e identificador fixo', () => {
  const ics = buildCalendar('F1', [event])
  assert.match(ics, /DTSTART:20270314T150000Z\r\nDTEND:20270314T170000Z\r\n/)
  assert.match(ics, /UID:f1-2027-1-race@crisenaferrari\.com\.br\r\n/)
  assert.doesNotMatch(ics, /VALARM|undefined/)
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'))
})

test('protege vírgula, ponto e vírgula, barra e quebra de linha', () => {
  assert.match(buildCalendar('F1', [{ ...event, description: 'a, b; c\\d\ne' }]), /DESCRIPTION:a\\, b\\; c\\\\d\\ne\r\n/)
})

test('dobra linhas em 75 bytes sem partir acento nem perder texto', () => {
  const line = 'DESCRIPTION:' + 'Classificação às 13h 🏎️ '.repeat(12)
  const folded = foldLine(line)
  assert.ok(folded.split('\r\n').every((l) => Buffer.byteLength(l) <= 75))
  assert.equal(folded.replace(/\r\n /g, ''), line)
})

test('duração das corridas do WEC', () => {
  assert.deepEqual(['6 horas', '24 horas', '1812 km', null].map(wecMinutes), [360, 1440, 600, 360])
})
