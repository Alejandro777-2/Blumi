// Walks every screen and checks that the numbers agree with each other and with rules.ts.
// No screen may show a typed-in figure: weeks, points, balance, multiplier, level, bars, locks.
import { test, expect, type Page } from '@playwright/test'
import { LEVELS, POINTS_PER_WEEK, levelIndexFor, multiplierFor, multiplierForWeek, weekPointsFor } from '../src/lib/rules'
import { REWARDS, rewardState } from '../src/lib/rewards'
import { hashPath, pay, presenter, startDemo } from './helpers'

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })

const int = (s: string | null) => Number((s ?? '').replace(/[^\d]/g, ''))
const text = (page: Page, sel: string) => page.locator(sel).first().textContent()
const open = async (page: Page, path: string) => {
  await page.goto(`/#${path}`)
  await expect.poll(() => hashPath(page)).toBe(path)
}

/** Reads every number on the Blumi screens and checks them against weeks W and balance B. */
async function checkScreens(page: Page, W: number, B: number) {
  await open(page, '/')
  expect(int(await text(page, '.streak-pill'))).toBe(W)

  await open(page, '/racha')
  expect(int(await text(page, '.streak-stat .num'))).toBe(W)
  expect(await text(page, 'button.metric .mval')).toBe(`x${multiplierFor(W)}`)

  await open(page, '/progreso')
  expect(int(await text(page, '.streak-stat .num'))).toBe(W)
  const done = await page.locator('.day.done .dn').allTextContents()
  expect(done.at(-1)).toBe(`S${W}`)
  for (const row of await page.locator('.bar-row').all()) {
    const week = int(await row.locator('span').first().textContent())
    // week n is worth 60 x the multiplier of week n
    expect(int(await row.locator('.bar-val').textContent()), `bar Semana ${week}`).toBe(POINTS_PER_WEEK * multiplierForWeek(week))
  }

  await open(page, '/nivel')
  const i = levelIndexFor(W)
  expect(await text(page, '.level-head h2')).toBe(LEVELS[i].name)
  expect(await text(page, '.level-sub')).toBe(`Nivel ${i + 1} · x${multiplierFor(W)} puntos`)
  const next = LEVELS[i + 1]
  const pct = Math.round(((W - LEVELS[i].minWeeks) / (next.minWeeks - LEVELS[i].minWeeks)) * 100)
  expect(await text(page, '.level-progress-foot span')).toBe(`${pct}% hacia ${next.name}`)

  await open(page, '/recompensas')
  expect(int(await text(page, '.pts-pill'))).toBe(B)
  for (const card of await page.locator('.reward, .streak-card').all()) {
    const title = await card.locator('b').textContent()
    const reward = REWARDS.find((r) => r.titulo === title)!
    expect(await card.getAttribute('class'), reward.titulo).toContain(`st-${rewardState(reward, B, W)}`)
    if (reward.requiereRachaSemanas) {
      const need = reward.requiereRachaSemanas
      expect(await card.locator('.streak-prog').textContent()).toBe(`Racha: ${Math.min(W, need)}/${need} semanas`)
    }
  }
}

test('every screen agrees with the store and the rules, before and after completing the week and breaking', async ({ page }) => {
  await startDemo(page)
  const W = int(await text(page, '.streak-pill'))
  await open(page, '/recompensas')
  const B = int(await text(page, '.pts-pill'))
  await checkScreens(page, W, B)

  // The 3rd day completes the week: + 60 x multiplier, racha + 1
  await open(page, '/')
  await pay(page, 'Café')
  await expect.poll(() => hashPath(page)).toBe('/semana-completada')
  const bonus = weekPointsFor(W)
  expect(int(await text(page, '.bonus'))).toBe(bonus)
  await expect(page.locator('.chips')).toContainText(`Racha · ${W + 1} semanas`)
  await expect(page.locator('.chips')).toContainText(`x${multiplierFor(W + 1)} activo`)
  await checkScreens(page, W + 1, B + bonus)
  await open(page, '/racha')
  expect(int(await text(page, '.metric .mval'))).toBe(bonus)

  // Breaking keeps the real balance and names the multiplier and level that were lost
  await presenter(page, 'Llevar a racha rota')
  await expect.poll(() => hashPath(page)).toBe('/racha-rota')
  expect(int(await text(page, '.keep-chip'))).toBe(B + bonus)
  const lost = await text(page, '.rota-head p')
  expect(lost).toContain(`x${multiplierFor(W + 1)}`)
  expect(lost).toContain(`nivel ${LEVELS[levelIndexFor(W + 1)].name}`)
  await open(page, '/recompensas')
  expect(int(await text(page, '.pts-pill'))).toBe(B + bonus)
  await open(page, '/')
  expect(int(await text(page, '.streak-pill'))).toBe(0)
})
