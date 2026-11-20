/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // relative asset URLs: works on Vercel and under a GitHub Pages subpath
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
