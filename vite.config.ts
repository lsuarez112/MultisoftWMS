import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/auth': {
        target: 'http://192.168.1.10:88',
        changeOrigin: true,
        xfwd: true,
      },
      '/getData': {
        target: 'http://192.168.1.10:88',
        changeOrigin: true,
        xfwd: true,
      },
      '/config': {
        target: 'http://192.168.1.10:88',
        changeOrigin: true,
        xfwd: true,
      }
    }
  }
})