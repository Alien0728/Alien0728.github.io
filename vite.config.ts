/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// User site (Alien0728.github.io) is served from the domain root.
export default defineConfig({
  base: '/',
  plugins: [vue()],
  test: {
    // The Worker in /worker has its own tests and config.
    include: ['src/**/*.test.ts'],
    environment: 'happy-dom',
    // Vitest blanks CSS by default; src/structure.test.ts reads style.css's rules.
    css: { include: [/\/src\/style\.css/] },
  },
})
