import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// szll_way/frontend 와 동일한 로컬 세팅
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 4000,
    proxy: {
      '/api': {
        // Use 127.0.0.1 — on macOS, localhost:5000 often hits AirPlay (Control Center) → 403
        target: process.env.VITE_BACKEND_TARGET || 'http://127.0.0.1:5000',
        changeOrigin: true,
        secure: false,
        // Keep SSE / streaming chat responses unbuffered
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes, req) => {
            if (req.url?.includes('/agent/chat/stream')) {
              proxyRes.headers['cache-control'] = 'no-cache, no-transform'
              proxyRes.headers['x-accel-buffering'] = 'no'
            }
          })
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
