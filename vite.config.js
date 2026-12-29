import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [VitePWA({
    registerType: 'prompt',
    includeAssets: ['icon.svg', 'apple-touch-icon.png'],
    manifest: {
      name: 'Sora Dash',
      short_name: 'Sora Dash',
      description: 'Anime-style endless runner through five Japanese cities',
      display: 'fullscreen',
      background_color: '#1d1440',
      theme_color: '#1d1440',
      categories: ['games'],
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html}'],
      clientsClaim: true,
      runtimeCaching: [{
        urlPattern: /\/(avatars|materials|sky|splash)\/|\.woff2$/,
        handler: 'CacheFirst',
        options: { cacheName: 'game-files', matchOptions: { ignoreVary: true }, cacheableResponse: { statuses: [200] } },
      }],
    },
  })],
});
