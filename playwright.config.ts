import { defineConfig } from '@playwright/test'

// Responsive checks against the production build. Uses the locally installed Chrome (no browser download).
export default defineConfig({
  testDir: 'tests',
  testMatch: 'responsive.spec.ts',
  fullyParallel: true,
  reporter: 'list',
  globalTeardown: './tests/responsive-report.ts',
  use: { baseURL: 'http://localhost:4318', channel: 'chrome' },
  webServer: { command: 'npx vite preview --port 4318 --strictPort', url: 'http://localhost:4318', reuseExistingServer: false },
})
