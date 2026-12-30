const transitions = {
  placed: ['processing', 'cancelled'],
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['completed'],
  completed: [],
  cancelled: [],
}

export function validOrderStatus(status) {
  return typeof status === 'string' && Object.hasOwn(transitions, status)
}

export function orderTransition(current, next) {
  if (!validOrderStatus(next) || !Object.hasOwn(transitions, current)) return 'invalid'
  if (current === next) return 'unchanged'
  return transitions[current].includes(next) ? 'allowed' : 'invalid'
}
