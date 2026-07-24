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
        target: process.env.VITE_BACKEND_TARGET || 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
