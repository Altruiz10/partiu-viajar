import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Uso sem internet (FR-038). O app, as fontes e os textos ficam guardados na primeira visita; listas de cidades e fotos
// do catálogo, quando a pessoa as abre. Blocos do mapa não: as regras do OpenStreetMap não aceitam baixar o mapa para usar sem internet.
const umAno = 365 * 24 * 60 * 60

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      manifest: false, // O nome e os ícones do app instalado são da história 6.
      workbox: {
        // As quatro fotos são as capas da tela inicial.
        globPatterns: ['**/*.{html,js,css,woff2}', 'icone.svg', 'fotos/{copa,luz,eiffel,bbridge}-1.jpg'],
        runtimeCaching: [
          { urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/destinos/'), handler: 'StaleWhileRevalidate', options: { cacheName: 'destinos', expiration: { maxEntries: 60 } } },
          { urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/fotos/'), handler: 'CacheFirst', options: { cacheName: 'fotos', expiration: { maxEntries: 200, maxAgeSeconds: umAno } } },
        ],
      },
    }),
  ],
})
