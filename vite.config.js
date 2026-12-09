import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      // Offline: keep the app shell precached; save wallpapers and fonts the first time they load.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg}'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image' && request.url.includes('/wallpapers/'),
            handler: 'CacheFirst',
            options: { cacheName: 'xflora-wallpapers', expiration: { maxEntries: 10 } },
          },
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: { cacheName: 'xflora-fonts', expiration: { maxEntries: 40 } },
          },
        ],
      },
      manifest: {
        name: 'XFlora – Florist Planner',
        short_name: 'XFlora',
        description: 'Planting calendar, flower recommendations, plant ID, weeds and diseases for florists.',
        theme_color: '#fde4ea',
        background_color: '#fde4ea',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      }
    })
  ]
});
