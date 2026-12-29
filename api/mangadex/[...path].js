import { mangaPageSize, mangaQuery } from '../../src/features/manga/services/mangaDex.js'

const userAgent = 'Benko/1.0 (physical manga catalog preview)'
const coverPattern = /^covers\/[0-9a-f-]{36}\/[\w-]+\.(?:jpe?g|png|webp|gif|avif)\.(?:256|512)\.jpg$/i

function upstreamFor(pathname, searchParams) {
  if (pathname === 'manga') {
    const title = searchParams.get('title')?.trim() || ''
    const offset = Number(searchParams.get('offset')) || 0
    const page = Math.floor(offset / mangaPageSize) + 1
    return `https://api.mangadex.org/manga?${mangaQuery(title, page)}`
  }

  if (coverPattern.test(pathname)) {
    return `https://uploads.mangadex.org/${pathname}`
  }

  return null
}

export const config = { runtime: 'nodejs' }

export async function GET(request) {
  const url = new URL(request.url)
  const path = url.pathname.replace(/^\/api\/mangadex\//, '')
  const upstream = upstreamFor(path, url.searchParams)
  if (!upstream) return new Response('Not found', { status: 404 })

  const headers = new Headers({
    Accept: path === 'manga' ? 'application/json' : 'image/avif,image/webp,image/jpeg,image/png,*/*;q=0.8',
    'User-Agent': userAgent,
  })

  if (path !== 'manga') {
    headers.set('Referer', 'https://mangadex.org/')
  }

  try {
    const response = await fetch(upstream, { headers, signal: AbortSignal.timeout(10000) })
    const out = new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') || 'application/octet-stream',
        'Cache-Control': path === 'manga'
          ? 'public, max-age=300, s-maxage=3600'
          : 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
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
