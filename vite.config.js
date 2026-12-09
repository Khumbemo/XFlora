import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Registered in main.jsx, and only in browsers: the store apps ship their files inside the app.
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      // Offline: keep the app shell precached; save wallpapers and fonts the first time they load.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        globIgnores: ['**/icon-1024.png'], // store listing icon only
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
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'any',
        id: '/',
        scope: '/',
        start_url: '/',
        lang: 'en',
        dir: 'ltr',
        categories: ['productivity', 'business', 'lifestyle'],
        // PNG icons for Android, iOS and app stores; SVG for browsers that scale it.
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
        ]
      }
    })
  ]
});
