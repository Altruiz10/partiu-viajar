import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/** Cabeçalhos que valem para todas as páginas: o primeiro bloco de `public/_headers`, o arquivo lido pela Cloudflare Pages. */
const cabecalhos = Object.fromEntries(
  readFileSync('public/_headers', 'utf8').split('\n\n')[0]!.split('\n').flatMap((l) => {
    const m = /^ {2}([\w-]+): (.+)$/.exec(l)
    return m ? [[m[1]!, m[2]!]] : []
  }),
)

// Uso sem internet (FR-038). O app, as fontes e os textos ficam guardados na primeira visita; listas de cidades e fotos
// do catálogo, quando a pessoa as abre. Blocos do mapa não: as regras do OpenStreetMap não aceitam baixar o mapa para usar sem internet.
const umAno = 365 * 24 * 60 * 60

export default defineConfig({
  // A montagem conferida aqui responde como a publicada: mesma política de segurança (contracts/fontes-externas.md).
  preview: { headers: cabecalhos },
  build: { assetsInlineLimit: 0 }, // Arquivo embutido no código exigiria afrouxar a política de segurança.
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      // O app instalado (FR-036): nome, cores e ícones. O idioma é o que o app abre na primeira vez.
      manifest: {
        id: '/', name: 'Partiu Viajar', short_name: 'Partiu Viajar', description: 'Swipe places, get a day-by-day trip plan.', lang: 'en',
        start_url: '/', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#d3125b',
        icons: [
          { src: '/icones/192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icones/512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icones/mascara-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      includeManifestIcons: false, // Quem usa os ícones é o sistema, na hora de instalar; não precisam ocupar o aparelho.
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
