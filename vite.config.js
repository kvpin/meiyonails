import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const p = (f) => fileURLToPath(new URL(f, import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: p('./index.html'), admin: p('./admin/index.html') } } },
})