const mangaIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const coverFilePattern = /^[\w-]+\.(?:jpe?g|png|webp|gif|avif)$/i

export function isMangaId(id) {
  return typeof id === 'string' && mangaIdPattern.test(id)
}

const list = (value) => Array.isArray(value) ? value : []
const text = (value) => typeof value === 'string' ? value.trim() : ''

function localized(value) {
  if (!value || typeof value !== 'object') return ''
  return text(value.en) || Object.values(value).map(text).find(Boolean) || ''
}

export function toMangaMetadata(entry) {
  if (entry?.type !== 'manga' || !mangaIdPattern.test(text(entry.id)) || !entry.attributes) return null

  const attributes = entry.attributes
  const englishTitle = list(attributes.altTitles).map((title) => text(title?.en)).find(Boolean)
  const title = text(attributes.title?.en) || englishTitle || localized(attributes.title)
  if (!title) return null

  const relationships = list(entry.relationships)
  const cover = relationships.find((item) => item?.type === 'cover_art')
  const fileName = text(cover?.attributes?.fileName)
  return {
    id: entry.id,
    title,
    createdAt: Date.parse(attributes.createdAt) || 0,
    description: localized(attributes.description),
    authors: [...new Set(relationships.filter((item) => item?.type === 'author')
      .map((item) => text(item.attributes?.name)).filter(Boolean))],
    genres: [...new Set(list(attributes.tags).filter((tag) => tag?.attributes?.group === 'genre')
      .map((tag) => localized(tag.attributes.name)).filter(Boolean))],
    cover: coverFilePattern.test(fileName) ? {
      id: text(cover.id),
      fileName,
      volume: text(cover.attributes.volume),
      locale: text(cover.attributes.locale),
    } : null,
  }
}

export function getCoverUrl(manga, size = 256) {
  const fileName = manga?.cover?.fileName
  if (!mangaIdPattern.test(text(manga?.id)) || !coverFilePattern.test(text(fileName))) return null
  return `https://uploads.mangadex.org/covers/${manga.id}/${fileName}.${size === 512 ? 512 : 256}.jpg`
}

// Single-segment proxy path so Vercel always routes it to the API function.
export function getCoverProxyUrl(manga, size = 256) {
  const fileName = manga?.cover?.fileName
  if (!mangaIdPattern.test(text(manga?.id)) || !coverFilePattern.test(text(fileName))) return null
  const params = new URLSearchParams({
    manga: text(manga.id),
    file: text(fileName),
    size: size === 512 ? '512' : '256',
  })
  return `/api/mangadex/cover?${params}`
}

export function getSavedCoverProxyUrl(value, size = 256) {
  if (typeof value !== 'string') return null
  const match = value.match(/^https:\/\/uploads\.mangadex\.org\/covers\/([0-9a-f-]{36})\/(.+?)(?:\.(?:256|512)\.jpg)?$/i)
  if (!match || !isMangaId(match[1]) || !coverFilePattern.test(match[2])) return null
  return getCoverProxyUrl({ id: match[1], cover: { fileName: match[2] } }, size)
}
