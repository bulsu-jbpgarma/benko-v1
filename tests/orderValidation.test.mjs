import { test } from 'node:test'
import assert from 'node:assert/strict'
import { orderLine, readLimitedJson, validateContact } from '../api/orders/orderValidation.js'
import { GET, POST } from '../api/orders/index.js'

const contact = {
  email: 'fictional@example.test', phone: '09171234567', firstName: 'Test', lastName: 'Reader',
  province: 'Cebu', city: 'Cebu City', barangay: 'Lahug', street: 'Example Lane', postalCode: '6000',
}
const product = { status: 'active', stock: 3, price: 59900, currency: 'PHP' }

test('validates contact and rejects malformed or missing shipping information', () => {
  assert.deepEqual(validateContact(contact), contact)
  assert.equal(validateContact({ ...contact, postalCode: '12345' }), null)
  assert.equal(validateContact({ ...contact, street: '' }), null)
  assert.equal(validateContact({ ...contact, phone: 'abc' }), null)
})

test('calculates from authoritative integer centavos and rejects stock/price changes', () => {
  assert.equal(orderLine(product, 2, 59900), 119800)
  assert.throws(() => orderLine(product, 4, 59900), /insufficient stock/)
  assert.throws(() => orderLine(product, 0, 59900), /unavailable/)
  assert.throws(() => orderLine(product, 1, 1), /price changed/)
  assert.throws(() => orderLine({ ...product, status: 'archived' }, 1, 59900), /unavailable/)
  assert.throws(() => orderLine({ ...product, price: Number.MAX_SAFE_INTEGER }, 2, Number.MAX_SAFE_INTEGER), /total is invalid/)
})

test('unconfigured order API fails closed without exposing server details', async () => {
  const keys = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY', 'ORDER_SHIPPING_FEE_CENTAVOS']
  const saved = keys.map((key) => process.env[key])
  try {
    keys.forEach((key) => { delete process.env[key] })
    assert.deepEqual(await (await GET()).json(), { available: false, shippingFee: null })
    const response = await POST(new Request('https://example.test/api/orders', { method: 'POST' }))
    assert.equal(response.status, 503)
  } finally {
    keys.forEach((key, index) => { if (saved[index] !== undefined) process.env[key] = saved[index] })
  }
})

test('rejects malformed and oversized streamed requests before parsing', async () => {
  const request = (body) => new Request('https://example.test/api/orders', { method: 'POST', body })
  assert.deepEqual(await readLimitedJson(request('{"ok":true}'), 32), { ok: true })
  await assert.rejects(readLimitedJson(request('{broken'), 32), SyntaxError)
  await assert.rejects(readLimitedJson(request('é'.repeat(20)), 32), RangeError)
})
