import { describe, expect, it } from 'vitest'
import { closeWeek, redeem, reignite, registerPurchase, syncWeek, type StreakState } from './streakEngine'
import { LEVELS, WEEKLY_GOAL, levelIndexFor, multiplierFor } from './rules'
import { SEED } from './mockData'
import { formatPoints, paymentDueLabel, weekRangeLabel, weekStart } from './dates'

// Guayaquil is UTC-5: local 23:59 Sunday = 04:59 UTC Monday.
const at = (iso: string) => new Date(iso)
const buy = (s: StreakState, n: number) => Array.from({ length: n }).reduce<StreakState>((acc) => registerPurchase(acc), s)
const fresh = (week: string): StreakState => ({ ...SEED, weekStart: week, purchases: 0, weekPoints: 0 })

describe('streakEngine', () => {
  it('third purchase + close week keeps the streak (demo numbers)', () => {
    const s = closeWeek(registerPurchase(SEED))
    expect(s.weeks).toBe(6)
    expect(s.lastBonus).toBe(120)
    expect(s.balance).toBe(1240 + 360 + 120)
    expect(s.status).toBe('active')
  })

  it('breaking the streak keeps all points and resets weeks, multiplier and level', () => {
    const s = closeWeek(SEED)
    expect(s).toMatchObject({ status: 'broken', weeks: 0, keptPoints: 240, brokenFromWeeks: 5, balance: 1240 + 240 })
    expect(multiplierFor(s.weeks)).toBe(1)
    expect(LEVELS[levelIndexFor(s.weeks)].name).toBe('Chispa')
    // What was lost is derived from the streak length before breaking
    expect(multiplierFor(s.brokenFromWeeks)).toBe(2)
    expect(LEVELS[levelIndexFor(s.brokenFromWeeks)].title).toBe('Llama Azul')
  })

  it('multiplier tiers, levels and redeem', () => {
    expect([0, 2, 3, 4, 5, 9].map(multiplierFor)).toEqual([1, 1, 1.5, 1.5, 2, 2])
    expect([0, 1, 2, 11, 12, 30].map((w) => LEVELS[levelIndexFor(w)].name)).toEqual(['Chispa', 'Chispa', 'Llama', 'Llama', 'Fuego', 'Fuego'])
    expect(redeem(SEED, 2000)).toBeNull()
    expect(redeem(SEED, 400)?.balance).toBe(840)
  })
})

describe('weekly goal: 2/3, 3/3 and 4 purchases', () => {
  const start = fresh('2026-10-26')

  it('2/3 breaks the streak', () => {
    expect(closeWeek(buy(start, 2))).toMatchObject({ status: 'broken', weeks: 0 })
  })

  it('3/3 adds exactly one week and one bonus', () => {
    const s = closeWeek(buy(start, WEEKLY_GOAL))
    expect(s).toMatchObject({ status: 'active', weeks: 6, lastBonus: 120 })
    expect(s.history).toHaveLength(SEED.history.length + 1)
  })

  it('4 purchases still count as one week: no extra weeks or bonus', () => {
    const three = closeWeek(buy(start, 3))
    const four = closeWeek(buy(start, 4))
    expect(four.weeks).toBe(three.weeks)
    expect(four.lastBonus).toBe(three.lastBonus)
    // The extra purchase only adds its own purchase points (60 x2)
    expect(four.balance - three.balance).toBe(120)
  })
})

describe('"Encender de nuevo" after a broken streak', () => {
  it('restarts at week 0, x1, Chispa, keeping the balance', () => {
    const broken = closeWeek(SEED)
    const s = reignite(broken)
    expect(s).toMatchObject({ status: 'active', weeks: 0, purchases: 0, weekPoints: 0, balance: broken.balance, keptPoints: 0 })
    expect(multiplierFor(s.weeks)).toBe(1)
  })

  it('a purchase after breaking also relights from zero', () => {
    expect(registerPurchase(closeWeek(SEED))).toMatchObject({ status: 'active', weeks: 0, purchases: 1, weekPoints: 60, balance: 1480 })
  })

  it('closing an empty week on an already broken streak keeps what the broken screen shows', () => {
    const broken = closeWeek(SEED)
    expect(closeWeek(broken)).toEqual(broken)
  })
})

describe('syncWeek: calendar weeks in America/Guayaquil', () => {
  const s = { ...SEED, weekStart: '2026-10-26' } // week Mon 26 oct – Sun 1 nov, 2/3

  it('Sunday 23:59 is still the same week; Monday 00:00 closes it', () => {
    expect(syncWeek(s, at('2026-11-02T04:59:59Z'))).toEqual(s)
    expect(syncWeek(s, at('2026-11-02T05:00:00Z'))).toMatchObject({ weekStart: '2026-11-02', status: 'broken', keptPoints: 240 })
  })

  it('a purchase on Sunday 23:59 counts for the week that is ending', () => {
    const lastMinute = registerPurchase(syncWeek(s, at('2026-11-02T04:59:00Z')))
    expect(syncWeek(lastMinute, at('2026-11-02T05:00:00Z'))).toMatchObject({ status: 'active', weeks: 6, weekStart: '2026-11-02' })
  })

  it('month change inside a week does not close it (Mon 28 sep – Sun 4 oct)', () => {
    const sep = { ...fresh('2026-09-28') }
    const midweek = syncWeek(buy(sep, 2), at('2026-10-02T15:00:00Z'))
    expect(midweek).toMatchObject({ weekStart: '2026-09-28', purchases: 2 })
  })

  it('year change inside a week does not close it (Mon 28 dic – Sun 3 ene)', () => {
    const dec = buy(fresh('2026-12-28'), 1)
    expect(syncWeek(dec, at('2027-01-02T15:00:00Z'))).toMatchObject({ weekStart: '2026-12-28', purchases: 1 })
    expect(syncWeek(dec, at('2027-01-04T05:00:00Z'))).toMatchObject({ weekStart: '2027-01-04', status: 'broken' })
  })

  it('reopening the app after the week ended: closes it with the purchases it had', () => {
    const done = buy(s, 1) // 3/3
    expect(syncWeek(done, at('2026-11-04T15:00:00Z'))).toMatchObject({ weekStart: '2026-11-02', status: 'active', weeks: 6, purchases: 0 })
  })

  it('reopening after 2+ weeks: the empty week in between breaks the streak, points kept', () => {
    const done = buy(s, 1) // 3/3 in the stored week
    const later = syncWeek(done, at('2026-11-18T15:00:00Z')) // three weeks later
    expect(later).toMatchObject({ weekStart: '2026-11-16', status: 'broken', weeks: 0, brokenFromWeeks: 6 })
    expect(later.balance).toBe(1240 + 360 + 120)
  })

  it('first sync only stamps the current week; a clock that goes back changes nothing', () => {
    expect(syncWeek({ ...SEED }, at('2026-10-29T15:00:00Z'))).toEqual({ ...SEED, weekStart: '2026-10-26' })
    expect(syncWeek(s, at('2026-10-20T15:00:00Z'))).toEqual(s)
  })
})

describe('dates (America/Guayaquil)', () => {
  it('Sunday 23:59 local still belongs to that week; Monday 00:00 starts the next', () => {
    expect(weekStart(at('2026-11-02T04:59:00Z')).toISOString().slice(0, 10)).toBe('2026-10-26')
    expect(weekStart(at('2026-11-02T05:00:00Z')).toISOString().slice(0, 10)).toBe('2026-11-02')
  })

  it('labels across month and year boundaries', () => {
    expect(weekRangeLabel(at('2026-10-29T15:00:00Z'))).toBe('26 oct–1 nov')
    expect(weekRangeLabel(at('2026-12-30T15:00:00Z'))).toBe('28 dic–3 ene')
    expect(weekRangeLabel(at('2026-06-10T15:00:00Z'))).toBe('8–14 jun')
    expect(paymentDueLabel(at('2026-12-25T15:00:00Z'))).toBe('19/ene/2027')
    expect(formatPoints(1240)).toBe('1.240')
  })
})
