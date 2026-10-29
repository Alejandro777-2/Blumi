import { describe, expect, it } from 'vitest'
import { closeWeek, multiplierFor, redeem, registerPurchase } from './streakEngine'
import { SEED } from './mockData'
import { formatPoints, paymentDueLabel, weekRangeLabel, weekStart } from './dates'

describe('streakEngine', () => {
  it('third purchase + close week keeps the streak (demo numbers)', () => {
    const s = closeWeek(registerPurchase(SEED))
    expect(s.weeks).toBe(6)
    expect(s.lastBonus).toBe(120)
    expect(s.balance).toBe(1240 + 360 + 120)
    expect(s.status).toBe('active')
  })

  it('closing a week with 2/3 breaks the streak and loses pending points', () => {
    expect(closeWeek(SEED)).toMatchObject({ status: 'broken', weeks: 0, lostPoints: 240, balance: 1240 })
  })

  it('a purchase after breaking relights from zero', () => {
    expect(registerPurchase(closeWeek(SEED))).toMatchObject({ status: 'active', weeks: 0, purchases: 1, weekPoints: 60 })
  })

  it('multiplier tiers and redeem', () => {
    expect([0, 2, 3, 4, 5, 9].map(multiplierFor)).toEqual([1, 1, 1.5, 1.5, 2, 2])
    expect(redeem(SEED, 2000)).toBeNull()
    expect(redeem(SEED, 400)?.balance).toBe(840)
  })
})

describe('dates (America/Guayaquil)', () => {
  it('Sunday 23:59 local still belongs to that week; Monday 00:00 starts the next', () => {
    // Sun 2026-11-01 23:59 in Guayaquil = Mon 04:59 UTC
    expect(weekStart(new Date('2026-11-02T04:59:00Z')).toISOString().slice(0, 10)).toBe('2026-10-26')
    expect(weekStart(new Date('2026-11-02T05:00:00Z')).toISOString().slice(0, 10)).toBe('2026-11-02')
  })

  it('labels across month and year boundaries', () => {
    expect(weekRangeLabel(new Date('2026-10-29T15:00:00Z'))).toBe('26 oct–1 nov')
    expect(weekRangeLabel(new Date('2026-12-30T15:00:00Z'))).toBe('28 dic–3 ene')
    expect(weekRangeLabel(new Date('2026-06-10T15:00:00Z'))).toBe('8–14 jun')
    expect(paymentDueLabel(new Date('2026-12-25T15:00:00Z'))).toBe('19/ene/2027')
    expect(formatPoints(1240)).toBe('1.240')
  })
})
