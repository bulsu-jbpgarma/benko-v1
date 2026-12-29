import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { mangaPageSize, mangaQuery } from './src/features/manga/services/mangaDex.js'

const proxy = {
  '^/api/mangadex/manga(?:\\?|$)': mangaDexProxy('https://api.mangadex.org', (path) => {
    const params = new URLSearchParams(path.split('?')[1])
    const page = Number(params.get('offset')) / mangaPageSize + 1
    return `/manga?${mangaQuery(params.get('title')?.trim(), page)}`
  }),
  '^/api/mangadex/covers/[0-9a-f-]{36}/[\\w-]+\\.(?:jpe?g|png|webp|gif|avif)\\.(?:256|512)\\.jpg$':
    mangaDexProxy('https://uploads.mangadex.org', (path) => path.replace(/^\/api\/mangadex/, '')),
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
        request.setHeader('User-Agent', 'Mangaquilla/1.0 (local development preview)')
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
})
