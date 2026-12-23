import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/temerova-academy/',

  worker: {
    format: 'es',
  },

  optimizeDeps: {
    exclude: ['@electric-sql/pglite'],
  },

  build: {
    chunkSizeWarningLimit: 2000,
  },

  plugins: [
    VitePWA({
      registerType: 'autoUpdate',

      workbox: {
        globPatterns: [
          '**/*.{js,css,html,wasm,data,svg,png,webp,woff2}',
        ],
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
      },

      manifest: {
        name: 'Temerova Academy',
        short_name: 'Academy',
        lang: 'ru',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',

        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
});