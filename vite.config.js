import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    base: './',
    plugins: [react()],
    server: {
        proxy: {
            "/api": {
                target: "https://api.teacoop.lk",
                changeOrigin: true,
                secure: false,
            },
        },
    },
    root: 'src/renderer',
    build: {
        outDir: '../../dist/renderer',
    },
    resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  }
})
