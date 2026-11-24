// Hidden presenter mode: never visible in the normal UI; opened by a long press on the clock (framed),
// a triple tap on the blu logo, or ?demo=1. Its actions move the story inside the phone.
import { test, expect, type Page } from '@playwright/test'
import { hashPath, pay, presenter, startDemo } from './helpers'

test.use({ reducedMotion: 'reduce' })

const sheet = (page: Page) => page.getByRole('dialog', { name: 'Modo presentador' })

test('hidden by default; long press on the clock (1.5 s) opens it, a short tap does not', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 }) // framed: fake status bar with clock
  await page.goto('/')
  await expect(sheet(page)).toHaveCount(0)
  await expect(page.locator('.demo-panel, .demo-sheet')).toHaveCount(0) // external bar is gone

  const clock = page.locator('.statusbar .clock')
  const box = (await clock.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(400)
  await page.mouse.up()
  await expect(sheet(page)).toHaveCount(0)

  await page.mouse.down()
  await page.waitForTimeout(1600)
  await page.mouse.up()
  await expect(sheet(page)).toBeVisible()
})

test('on a real phone there is no clock: triple tap on the logo opens it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.statusbar')).toBeHidden()
  await page.locator('.blu-logo').click({ clickCount: 3 })
  await expect(sheet(page)).toBeVisible()
})

test('?demo=1 opens it', async ({ page }) => {
  await page.goto('/?demo=1')
  await expect(sheet(page)).toBeVisible()
})

test('Avanzar un día moves the simulated clock', async ({ page }) => {
  await startDemo(page)
  await presenter(page, 'Avanzar un día')
  await expect(page.locator('.toast')).toContainText('Hoy es vie')
})

test('Dejar en 2 de 3 undoes a completed week; Llevar a racha rota; Resetear', async ({ page }) => {
  await startDemo(page)
  const weeksBefore = await page.locator('.streak-pill').textContent()
  await pay(page, 'Café') // completes the week: 6 weeks
  await presenter(page, 'Dejar en 2 de 3')
  await expect.poll(() => hashPath(page)).toBe('/racha')
  await expect(page.locator('.goal-foot')).toHaveText('2 de 3 días. Te falta 1 esta semana.')
  await expect(page.locator('.week-day.done')).toHaveCount(2)
  await page.goto('/#/')
  await expect(page.locator('.streak-pill')).toHaveText(weeksBefore!)

  await presenter(page, 'Llevar a racha rota')
  await expect.poll(() => hashPath(page)).toBe('/racha-rota')
  await expect(page.locator('.keep-chip')).toContainText('Conservas tus')

  await presenter(page, 'Resetear a la historia de demo')
  await expect.poll(() => hashPath(page)).toBe('/')
  await expect(page.locator('.streak-pill')).toHaveText(weeksBefore!)
})

test('Cerrar semana with a completed week keeps the streak; with 2 of 3 it breaks', async ({ page }) => {
  await startDemo(page)
  await pay(page, 'Café')
  await presenter(page, 'Cerrar semana')
  await expect(page.locator('.toast')).toContainText('Semana cerrada')
  await presenter(page, 'Cerrar semana') // new week with no purchases
  await expect.poll(() => hashPath(page)).toBe('/racha-rota')
})
