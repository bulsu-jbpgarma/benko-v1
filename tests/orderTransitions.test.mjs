import { test } from 'node:test'
import assert from 'node:assert/strict'
import { orderTransition, validOrderStatus } from '../api/orders/statusTransitions.js'

test('orders move forward through the fulfillment lifecycle only', () => {
  for (const [from, to] of [
    ['pending', 'processing'], ['placed', 'processing'], ['processing', 'shipped'],
    ['shipped', 'delivered'], ['delivered', 'completed'],
  ]) assert.equal(orderTransition(from, to), 'allowed')
  for (const [from, to] of [
    ['pending', 'shipped'], ['processing', 'pending'], ['shipped', 'processing'],
    ['completed', 'pending'], ['cancelled', 'processing'], ['other', 'pending'],
  ]) assert.equal(orderTransition(from, to), 'invalid')
})

test('cancellation is limited to unfulfilled orders and repeat transitions do nothing', () => {
  for (const status of ['placed', 'pending', 'processing']) {
    assert.equal(orderTransition(status, 'cancelled'), 'allowed')
  }
  for (const status of ['shipped', 'delivered', 'completed']) {
    assert.equal(orderTransition(status, 'cancelled'), 'invalid')
  }
  for (const status of ['placed', 'pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled']) {
    assert.equal(orderTransition(status, status), 'unchanged')
  }
  assert.equal(validOrderStatus('admin'), false)
  assert.equal(orderTransition('pending', 'admin'), 'invalid')
})
