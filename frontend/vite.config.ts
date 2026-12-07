import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'The Diome',
          short_name: 'The Diome',
          description: 'AI-Powered Waste Classification',
          theme_color: '#4caf50',
          background_color: '#ffffff',
          display: 'standalone',
          icons: [
            {
              src: '/icon.svg',
              sizes: '192x192 512x512',
              type: 'image/svg+xml',
              purpose: 'any maskable'
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
            maps: ['leaflet', 'react-leaflet'],
            ui: ['lucide-react', 'motion', 'react-hot-toast'],
          },
        },
      },
    },
    server: {
      fs: {
        allow: ['..']
      },
      hmr: process.env.DISABLE_HMR !== 'true'
    },
    envDir: '..',
  };
});
