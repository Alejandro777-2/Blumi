// Purchase inside the app: "d" → Pagar con Diners → processing → approved → Blumi reacts.
import { test, expect } from '@playwright/test'
import { hashPath as path, pay, presenter, startDemo } from './helpers'

test.use({ reducedMotion: 'reduce' })

test('the 3rd day of the week goes to /semana-completada and credits it; a 2nd purchase today does not', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startDemo(page)
  await page.locator('.nav-d').click()
  const items = page.locator('.pay-item')
  await expect(items).toHaveText([/Café.*\$1\.75/, /Snack.*\$1\.25/, /Almuerzo.*\$3\.50/, /Cine.*\$5\.00/])
  await page.locator('.sheet-backdrop').click({ position: { x: 10, y: 10 } })
  await expect(page.locator('.pay-sheet')).toBeHidden()

  await pay(page, 'Café', { checkSteps: true }) // seed: Thursday, Monday + Wednesday done → 3rd day
  await expect.poll(() => path(page)).toBe('/semana-completada')
  await expect(page.locator('.bonus')).toHaveText('+120 pts')
  await expect(page.locator('.chips')).toContainText('Racha · 6 semanas')

  await page.goto('/#/')
  await pay(page, 'Snack')
  await expect(page.locator('.blumi-banner')).toHaveAccessibleName('Blumi: Hoy ya sumaste, Blumi lo tiene')
  expect(await path(page)).toBe('/')
})

test('a counted day shows the banner, which opens /racha', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startDemo(page)
  await pay(page, 'Café')
  await presenter(page, 'Avanzar un día') // Friday
  await pay(page, 'Cine')
  const banner = page.locator('.blumi-banner')
  await expect(banner).toHaveAccessibleName('Blumi: ¡Sumaste hoy! Llevas 4 días')
  await banner.click()
  await expect.poll(() => path(page)).toBe('/racha')
  await expect(page.locator('.week-day.done')).toHaveCount(4)
})
