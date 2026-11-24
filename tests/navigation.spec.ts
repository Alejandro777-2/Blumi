// In-app navigation: hash routes, back never leaves the app, state guards, host toasts.
import { test, expect, type Page } from '@playwright/test'
import { startDemo } from './helpers'

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

const path = (page: Page) => page.evaluate(() => window.location.hash.slice(1) || '/')
const title = (page: Page) => page.locator('.prod-top .title')

test('home → racha → progreso, then "<" and browser back return step by step and never leave', async ({ page }) => {
  await startDemo(page)
  await page.locator('.blumi-card').click()
  await expect(title(page)).toHaveText('Mi racha')
  await page.locator('.streak-stat').click()
  await expect(title(page)).toHaveText('Mi progreso')

  await page.locator('.prod-top .back').click()
  await expect(title(page)).toHaveText('Mi racha')
  await page.goBack()
  await expect(page.locator('.blu-logo')).toBeVisible()
  expect(await path(page)).toBe('/')

  // Back on home stays on home (inside the app), however many times
  for (let i = 0; i < 3; i++) {
    await page.goBack().catch(() => {})
    await expect(page.locator('.blu-logo')).toBeVisible()
  }
  expect(page.url()).toContain('localhost')
})

test('deep link: back goes to home instead of leaving', async ({ page }) => {
  await startDemo(page, '/recompensas')
  await expect(title(page)).toHaveText('Recompensas')
  await page.locator('.prod-top .back').click()
  await expect(page.locator('.blu-logo')).toBeVisible()
  await page.goBack().catch(() => {})
  await expect(page.locator('.blu-logo')).toBeVisible()
})

test('graph: multiplier → nivel → recompensas', async ({ page }) => {
  await startDemo(page, '/racha')
  await page.locator('button.metric').click()
  await expect(title(page)).toHaveText('Mi nivel')
  await page.locator('.cta').click()
  await expect(title(page)).toHaveText('Recompensas')
})

test('routes that do not match the state redirect to /racha', async ({ page }) => {
  await startDemo(page)
  await page.goto('/#/racha-rota')
  await expect(title(page)).toHaveText('Mi racha')
  expect(await path(page)).toBe('/racha')
  await page.goto('/#/semana-completada')
  expect(await path(page)).toBe('/racha')
  await page.goto('/#/no-existe')
  await expect(page.locator('.blu-logo')).toBeVisible()
})

test('host elements show the blu toast and do not navigate', async ({ page }) => {
  await page.goto('/')
  await page.locator('.atajo').first().click()
  await expect(page.locator('.toast')).toHaveText('Función de la app blu actual')
  await page.locator('.nav-i', { hasText: 'Billetera' }).click()
  expect(await path(page)).toBe('/')
  await page.goBack().catch(() => {})
  await expect(page.locator('.blu-logo')).toBeVisible()
})
