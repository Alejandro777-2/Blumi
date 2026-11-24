import { defineConfig } from '@playwright/test'

// E2E (navigation, consistency) and responsive checks against the production build. Uses the locally installed Chrome (no browser download).
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  // The full suite runs ~100 Chrome tabs in parallel; animated steps can take longer than the 5 s default under load.
  expect: { timeout: 10_000 },
  timeout: 60_000, // long flows (pay, presenter) take 10-15 s alone and more under full parallel load
  reporter: 'list',
  globalTeardown: './tests/responsive-report.ts',
  use: { baseURL: 'http://localhost:4318', channel: 'chrome' },
  webServer: { command: 'npx vite preview --port 4318 --strictPort', url: 'http://localhost:4318', reuseExistingServer: false },
})
