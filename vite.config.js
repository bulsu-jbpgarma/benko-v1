import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { mangaDetailPath, mangaPageSize, mangaQuery } from './src/features/manga/services/mangaDex.js'
import { getCoverUrl } from './src/features/manga/services/mangaMetadata.js'

const proxy = {
  '^/api/mangadex/manga(?:\\?|$)': mangaDexProxy('https://api.mangadex.org', (path) => {
    const params = new URLSearchParams(path.split('?')[1])
    if (params.has('id')) return mangaDetailPath(params.get('id')) ?? '/manga/invalid'
    const page = Number(params.get('offset')) / mangaPageSize + 1
    return `/manga?${mangaQuery(params.get('title')?.trim(), page)}`
  }),
  '^/api/mangadex/covers(?:\\?|$)': mangaDexProxy('https://api.mangadex.org', (path) => {
    const params = new URLSearchParams(path.split('?')[1])
    const manga = params.get('manga') || ''
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(manga)) return '/cover'
    return `/cover?limit=100&manga[]=${encodeURIComponent(manga)}&order[volume]=asc`
  }),
  '^/api/mangadex/cover(?:\\?|$)': mangaDexProxy('https://uploads.mangadex.org', (path) => {
    const params = new URLSearchParams(path.split('?')[1])
    const manga = params.get('manga') || ''
    const file = params.get('file') || ''
    const url = getCoverUrl({ id: manga, cover: { fileName: file } }, Number(params.get('size')))
    return url ? new URL(url).pathname : '/not-found'
  }),
}

function mangaDexProxy(target, rewrite) {
  return {
    target,
    changeOrigin: true,
    bypass(request) {
      if (request.method !== 'GET') return false
    },
    rewrite,
    configure(server) {
      server.on('proxyReq', (request) => {
        for (const header of ['cookie', 'authorization', 'origin', 'referer', 'via']) request.removeHeader(header)
        request.setHeader('User-Agent', 'Benko/1.0 (local development preview)')
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
})
