import assert from 'node:assert/strict'
import { test } from 'node:test'
import { deviceOf } from './install.ts'

const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'

test('deviceOf: reconhece iPhone e Android', () => {
  assert.equal(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', 5), 'ios')
  assert.equal(deviceOf('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36', 5), 'android')
})

test('deviceOf: iPad se apresenta como Mac, mas tem tela de toque', () => {
  assert.equal(deviceOf(mac, 5), 'ios')
  assert.equal(deviceOf(mac, 0), 'desktop')
})

test('deviceOf: o resto é computador', () => {
  assert.equal(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36', 10), 'desktop')
})
