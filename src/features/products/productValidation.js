export const productStatuses = ['draft', 'active', 'archived']
export const productPageSize = 10

export function normalizeTitle(title) {
  return title.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en')
}

export function pesosToCentavos(value) {
  const text = String(value).trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null
  const [pesos, cents = ''] = text.split('.')
  const total = Number(pesos) * 100 + Number(cents.padEnd(2, '0'))
  return Number.isSafeInteger(total) ? total : null
}

export function makeSku(bytes = crypto.getRandomValues(new Uint8Array(10))) {
  return `BK-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()}`
}

export function validateProduct(input) {
  const title = typeof input.title === 'string' ? input.title.trim().replace(/\s+/g, ' ') : ''
  const author = typeof input.author === 'string' ? input.author.trim() : ''
  const edition = typeof input.edition === 'string' ? input.edition.trim() : ''
  const description = typeof input.description === 'string' ? input.description.trim() : ''
  const imageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : ''
  const mangaId = typeof input.mangaId === 'string' ? input.mangaId.trim().toLowerCase() : ''
  const genres = Array.isArray(input.genres)
    ? [...new Set(input.genres.map((genre) => typeof genre === 'string' ? genre.trim().toLowerCase() : ''))].filter(Boolean)
    : []
  const errors = {}
  if (!title || title.length > 160) errors.title = 'Enter a title (up to 160 characters).'
  if (!author || author.length > 160) errors.author = 'Enter the author (up to 160 characters).'
  if (!edition || edition.length > 100) errors.edition = 'Enter the physical edition (up to 100 characters).'
  if (description.length > 5000) errors.description = 'Keep the description under 5,000 characters.'
  if (genres.length > 12 || genres.some((genre) => genre.length > 50)) errors.genres = 'Use up to 12 genres, each under 50 characters.'
  if (!Number.isSafeInteger(input.volume) || input.volume < 1) errors.volume = 'Volume must be a positive whole number.'
  if (!Number.isSafeInteger(input.price) || input.price < 0) errors.price = 'Enter a valid price in PHP.'
  if (!Number.isSafeInteger(input.stock) || input.stock < 0) errors.stock = 'Stock must be a nonnegative whole number.'
  if (!productStatuses.includes(input.status)) errors.status = 'Select a valid product status.'
  if (imageUrl) {
    try {
      const url = new URL(imageUrl)
      if (url.protocol !== 'https:' || url.username || url.password || imageUrl.length > 2048) throw new Error('Invalid URL')
    } catch {
      errors.imageUrl = 'Use an external HTTPS image URL.'
    }
  }
  if (mangaId && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(mangaId)) {
    errors.mangaId = 'Enter a valid MangaDex ID or leave it empty.'
  }
  return {
    errors,
    data: Object.keys(errors).length ? null : {
      title, titleNormalized: normalizeTitle(title), author, description, genres,
      volume: input.volume, edition, price: input.price, currency: 'PHP',
      stock: input.stock, imageUrl, mangaId, status: input.status,
    },
  }
}
