// Shared e2e helpers: reach every screen the way a presenter would, inside the app.
import { expect, type Page } from '@playwright/test'
import { ROUTES } from '../src/lib/routes'
import type { SCREENS } from './viewports'

export const hashPath = (page: Page) => page.evaluate(() => window.location.hash.slice(1) || '/')

/** "d" → Pagar con Diners → merchant → Procesando → Pago aprobado → sheet closes. */
export async function pay(page: Page, merchant: string) {
  await page.locator('.nav-d').click()
  const sheet = page.getByRole('dialog', { name: 'Pagar con Diners (simulación)' })
  await expect(sheet).toBeVisible()
  await sheet.locator('.pay-item', { hasText: merchant }).click()
  await expect(sheet.getByRole('heading', { name: 'Procesando' })).toBeVisible()
  await expect(sheet.getByRole('heading', { name: 'Pago aprobado' })).toBeVisible({ timeout: 3000 })
  await expect(sheet).toBeHidden({ timeout: 3000 })
}

/** Runs one action of the hidden presenter mode (opened with ?demo=1 on load, or a triple tap on the logo). */
export async function presenter(page: Page, action: string) {
  const sheet = page.getByRole('dialog', { name: 'Modo presentador' })
  if (!(await sheet.isVisible())) {
    await page.goto(`/#${ROUTES.home}`)
    await page.locator('.blu-logo').click({ clickCount: 3 })
  }
  await sheet.getByRole('button', { name: action }).click()
  await expect(sheet).toBeHidden()
}

const PATHS: Record<(typeof SCREENS)[number], string> = {
  home: ROUTES.home, streak: ROUTES.streak, progress: ROUTES.progress, level: ROUTES.level,
  rewards: ROUTES.rewards, broken: ROUTES.broken, weekDone: ROUTES.weekDone,
}

/** Opens a screen from the demo story. Semana completada and Racha rota are reached by acting, not by URL. */
export async function openScreen(page: Page, id: (typeof SCREENS)[number]) {
  if (id === 'weekDone') {
    await page.goto(`/#${ROUTES.home}`)
    await pay(page, 'Café') // the story's 3rd day
  } else if (id === 'broken') {
    await page.goto(`/?demo=1#${ROUTES.home}`)
    await presenter(page, 'Llevar a racha rota')
  } else {
    await page.goto(`/#${PATHS[id]}`)
  }
  await expect.poll(() => hashPath(page)).toBe(PATHS[id])
}
