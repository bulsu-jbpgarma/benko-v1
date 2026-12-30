import { isMangaId, toMangaMetadata } from './mangaMetadata.js'

export const mangaPageSize = 10
export const maxMangaPages = 3

const cache = new Map()
const pending = new Map()
const cacheLifetime = 5 * 60 * 1000
const maxCacheEntries = 30
let retryAt = 0

export function mangaSearchKey(title = '') {
  return title.trim().toLowerCase()
}

function rateLimitError() {
  const seconds = Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))
  return new Error(`MangaDex is receiving too many requests. Try again in ${seconds} seconds.`)
}

function normalizePage(page) {
  return Number.isInteger(page) ? Math.min(maxMangaPages, Math.max(1, page)) : 1
}

function mangaIncludes(params = new URLSearchParams()) {
  for (const relation of ['cover_art', 'author']) params.append('includes[]', relation)
  return params
}

export function mangaDetailPath(id) {
  return isMangaId(id) ? `/manga/${id}?${mangaIncludes()}` : null
}

export function mangaQuery(title = '', page = 1) {
  const offset = (normalizePage(page) - 1) * mangaPageSize
  const params = mangaIncludes(new URLSearchParams({ limit: String(mangaPageSize) }))
  if (offset) params.set('offset', String(offset))
  for (const rating of ['safe', 'suggestive']) params.append('contentRating[]', rating)
  if (title) params.set('title', title.slice(0, 200))
  return params.toString()
}

async function fetchMetadata(params, allowMissing = false) {
  const response = await fetch(`/api/mangadex/manga?${params}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  })

  if (response.status === 429) {
    const retry = response.headers.get('Retry-After')
    const reset = Number(response.headers.get('X-RateLimit-Retry-After')) * 1000
    const now = Date.now()
    const retryAfter = retry && /^\d+$/.test(retry) ? now + Number(retry) * 1000 : Date.parse(retry)
    const until = Math.max(reset || 0, retryAfter || 0)
    retryAt = until > now ? until : now + 30000
    throw rateLimitError()
  }
  if (allowMissing && response.status === 404) return null
  if (!response.ok) throw new Error('MangaDex is unavailable right now. Please try again.')
  return response.json()
}

async function fetchManga(title, page) {
  const payload = await fetchMetadata(mangaQuery(title, page))
  if (payload?.result !== 'ok' || !Array.isArray(payload.data)) {
    throw new Error('MangaDex returned an unexpected response. Please try again.')
  }

  const entries = payload.data.map(toMangaMetadata).filter(Boolean)
  if (payload.data.length && !entries.length) {
    throw new Error('MangaDex returned manga without usable metadata. Please try again.')
  }
  const total = payload.total
  const pageCount = Number.isInteger(total) && total >= 0
    ? Math.min(maxMangaPages, Math.max(1, Math.ceil(total / mangaPageSize)))
    : page
  return { items: entries, pageCount }
}

async function cachedRequest(key, load) {
  const stored = cache.get(key)
  if (stored?.expires > Date.now()) return stored.result
  if (pending.has(key)) return pending.get(key)
  if (Date.now() < retryAt) throw rateLimitError()

  const request = load().then((result) => {
    cache.delete(key)
    cache.set(key, { result, expires: Date.now() + cacheLifetime })
    if (cache.size > maxCacheEntries) cache.delete(cache.keys().next().value)
    return result
  }).catch((error) => {
    if (error instanceof TypeError || error.name === 'TimeoutError' || error instanceof SyntaxError) {
      throw new Error('Could not load manga from MangaDex. Check your connection and try again.')
    }
    throw error
  }).finally(() => pending.delete(key))

  pending.set(key, request)
  return request
}

export function searchManga(title = '', page = 1) {
  const currentPage = normalizePage(page)
  return cachedRequest(`${mangaSearchKey(title)}:${currentPage}`, () => fetchManga(title.trim(), currentPage))
}

export function getMangaCovers(id) {
  if (!isMangaId(id)) return Promise.resolve([])
  return cachedRequest(`covers:${id}`, async () => {
    const response = await fetch(`/api/mangadex/covers?manga=${encodeURIComponent(id)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) throw new Error('Could not load volume covers from MangaDex. Please try again.')
    const payload = await response.json()
    if (payload?.result !== 'ok' || !Array.isArray(payload.data)) {
      throw new Error('MangaDex returned unexpected cover data. Please try again.')
    }
    return payload.data.map((entry) => {
      const attributes = entry?.attributes
      return {
        id: typeof entry?.id === 'string' ? entry.id : '',
        fileName: typeof attributes?.fileName === 'string' ? attributes.fileName : '',
        volume: typeof attributes?.volume === 'string' ? attributes.volume : '',
        locale: typeof attributes?.locale === 'string' ? attributes.locale : '',
      }
    }).filter((cover) => cover.id && cover.fileName)
  })
}

export function findCachedManga(id) {
  for (const { result, expires } of cache.values()) {
    if (expires <= Date.now()) continue
    const manga = result?.items?.find((entry) => entry.id === id) ?? (result?.id === id ? result : null)
    if (manga) return manga
  }
  return null
}

export async function getMangaDetails(id) {
  if (!isMangaId(id)) return null
  const cached = findCachedManga(id)
  if (cached) return cached

  return cachedRequest(`detail:${id}`, async () => {
    const payload = await fetchMetadata(new URLSearchParams({ id }), true)
    if (!payload) return null
    const manga = payload.result === 'ok' && toMangaMetadata(payload.data)
    if (!manga || manga.id !== id) throw new Error('MangaDex returned unexpected manga details. Please try again.')
    return manga
  })
}
