import { mangaDetailPath, mangaPageSize, mangaQuery } from '../../src/features/manga/services/mangaDex.js'
import { getCoverUrl } from '../../src/features/manga/services/mangaMetadata.js'

const userAgent = 'Benko/1.0 (physical manga catalog preview)'

function upstreamFor(pathname, searchParams) {
  if (pathname === 'manga') {
    if (searchParams.has('id')) {
      const detailPath = mangaDetailPath(searchParams.get('id'))
      return detailPath ? `https://api.mangadex.org${detailPath}` : null
    }
    const title = searchParams.get('title')?.trim() || ''
    const offset = Number(searchParams.get('offset')) || 0
    const page = Math.floor(offset / mangaPageSize) + 1
    return `https://api.mangadex.org/manga?${mangaQuery(title, page)}`
  }

  if (pathname === 'cover') {
    const manga = searchParams.get('manga')?.trim() || ''
    const file = searchParams.get('file')?.trim() || ''
    return getCoverUrl({ id: manga, cover: { fileName: file } }, Number(searchParams.get('size')))
  }

  if (pathname === 'covers') {
    const manga = searchParams.get('manga')?.trim() || ''
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(manga)) return null
    const params = new URLSearchParams({ limit: '100' })
    params.append('manga[]', manga)
    params.set('order[volume]', 'asc')
    return `https://api.mangadex.org/cover?${params}`
  }

  return null
}

export const config = { runtime: 'nodejs' }

export async function GET(request) {
  const url = new URL(request.url)
  const path = url.pathname.replace(/^\/api\/mangadex\//, '')
  const upstream = upstreamFor(path, url.searchParams)
  if (!upstream) return new Response('Not found', { status: 404 })

   const isCover = path === 'cover'
  const headers = new Headers({
    Accept: isCover ? 'image/avif,image/webp,image/jpeg,image/png,*/*;q=0.8' : 'application/json',
    'User-Agent': userAgent,
  })

  if (isCover) headers.set('Referer', 'https://mangadex.org/')

  try {
    const response = await fetch(upstream, { headers, signal: AbortSignal.timeout(10000) })
    const out = new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') || (isCover ? 'application/octet-stream' : 'application/json'),
        'Cache-Control': !response.ok ? 'no-store' : isCover
          ? 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
          : 'public, max-age=300, s-maxage=3600',
      },
    })

    if (response.status === 429) {
      for (const name of ['Retry-After', 'X-RateLimit-Retry-After']) {
        const value = response.headers.get(name)
        if (value) out.headers.set(name, value)
      }
    }
    return out
  } catch {
    return new Response('MangaDex is unavailable right now.', { status: 502 })
  }
}
