// First visit (nothing saved): "Empieza tu racha" → Cómo funciona → "Empezar mi racha" → Mi racha in week 0.
import { test, expect, type Page } from '@playwright/test'
import { hashPath, presenter, startDemo } from './helpers'

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

const CONSENT = 'Usamos tus consumos con Diners solo para calcular tu racha.'
const steps = (page: Page) => page.locator('.hiw-slide h2')

test('first visit: card → 3-step carousel with consent → Mi racha in week 0; back goes home', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.blumi-card h3')).toHaveText('Empieza tu racha')
  await page.locator('.blumi-card').click()
  await expect.poll(() => hashPath(page)).toBe('/como-funciona')

  await expect(steps(page)).toHaveText(['3 días mínimo de 7', 'Tu multiplicador crece cada semana', 'Si fallas, conservas tus puntos'])
  await expect(page.locator('.hiw-tier')).toHaveText([/x1.*Semanas 1–2/, /x1\.5.*Semanas 3–4/, /x2.*Desde la 5/])
  await expect(page.locator('.hiw-consent')).toHaveText(CONSENT)

  // The dots move the carousel
  const dots = page.locator('.hiw-dots button')
  await dots.nth(2).click()
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true')
  await expect(steps(page).nth(2)).toBeInViewport()

  await page.getByRole('button', { name: 'Empezar mi racha' }).click()
  await expect.poll(() => hashPath(page)).toBe('/racha')
  await expect(page.locator('.week-day.done')).toHaveCount(0)

  await page.locator('.prod-top .back').click()
  await expect.poll(() => hashPath(page)).toBe('/')
  await expect(page.locator('.blumi-card h3')).not.toHaveText('Empieza tu racha')

  // Saved: a reload does not show the onboarding again
  await page.reload()
  await page.locator('.blumi-card').click()
  await expect.poll(() => hashPath(page)).toBe('/racha')
})

test('a new user cannot skip the onboarding by URL', async ({ page }) => {
  await page.goto('/#/racha')
  await expect.poll(() => hashPath(page)).toBe('/como-funciona')
})

test('the "i" in Mi racha reopens Cómo funciona (no consent, "Entendido" goes back)', async ({ page }) => {
  await startDemo(page, '/racha')
  await page.getByRole('button', { name: 'Cómo funciona' }).click()
  await expect.poll(() => hashPath(page)).toBe('/como-funciona')
  await expect(page.locator('.hiw-consent')).toHaveCount(0)
  await page.getByRole('button', { name: 'Entendido' }).click()
  await expect.poll(() => hashPath(page)).toBe('/racha')
})

test('presenter "Ver como usuario nuevo" brings the first visit back', async ({ page }) => {
  await startDemo(page)
  await expect(page.locator('.blumi-card h3')).toHaveText('Tu racha sigue encendida')
  await presenter(page, 'Ver como usuario nuevo')
  await expect.poll(() => hashPath(page)).toBe('/')
  await expect(page.locator('.blumi-card h3')).toHaveText('Empieza tu racha')
})
