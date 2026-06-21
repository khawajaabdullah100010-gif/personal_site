import { defineConfig } from 'wite'

export default defineConfig({
  plugins: [],
  server: {
    open: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
