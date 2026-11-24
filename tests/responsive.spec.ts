// Responsive checks: every screen at every viewport. Run with `npm run test:responsive`.
// Each test writes its result to tests/visual/out/results/ so responsive-report.ts can build docs/RESPONSIVE_REPORT.md.
import { test, expect, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import { SCREENS, VIEWPORTS } from './viewports'
import { openScreen } from './helpers'

const MAX_DIFF = 0.005 // vs baseline at 390x844
// Baselines were captured on Thursday 29 Oct 2026; freezing the clock keeps date labels identical on any day.
const FIXED_NOW = new Date('2026-10-29T15:00:00Z')

const OUT = 'tests/visual/out'
const BASELINE = 'tests/visual/baseline'
mkdirSync(`${OUT}/results`, { recursive: true })

for (const [width, height] of VIEWPORTS) {
  for (const id of SCREENS) {
    const name = `${width}x${height}-${id}`
    test(name, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
      const page = await ctx.newPage()
      await page.clock.setFixedTime(FIXED_NOW)
      await openScreen(page, id)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(400)

      const checks: Record<string, { ok: boolean; detail: string }> = {}

      // d) screenshot at scroll 0
      const shot = `${OUT}/${name}.png`
      await page.screenshot({ path: shot })

      // a) no horizontal scroll
      const { scrollWidth, innerWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }))
      checks.noHScroll = { ok: scrollWidth <= innerWidth, detail: `${scrollWidth} <= ${innerWidth}` }

      // b) bottom nav (blu home) and the phone itself fully inside the viewport
      checks.navVisible = await navVisible(page, id)

      // f) phone chrome: real phones (≤480px or short landscape) get no frame, no fake status bar, no clock;
      //    framed layouts keep the clock that opens the presenter mode. Nothing renders outside the phone.
      checks.chrome = await page.evaluate(() => {
        const unframed = matchMedia('(max-width: 480px), (orientation: landscape) and (max-height: 499px)').matches
        const phone = document.querySelector('.phone')!
        const clock = document.querySelector('.statusbar .clock')
        const clockShown = !!clock && clock.getBoundingClientRect().width > 0
        const border = parseFloat(getComputedStyle(phone).borderTopWidth)
        const outside = [...document.querySelectorAll('.app > *')].filter((e) => !e.classList.contains('stage-fit')).length
        const ok = (unframed ? !clockShown && border === 0 : clockShown && border > 0) && outside === 0
        return { ok, detail: `${unframed ? 'unframed' : 'framed'}: clock ${clockShown}, border ${border}px, outside ${outside}` }
      })

      // e) weekly row (Mi racha): no horizontal overflow, 7 letters visible and >= 11px, circles >= 30px
      if (id === 'streak') checks.weekRow = await weekRow(page)

      // c) last interactive element reachable by internal scroll and not covered
      checks.lastReachable = await lastReachable(page)

      // baseline at the reference size
      if (width === 390 && height === 844 && existsSync(`${BASELINE}/${id}.png`)) {
        const ratio = diffRatio(`${BASELINE}/${id}.png`, shot, `${OUT}/${name}.diff.png`)
        checks.baseline = { ok: ratio < MAX_DIFF, detail: `${(ratio * 100).toFixed(3)}% px` }
      }

      writeFileSync(`${OUT}/results/${name}.json`, JSON.stringify({ width, height, id, checks }))
      await ctx.close()
      for (const [k, c] of Object.entries(checks)) expect.soft(c.ok, `${k}: ${c.detail}`).toBe(true)
    })
  }
}

async function navVisible(page: Page, id: string) {
  return page.evaluate((id) => {
    const inside = (r: DOMRect) => r.height > 0 && r.top >= -0.5 && r.left >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5
    const phone = document.querySelector('.phone')!.getBoundingClientRect()
    const nav = document.querySelector('.bottomnav')
    if (id !== 'home') return { ok: inside(phone), detail: nav ? 'unexpected nav' : `n/a (no nav in this screen); phone inside: ${inside(phone)}` }
    if (!nav) return { ok: false, detail: 'nav missing' }
    const r = nav.getBoundingClientRect()
    return { ok: inside(r) && inside(phone), detail: `nav ${Math.round(r.top)}-${Math.round(r.bottom)} of ${innerHeight}` }
  }, id)
}

async function weekRow(page: Page) {
  const row = page.locator('.week-days')
  if (!(await row.count())) return { ok: false, detail: 'row missing' }
  await row.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(100)
  return row.evaluate((e) => {
    const r = e.getBoundingClientRect()
    const letters = [...e.querySelectorAll('.wd-letter')]
    const dots = [...e.querySelectorAll('.wd-dot')]
    const inside = (b: DOMRect) => b.width > 0 && b.left >= r.left - 0.5 && b.right <= r.right + 0.5 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight
    const visible = letters.filter((l) => {
      const b = l.getBoundingClientRect()
      const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
      return inside(b) && (hit === l || l.contains(hit)) && parseFloat(getComputedStyle(l).fontSize) >= 11
    }).length
    const minDot = Math.min(...dots.map((d) => d.getBoundingClientRect().width))
    const text = letters.map((l) => l.textContent).join('')
    const ok = e.scrollWidth <= e.clientWidth && letters.length === 7 && visible === 7 && minDot >= 29.5 && text === 'LMMJVSD'
    return { ok, detail: `${text} visible ${visible}/7, dot ${minDot.toFixed(1)}px, overflow ${e.scrollWidth - e.clientWidth}px` }
  })
}

async function lastReachable(page: Page) {
  const handle = await page.evaluateHandle(() => {
    // An overlay screen (Blumi's celebration) covers the route underneath: check its own buttons
    const root = document.querySelector('.celebration') ? '.celebration' : '.screen-body'
    const els = document.querySelectorAll(`${root} button, ${root} a[href], ${root} [role=button]`)
    return els[els.length - 1] ?? null
  })
  const el = handle.asElement()
  if (!el) return { ok: false, detail: 'no interactive element' }
  await el.evaluate((e) => e.scrollIntoView({ block: 'end' }))
  await page.waitForTimeout(150)
  return el.evaluate((e) => {
    const r = e.getBoundingClientRect()
    const body = e.closest('.screen-body, .celebration')!.getBoundingClientRect()
    // Under an overlay (the celebration) the route's bottom nav is covered and does not limit anything
    const nav = e.closest('.celebration') ? undefined : document.querySelector('.bottomnav')?.getBoundingClientRect()
    const limit = Math.min(nav ? nav.top : Infinity, body.bottom, innerHeight)
    const x = r.left + r.width / 2
    const y = Math.min(r.bottom - 2, limit - 2)
    const hit = document.elementFromPoint(x, y)
    const ok = r.bottom <= limit + 0.5 && !!hit && (hit === e || e.contains(hit))
    return { ok, detail: `${e.textContent?.trim().slice(0, 24)} bottom ${Math.round(r.bottom)} <= ${Math.round(limit)}, hit ${hit?.className || hit?.tagName}` }
  })
}

function diffRatio(a: string, b: string, out: string) {
  const imgA = PNG.sync.read(readFileSync(a))
  const imgB = PNG.sync.read(readFileSync(b))
  if (imgA.width !== imgB.width || imgA.height !== imgB.height) return 1
  const diff = new PNG({ width: imgA.width, height: imgA.height })
  const n = pixelmatch(imgA.data, imgB.data, diff.data, imgA.width, imgA.height, { threshold: 0.1 })
  if (n > 0) writeFileSync(out, PNG.sync.write(diff))
  return n / (imgA.width * imgA.height)
}
