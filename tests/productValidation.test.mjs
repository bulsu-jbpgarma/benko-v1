import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeSku, normalizeTitle, pesosToCentavos, validateProduct } from '../src/features/products/productValidation.js'

const sample = {
  title: '  First   Volume ', author: 'Author', description: '', genres: ['Fantasy'],
  volume: 1, edition: 'Paperback', price: 59900, stock: 2,
  status: 'draft', imageUrl: '', mangaId: '',
}

test('normalizes title and accepts validated centavo inventory', () => {
  const { data, errors } = validateProduct(sample)
  assert.deepEqual(errors, {})
  assert.equal(data.titleNormalized, 'first volume')
  assert.equal(data.currency, 'PHP')
  assert.deepEqual(data.genres, ['fantasy'])
  assert.equal(normalizeTitle('  THE  BOOK  '), 'the book')
})

test('parses exact peso values without floating-point rounding', () => {
  assert.equal(pesosToCentavos('599.95'), 59995)
  assert.equal(pesosToCentavos('1.2'), 120)
  assert.equal(pesosToCentavos('0'), 0)
  for (const value of ['1.234', '-1', '1e4', '', '10,000']) assert.equal(pesosToCentavos(value), null)
})

test('rejects invalid price, stock, volume, status, and image URL', () => {
  const { data, errors } = validateProduct({
    ...sample, price: 1.5, stock: -1, volume: 0, status: 'published', imageUrl: 'http://example.com/cover.jpg',
  })
  assert.equal(data, null)
  assert.deepEqual(Object.keys(errors).sort(), ['imageUrl', 'price', 'status', 'stock', 'volume'])
})

test('creates a fixed-format SKU without mixing it with the product ID', () => {
  assert.equal(makeSku(new Uint8Array(10).fill(0xab)), 'BK-ABABABABABABABABABAB')
})
