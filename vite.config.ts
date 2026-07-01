import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ponytail: base './' so the build works when served from any subpath (GitHub Pages, etc.)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
