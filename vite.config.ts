import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import type {} from 'vite-react-ssg'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  ssgOptions: {
    entry: 'src/main.tsx',
    script: 'async',
    formatting: 'none',
    dirStyle: 'nested',
    includeAllRoutes: false,
    crittersOptions: false,
  },
})
