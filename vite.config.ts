import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const isDev = command === 'serve' || mode === 'development';
  const isProd = command === 'build' || mode === 'production';

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
    
    // Configuración base diferente según el entorno
    base: isDev ? '/' : './',
    
    // Configuración específica para desarrollo
    ...(isDev && {
      server: {
        host: true,
        port: 5173,
        proxy: {
          '/api/auth': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/picking': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/pickingcontrol': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/packing': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/packingcontrol': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/config': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/api/remito': {
            target: 'http://localhost:30501',
            changeOrigin: true,
            xfwd: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          }
        }
      }
    }),
    
    // Configuración específica para producción
    ...(isProd && {
      build: {
        sourcemap: false, // Deshabilitar source maps para reducir tamaño
        minify: 'esbuild', // Minificar código con esbuild (más rápido)
        rollupOptions: {
          output: {
            // Optimizaciones para producción
            manualChunks: {
              vendor: ['react', 'react-dom'],
              router: ['react-router-dom']
            }
          }
        }
      }
    })
  };
});