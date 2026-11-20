// Purchase inside the app: "d" → Pagar con Diners → processing → approved → Blumi reacts.
import { test, expect, type Page } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

const path = (page: Page) => page.evaluate(() => window.location.hash.slice(1) || '/')

async function pay(page: Page, merchant: string) {
  await page.locator('.nav-d').click()
  const sheet = page.getByRole('dialog', { name: 'Pagar con Diners (simulación)' })
  await expect(sheet).toBeVisible()
  await sheet.locator('.pay-item', { hasText: merchant }).click()
  await expect(sheet.getByRole('heading', { name: 'Procesando' })).toBeVisible()
  await expect(sheet.getByRole('heading', { name: 'Pago aprobado' })).toBeVisible({ timeout: 3000 })
  await expect(sheet).toBeHidden({ timeout: 3000 })
}

test('the 3rd day of the week goes to /semana-completada and credits it; a 2nd purchase today does not', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.locator('.nav-d').click()
  const items = page.locator('.pay-item')
  await expect(items).toHaveText([/Café.*\$1\.75/, /Snack.*\$1\.25/, /Almuerzo.*\$3\.50/, /Cine.*\$5\.00/])
  await page.locator('.sheet-backdrop').click({ position: { x: 10, y: 10 } })
  await expect(page.locator('.pay-sheet')).toBeHidden()

  await pay(page, 'Café') // seed: Thursday, Monday + Wednesday done → 3rd day
  await expect.poll(() => path(page)).toBe('/semana-completada')
  await expect(page.locator('.bonus')).toHaveText('+120 pts')
  await expect(page.locator('.chips')).toContainText('Racha · 6 semanas')

  await page.goto('/#/')
  await pay(page, 'Snack')
  await expect(page.locator('.blumi-banner')).toHaveAccessibleName('Blumi: Hoy ya sumaste, Blumi lo tiene')
  expect(await path(page)).toBe('/')
})

test('a counted day shows the banner, which opens /racha', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 }) // demo panel visible to move the clock
  await page.goto('/')
  await pay(page, 'Café')
  await page.goto('/#/')
  await page.locator('.demo-panel button', { hasText: 'Avanzar un día' }).click()
  await pay(page, 'Cine')
  const banner = page.locator('.blumi-banner')
  await expect(banner).toHaveAccessibleName('Blumi: ¡Sumaste hoy! Llevas 4 días')
  await banner.click()
  await expect.poll(() => path(page)).toBe('/racha')
  await expect(page.locator('.week-day.done')).toHaveCount(4)
})
