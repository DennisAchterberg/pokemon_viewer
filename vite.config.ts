/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const DAY = 24 * 60 * 60

export default defineConfig({
  // Relative asset paths work under any sub-folder, e.g. GitHub Pages.
  base: './',
  plugins: [
    react(),
    // Generates the web app manifest and a Workbox service worker (a script the
    // browser runs between the app and the network, used here for caching).
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Pokédex',
        short_name: 'Pokédex',
        description: 'A retro Pokédex built on PokéAPI',
        theme_color: '#e03855',
        background_color: '#e03855',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/pokeapi\.co\/api\/v2\/.*/,
            // Answer from cache at once, then refresh the cache in the background.
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'pokeapi-data',
              expiration: { maxEntries: 4000, maxAgeSeconds: 30 * DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern:
              /^https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/.*\.png$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'pokemon-sprites',
              expiration: { maxEntries: 1500, maxAgeSeconds: 90 * DAY },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
