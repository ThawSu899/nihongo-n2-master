import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

import fs from 'fs';

function copyCurriculumContentPlugin(): import('vite').Plugin {
  return {
    name: 'copy-curriculum-content',
    generateBundle() {
      const contentDir = path.resolve(import.meta.dirname, 'content');
      const addFiles = (dir: string, baseDir: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
          if (entry.isDirectory()) {
            addFiles(fullPath, baseDir);
          } else if (entry.isFile() && entry.name.endsWith('.json')) {
            const content = fs.readFileSync(fullPath, 'utf-8');
            this.emitFile({
              type: 'asset',
              fileName: `content/${relPath}`,
              source: content,
            });
          }
        }
      };
      if (fs.existsSync(contentDir)) {
        addFiles(contentDir, contentDir);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      copyCurriculumContentPlugin(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: 'script',
        manifest: false,
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'icon.svg',
          'manifest.webmanifest',
          'sw-notifications.js',
        ],
        workbox: {
          importScripts: ['/sw-notifications.js'],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          globIgnores: [
            '**/content/**',
            '**/assets/kanji-catalog-*.js',
            '**/assets/kanji-gap-*.js',
            '**/assets/shard-*.js',
            '**/assets/n[2345].l*.js',
            '**/assets/noto-serif-jp-*.woff2',
          ],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MiB cap; large packs & kanji shards cache at runtime
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: false,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            // 1. Google Fonts stylesheets (Cache-First)
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // 2. Google Fonts webfonts (Cache-First)
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-webfonts',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // 2. Local self-hosted fonts including Noto Serif JP CJK subsets (Cache-First)
            {
              urlPattern: /\.(?:woff2|woff)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'nihongo-local-fonts-cache',
                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // 3. Audio files - Choukai, Vocab & Kana sound files (Cache-First)
            {
              urlPattern: /\.(?:mp3|wav|ogg|m4a|aac)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'nihongo-audio-cache',
                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 90, // 90 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
                rangeRequests: true,
              },
            },
            // 4. Curriculum JSON Packs & Chunks (N5, N4, N3, N2) (Cache-First)
            {
              urlPattern: ({ url }) =>
                url.pathname.includes('/content/') ||
                url.pathname.endsWith('.json') ||
                url.pathname.match(/\/assets\/n[2345]\.l\d+/),
              handler: 'CacheFirst',
              options: {
                cacheName: 'nihongo-curriculum-cache',
                expiration: {
                  maxEntries: 400,
                  maxAgeSeconds: 60 * 60 * 24 * 90, // 90 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // 5. App UI Assets - Scripts, Stylesheets, Workers (Cache-First for production hashed bundles only)
            {
              urlPattern: ({ request, url }) =>
                (request.destination === 'script' ||
                  request.destination === 'style' ||
                  request.destination === 'worker') &&
                !url.pathname.startsWith('/src/') &&
                !url.pathname.startsWith('/@') &&
                !url.pathname.includes('/node_modules/.vite/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'nihongo-assets-cache',
                expiration: {
                  maxEntries: 400,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            // 6. Static UI Images and Icons (Cache-First)
            {
              urlPattern: ({ request, url }) =>
                request.destination === 'image' ||
                url.pathname.match(/\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i),
              handler: 'CacheFirst',
              options: {
                cacheName: 'nihongo-images-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 60, // 60 days
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('framer-motion')) return 'vendor-motion';
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('dexie') || id.includes('ts-fsrs')) return 'vendor-data';
              if (id.includes('zod')) return 'vendor-validation';
              if (id.includes('wanakana')) return 'vendor-wanakana';
              if (id.includes('@google/genai')) return 'vendor-genai';
              if (id.includes('react')) return 'vendor-react';
            }
            if (id.includes('curriculum-map.json')) return 'curriculum-map';
            if (id.includes('kanji-gap-part1')) return 'kanji-gap-part1';
            if (id.includes('kanji-gap-part2')) return 'kanji-gap-part2';
            if (id.includes('kanji-gap-part3')) return 'kanji-gap-part3';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    test: {
      maxWorkers: 4,
      testTimeout: 15000,
    },
  };
});
