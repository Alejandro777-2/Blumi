// Shared e2e helpers: reach every screen the way a presenter would, inside the app.
import { expect, type Page } from '@playwright/test'
import { ROUTES } from '../src/lib/routes'
import type { SCREENS } from './viewports'

export const hashPath = (page: Page) => page.evaluate(() => window.location.hash.slice(1) || '/')
const presenterSheet = (page: Page) => page.getByRole('dialog', { name: 'Modo presentador' })

/** "d" → Pagar con Diners → merchant → Procesando → Pago aprobado → sheet closes.
 *  The two transient steps (1 s + 1.2 s) are only asserted with `checkSteps`: under parallel load a test can
 *  miss a step that already passed, so the default waits for the sheet to close. */
export async function pay(page: Page, merchant: string, { checkSteps = false } = {}) {
  await page.locator('.nav-d').click()
  const sheet = page.getByRole('dialog', { name: 'Pagar con Diners (simulación)' })
  await expect(sheet).toBeVisible()
  await sheet.locator('.pay-item', { hasText: merchant }).click()
  if (checkSteps) {
    await expect(sheet.getByRole('heading', { name: 'Procesando' })).toBeVisible()
    await expect(sheet.getByRole('heading', { name: 'Pago aprobado' })).toBeVisible({ timeout: 3000 })
  }
  await expect(sheet).toBeHidden()
}

/** Runs one action of the hidden presenter mode (opened with ?demo=1 on load, or a triple tap on the logo). */
export async function presenter(page: Page, action: string) {
  const sheet = presenterSheet(page)
  if (!(await sheet.isVisible())) {
    await page.goto(`/#${ROUTES.home}`)
    await page.locator('.blu-logo').click({ clickCount: 3 })
  }
  await sheet.getByRole('button', { name: action }).click()
  await expect(sheet).toBeHidden()
}

/** A fresh browser is a new user; this loads the demo story (5 weeks, Thursday at 2 of 3) and opens `path`. */
export async function startDemo(page: Page, path: string = ROUTES.home) {
  await page.goto(`/?demo=1#${ROUTES.home}`)
  await presenter(page, 'Resetear a la historia de demo')
  await page.goto(`/#${path}`) // without ?demo=1, so the presenter stays closed
  await expect.poll(() => hashPath(page)).toBe(path)
}

const PATHS: Record<(typeof SCREENS)[number], string> = {
  home: ROUTES.home, streak: ROUTES.streak, progress: ROUTES.progress, level: ROUTES.level,
  rewards: ROUTES.rewards, broken: ROUTES.broken, weekDone: ROUTES.weekDone, howItWorks: ROUTES.howItWorks,
  celebration: ROUTES.home,
}

/** Opens a screen. Story screens start from the demo; Semana completada and Racha rota are reached by acting;
 *  Cómo funciona is the first-visit onboarding of a new user; the celebration follows a new user's first purchase. */
export async function openScreen(page: Page, id: (typeof SCREENS)[number]) {
  if (id === 'celebration') {
    await page.goto(`/#${ROUTES.home}`)
    await pay(page, 'Café')
    await expect(page.locator('.celebration')).toBeVisible()
  } else if (id === 'howItWorks') {
    await page.goto(`/#${ROUTES.home}`)
    await page.locator('.blumi-card').click()
  } else if (id === 'weekDone') {
    await startDemo(page)
    await pay(page, 'Café') // the story's 3rd day
  } else if (id === 'broken') {
    await startDemo(page)
    await presenter(page, 'Llevar a racha rota')
  } else {
    await startDemo(page, PATHS[id])
  }
  await expect.poll(() => hashPath(page)).toBe(PATHS[id])
}
