import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'https://attendx-kat-backend.onrender.com',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
