import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Прокси /api на бэкенд FastAPI, чтобы избежать CORS в разработке
// и обращаться к API по относительным путям.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
