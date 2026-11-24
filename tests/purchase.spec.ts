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
  const celebration = page.getByRole('dialog', { name: 'Blumi: Hoy ya sumaste' })
  await expect(celebration).toContainText('Blumi lo tiene: cada día cuenta una vez.')
  await expect(celebration.locator('.week-day.done')).toHaveCount(3) // no new day
  await celebration.getByRole('button', { name: 'Seguir' }).click()
  await expect(celebration).toBeHidden()
  expect(await path(page)).toBe('/')
})

test('a counted day opens the Blumi celebration (animated Blumi on the navy background), "Ver mi racha" opens /racha', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startDemo(page)
  await pay(page, 'Café')
  await presenter(page, 'Avanzar un día') // Friday
  await pay(page, 'Cine')
  const celebration = page.getByRole('dialog', { name: 'Blumi: ¡Sumaste hoy!' })
  await expect(celebration).toContainText('Llevas 4 días esta semana. Tu meta ya está cumplida.')
  await expect(celebration).toHaveClass(/product/) // same background as the Blumi screens
  await expect(celebration.locator('.week-day.done')).toHaveCount(4)
  await celebration.getByRole('button', { name: 'Ver mi racha' }).click()
  await expect.poll(() => path(page)).toBe('/racha')
  await expect(celebration).toBeHidden()
  await expect(page.locator('.week-day.done')).toHaveCount(4)
})

test('without reduced motion the celebration shows the animated Blumi', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' })
  await page.goto('/')
  await pay(page, 'Café') // new user: 1st day of the week
  const img = page.locator('.celebration img')
  await expect(img).toHaveJSProperty('complete', true)
  expect(await img.evaluate((e: HTMLImageElement) => e.currentSrc)).toContain('blumi-celebra')
  await expect(page.getByRole('dialog', { name: 'Blumi: ¡Sumaste hoy!' })).toContainText('1 de 3 días esta semana')
  await page.close()
})
