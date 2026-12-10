import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Older Android WebViews do not know color-mix(): give them the stronger of the two colours instead.
function plainColour(value) {
  let out = value;
  for (let at = out.lastIndexOf('color-mix('); at >= 0; at = out.lastIndexOf('color-mix(')) {
    const parts = [''];
    let depth = 1;
    let i = at + 'color-mix('.length;
    for (; i < out.length && depth; i++) {
      const c = out[i];
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (!depth) break;
      if (c === ',' && depth === 1) parts.push(''); else parts[parts.length - 1] += c;
    }
    const strip = (s) => s.trim().replace(/\s+[\d.]+%$/, '');
    const share = Number(parts[1].match(/([\d.]+)%\s*$/)?.[1] ?? 50);
    out = out.slice(0, at) + strip(share > 35 ? parts[1] : parts[2]) + out.slice(i + 1);
  }
  return out;
}
const colourMixFallback = {
  postcssPlugin: 'colour-mix-fallback',
  Once(root, { AtRule }) {
    const rules = new Map();
    root.walkDecls((d) => {
      if (!d.value.includes('color-mix(') || d.parent.type !== 'rule') return;
      rules.set(d.parent, [...(rules.get(d.parent) || []), d]);
    });
    for (const [rule, decls] of rules) {
      const plain = rule.clone({ nodes: [] });
      for (const d of decls) plain.append(d.clone({ value: plainColour(d.value) }));
      const no = new AtRule({ name: 'supports', params: 'not (color: color-mix(in srgb, red, blue))' });
      no.append(plain);
      rule.after(no);
    }
  },
};

export default defineConfig({
  // Android 8+ devices, including ones whose WebView has not been updated for years.
  build: { target: 'chrome80', cssTarget: 'chrome80' },
  css: { postcss: { plugins: [colourMixFallback] } },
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
        globIgnores: ['**/icon-1024.png', '**/update.html'], // store listing icon and Android error page
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'image' && request.url.includes('/wallpapers/'),
            handler: 'CacheFirst',
            options: { cacheName: 'xflora-wallpapers', expiration: { maxEntries: 10 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/guide/'),
            handler: 'CacheFirst',
            options: { cacheName: 'xflora-guide', expiration: { maxEntries: 120 } },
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
