import { describe, expect, it } from 'vitest'
import { closeWeek, redeem, reignite, registerPurchase, setWeekDays, syncWeek, weekCompleted, type StreakState } from './streakEngine'
import { DAYS_IN_WEEK, LEVELS, MIN_PURCHASE_USD, WEEKLY_MIN_DAYS, levelIndexFor, multiplierFor, weekPointsFor } from './rules'
import { demoSeed } from './mockData'
import { addDays, dayKey, formatPts, paymentDueLabel, weekDays, weekRangeLabel, weekStart } from './dates'
import { REWARDS, rewardState } from './rewards'

// Guayaquil is UTC-5: local 23:59 Sunday = 04:59 UTC Monday.
const at = (iso: string) => new Date(iso)
const MON = '2026-10-26' // week Mon 26 oct – Sun 1 nov
const day = (n: number) => addDays(MON, n)
const USD = 1.75

// Demo story built on Thursday 29 oct: 5 weeks, purchases Monday and Wednesday.
const SEED = demoSeed(at('2026-10-29T15:00:00Z')).state
const buy = (s: StreakState, d: string, usd = USD) => registerPurchase(s, d, usd).state
const withDays = (s: StreakState, n: number, from = s.weekStart) =>
  weekDays(from).slice(0, n).reduce<StreakState>((acc, d) => buy(acc, d), { ...s, purchaseDays: [] })

describe('demo seed', () => {
  it('starts on Thursday with Monday and Wednesday done, week not completed yet', () => {
    const { state, clockOffset } = demoSeed(at('2026-10-29T15:00:00Z'))
    expect(state).toMatchObject({ weekStart: MON, purchaseDays: [day(0), day(2)], weeks: 5 })
    expect(clockOffset).toBe(0)
    // Any real day of that week puts the simulated clock on Thursday
    expect(demoSeed(at('2026-11-01T15:00:00Z')).clockOffset).toBe(-3) // real Sunday
    expect(weekCompleted(state)).toBe(false)
  })
})

describe('the 3rd day credits the week right away', () => {
  it('adds the week and 60 x multiplier at that moment', () => {
    const { state, outcome } = registerPurchase(SEED, day(3), USD)
    expect(outcome).toBe('week-completed')
    expect(state).toMatchObject({ weeks: 6, lastBonus: 120, balance: SEED.balance + 120, status: 'active' })
    expect(state.history.at(-1)).toEqual({ week: 6, points: 120 })
    expect(weekCompleted(state)).toBe(true)
  })

  it('days 4 to 7 fill the row but add no points and no weeks', () => {
    const three = withDays(SEED, 3)
    let s = three
    for (let i = 3; i < DAYS_IN_WEEK; i++) {
      const r = registerPurchase(s, day(i), USD)
      expect(r.outcome).toBe('counted')
      s = r.state
    }
    expect(s.purchaseDays).toHaveLength(7)
    expect(s).toMatchObject({ weeks: three.weeks, balance: three.balance, history: three.history })
  })

  it('3, 4 and 7 days earn exactly the same', () => {
    const results = [3, 4, DAYS_IN_WEEK].map((n) => withDays(SEED, n))
    expect(results.map((s) => s.balance)).toEqual([SEED.balance + 120, SEED.balance + 120, SEED.balance + 120])
    expect(results.map((s) => s.weeks)).toEqual([6, 6, 6])
  })

  it('two purchases the same day count once (same state object back)', () => {
    const once = buy(SEED, day(1))
    const again = registerPurchase(once, day(1), 5)
    expect(again).toEqual({ state: once, outcome: 'already-today' })
    expect(again.state).toBe(once)
  })

  it(`purchases under $${MIN_PURCHASE_USD} are registered but do not count`, () => {
    expect(registerPurchase(SEED, day(3), MIN_PURCHASE_USD - 0.01)).toEqual({ state: SEED, outcome: 'below-min' })
    expect(registerPurchase(SEED, day(3), MIN_PURCHASE_USD).outcome).toBe('week-completed')
  })
})

describe('setWeekDays (presenter "Dejar en 2 de 3")', () => {
  it('undoes the credit of a completed week and replays the days', () => {
    const done = withDays(SEED, 4)
    const two = setWeekDays(done, [day(0), day(2)])
    expect(two).toEqual({ ...SEED, lastBonus: done.lastBonus })
    expect(weekCompleted(two)).toBe(false)
  })

  it('reaching the minimum again credits it once', () => {
    expect(setWeekDays(SEED, [day(0), day(1), day(2)])).toEqual(withDays(SEED, 3))
  })
})

describe('closing the week', () => {
  it(`${WEEKLY_MIN_DAYS - 1} days at the close break the streak; points are kept`, () => {
    const s = closeWeek(withDays(SEED, WEEKLY_MIN_DAYS - 1))
    expect(s).toMatchObject({ status: 'broken', weeks: 0, brokenFromWeeks: 5, balance: SEED.balance, purchaseDays: [] })
    expect(multiplierFor(s.weeks)).toBe(1)
    expect(LEVELS[levelIndexFor(s.weeks)].name).toBe('Chispa')
    expect(multiplierFor(s.brokenFromWeeks)).toBe(2)
  })

  it('a completed week just starts a new one (already credited, nothing more)', () => {
    const done = withDays(SEED, 3)
    expect(closeWeek(done)).toEqual({ ...done, purchaseDays: [] })
  })

  it('closing an empty week on an already broken streak changes nothing', () => {
    const broken = closeWeek(SEED)
    expect(closeWeek(broken)).toEqual(broken)
  })
})

describe('"Encender de nuevo" after a broken streak', () => {
  it('restarts at week 0, x1, Chispa, keeping the balance', () => {
    const broken = closeWeek(SEED)
    const s = reignite(broken)
    expect(s).toMatchObject({ status: 'active', weeks: 0, purchaseDays: [], balance: broken.balance })
    expect(multiplierFor(s.weeks)).toBe(1)
  })

  it('a purchase after breaking also relights from zero', () => {
    const { state, outcome } = registerPurchase(closeWeek(SEED), day(4), USD)
    expect(outcome).toBe('counted')
    expect(state).toMatchObject({ status: 'active', weeks: 0, purchaseDays: [day(4)], balance: SEED.balance })
  })
})

describe('syncWeek: calendar weeks in America/Guayaquil', () => {
  it('Sunday 23:59 is still the same week; Monday 00:00 closes it', () => {
    expect(syncWeek(SEED, at('2026-11-02T04:59:59Z'))).toEqual(SEED)
    expect(syncWeek(SEED, at('2026-11-02T05:00:00Z'))).toMatchObject({ weekStart: '2026-11-02', status: 'broken' })
  })

  it('a purchase on Sunday completes that week; Monday opens a new one', () => {
    const sunday = registerPurchase(syncWeek(SEED, at('2026-11-02T04:59:00Z')), dayKey(at('2026-11-02T04:59:00Z')), USD)
    expect(sunday.outcome).toBe('week-completed')
    expect(sunday.state.purchaseDays).toEqual([day(0), day(2), day(6)])
    const monday = syncWeek(sunday.state, at('2026-11-02T05:00:00Z'))
    expect(monday).toMatchObject({ weekStart: '2026-11-02', purchaseDays: [], weeks: 6, status: 'active' })
    expect(buy(monday, '2026-11-02').purchaseDays).toEqual(['2026-11-02'])
  })

  it('month change inside a week does not close it (Mon 28 sep – Sun 4 oct)', () => {
    const sep = withDays({ ...SEED, weekStart: '2026-09-28' }, 2) // Mon 28 + Tue 29 sep
    expect(syncWeek(sep, at('2026-10-02T15:00:00Z'))).toMatchObject({ weekStart: '2026-09-28', purchaseDays: ['2026-09-28', '2026-09-29'] })
    expect(registerPurchase(sep, '2026-10-02', USD).outcome).toBe('week-completed')
  })

  it('year change inside a week does not close it (Mon 28 dic – Sun 3 ene)', () => {
    const dec = buy({ ...SEED, weekStart: '2026-12-28', purchaseDays: [] }, '2027-01-01')
    expect(syncWeek(dec, at('2027-01-02T15:00:00Z'))).toMatchObject({ weekStart: '2026-12-28', purchaseDays: ['2027-01-01'] })
    expect(syncWeek(dec, at('2027-01-04T05:00:00Z'))).toMatchObject({ weekStart: '2027-01-04', status: 'broken' })
  })

  it('reopening the app after a completed week: the streak goes on', () => {
    const done = buy(SEED, day(3))
    expect(syncWeek(done, at('2026-11-04T15:00:00Z'))).toMatchObject({ weekStart: '2026-11-02', status: 'active', weeks: 6, purchaseDays: [] })
  })

  it('reopening after 2+ weeks: the empty week in between breaks the streak, points kept', () => {
    const done = buy(SEED, day(3))
    const later = syncWeek(done, at('2026-11-18T15:00:00Z')) // three weeks later
    expect(later).toMatchObject({ weekStart: '2026-11-16', status: 'broken', weeks: 0, brokenFromWeeks: 6, balance: SEED.balance + 120 })
  })

  it('first sync only stamps the current week; a clock that goes back changes nothing', () => {
    expect(syncWeek({ ...SEED, weekStart: '' }, at('2026-10-29T15:00:00Z'))).toEqual(SEED)
    expect(syncWeek(SEED, at('2026-10-20T15:00:00Z'))).toEqual(SEED)
  })
})

describe('rules', () => {
  it('multiplier tiers, week points, levels and redeem', () => {
    expect([0, 2, 3, 4, 5, 9].map(multiplierFor)).toEqual([1, 1, 1.5, 1.5, 2, 2])
    expect([0, 3, 5].map(weekPointsFor)).toEqual([60, 90, 120])
    expect([0, 1, 2, 11, 12, 30].map((w) => LEVELS[levelIndexFor(w)].name)).toEqual(['Chispa', 'Chispa', 'Llama', 'Llama', 'Fuego', 'Fuego'])
    expect(redeem(SEED, 99999)).toBeNull()
    expect(redeem(SEED, 400)?.balance).toBe(SEED.balance - 400)
  })
})

describe('dates (America/Guayaquil)', () => {
  it('Sunday 23:59 local still belongs to that week; Monday 00:00 starts the next', () => {
    expect(weekStart(at('2026-11-02T04:59:00Z')).toISOString().slice(0, 10)).toBe(MON)
    expect(weekStart(at('2026-11-02T05:00:00Z')).toISOString().slice(0, 10)).toBe('2026-11-02')
    expect(dayKey(at('2026-11-02T04:59:00Z'))).toBe('2026-11-01')
  })

  it('labels across month and year boundaries', () => {
    expect(weekRangeLabel(at('2026-10-29T15:00:00Z'))).toBe('26 oct–1 nov')
    expect(weekRangeLabel(at('2026-12-30T15:00:00Z'))).toBe('28 dic–3 ene')
    expect(weekRangeLabel(at('2026-06-10T15:00:00Z'))).toBe('8–14 jun')
    expect(weekDays('2026-12-28')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'])
    expect(paymentDueLabel(at('2026-12-25T15:00:00Z'))).toBe('19/ene/2027')
    expect(formatPts(1240)).toBe('1,240')
  })
})

describe('rewards (balance 1,240 · racha 3)', () => {
  const find = (id: string) => REWARDS.find((r) => r.id === id)!
  it('three states show at once with the demo mock', () => {
    expect(rewardState(find('cafe'), 1240)).toBe('canjeable') // 400 <= 1240
    expect(rewardState(find('evento'), 1240)).toBe('casi') // falta 160 <= 240
    expect(rewardState(find('combo-cine'), 1240)).toBe('bloqueado') // racha 3 < 4
    expect(rewardState(find('diners-exp'), 1240)).toBe('bloqueado') // racha 3 < 8
  })
  it('low balance (100 pts) locks what is far and keeps near ones "casi"', () => {
    expect(rewardState(find('cafe'), 100)).toBe('bloqueado') // falta 300 > 240
    expect(rewardState(find('deuna'), 100)).toBe('casi') // falta 150 <= 240
  })
})
