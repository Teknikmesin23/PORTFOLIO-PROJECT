import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'spotify-playlist-dev-api',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/api/spotify-playlist', async (req, res) => {
            try {
              const mod = await import('./netlify/functions/spotify-playlist.mjs');
              const proto = req.headers['x-forwarded-proto'] || 'http';
              const host = req.headers.host || 'localhost:3000';
              const request = new Request(`${proto}://${host}${req.originalUrl || '/api/spotify-playlist'}`, {
                method: req.method || 'GET',
              });
              const response = await mod.default(request);
              res.statusCode = response.status;
              response.headers.forEach((value, key) => {
                res.setHeader(key, value);
              });
              const body = await response.text();
              res.end(body);
            } catch {
              res.statusCode = 502;
              res.setHeader('content-type', 'application/json; charset=utf-8');
              res.end(
                JSON.stringify({
                  error: 'Metadata playlist Spotify sedang tidak dapat dimuat. Silakan coba lagi.',
                  errorCode: 'spotify_unavailable',
                })
              );
            }
          });
        },
      },
      {
        name: 'berkshire-letter-dev-api',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/api/berkshire-letter', async (req, res) => {
            try {
              const mod = await import('./netlify/functions/berkshire-letter.mjs');
              const proto = req.headers['x-forwarded-proto'] || 'http';
              const host = req.headers.host || 'localhost:3000';
              const request = new Request(`${proto}://${host}${req.originalUrl || '/api/berkshire-letter'}`, {
                method: req.method || 'GET',
              });
              const response = await mod.default(request);
              res.statusCode = response.status;
              response.headers.forEach((value, key) => {
                if (key.toLowerCase() === 'content-encoding' || key.toLowerCase() === 'content-length') return;
                res.setHeader(key, value);
              });
              const buf = Buffer.from(await response.arrayBuffer());
              res.end(buf);
            } catch {
              res.statusCode = 502;
              res.setHeader('content-type', 'text/plain; charset=utf-8');
              res.end('Could not load shareholder letter');
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
      dedupe: ['react', 'react-dom'],
    },
    build: {
      chunkSizeWarningLimit: 950,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/three/')) return 'three';
            if (id.includes('/maplibre-gl/')) return 'maplibre';
            if (id.includes('/pdf-lib/') || id.includes('/@pdf-lib/')) return 'pdf';
            if (id.includes('/motion/') || id.includes('/framer-motion/')) return 'motion';
            if (id.includes('/@supabase/')) return 'supabase';
            return undefined;
          },
        },
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react/jsx-runtime', 'motion/react', 'lucide-react'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
