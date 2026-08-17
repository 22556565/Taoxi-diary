import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

function resetDevelopmentServiceWorker(): Plugin {
  return {
    name: 'taoxi-reset-development-service-worker',
    configureServer(server) {
      server.middlewares.use('/sw.js', (_request, response) => {
        response.statusCode = 200
        response.setHeader('Content-Type', 'application/javascript; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(`
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim()
    const windows = await self.clients.matchAll({ type: 'window' })
    await self.registration.unregister()
    await Promise.all(windows.map((client) => client.navigate(client.url)))
  })())
})
`)
      })
    },
  }
}

export default defineConfig({
  plugins: [resetDevelopmentServiceWorker(), react(), VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Taoxi日记', short_name: 'Taoxi日记', description: 'A Private Life Journal', theme_color: '#ffffff', background_color: '#f5f5f3', display: 'standalone', lang: 'zh-CN', icons: [] }, workbox: { navigateFallback: '/index.html' } })],
})
