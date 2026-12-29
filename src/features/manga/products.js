export const placeholderPrice = 59900

// Local demo inventory. Cover artwork is not a verified photo of either English edition.
export const products = [
  {
    id: 'one-piece-1',
    mangaId: 'a1c7c817-4e59-43b7-9365-09675a149a6f',
    sku: 'MQ-OP-001-EN',
    price: 69900,
    stock: 6,
    volume: 1,
    edition: 'English paperback',
  },
  {
    id: 'frieren-1',
    mangaId: 'b0b721ff-c388-4486-aa0f-c2b0bb321512',
    sku: 'MQ-FBJ-001-EN',
    price: 74900,
    stock: 4,
    volume: 1,
    edition: 'English paperback',
    newArrival: true,
  },
]

export function getProduct(mangaId) {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(mangaId ?? '')) return undefined

  return products.find((product) => product.mangaId === mangaId) ?? {
    id: `demo-${mangaId}`,
    mangaId,
    price: placeholderPrice,
    stock: 10,
    volume: 1,
    edition: 'Demo paperback',
    demo: true,
  }
}

export function getCartProduct(id) {
  if (id.startsWith('demo-')) return getProduct(id.slice(5))
  return products.find((product) => product.id === id)
}
