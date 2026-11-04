import { describe, expect, it } from 'vitest'
import { closeWeek, redeem, reignite, registerPurchase } from './streakEngine'
import { LEVELS, levelIndexFor, multiplierFor } from './rules'
import { SEED } from './mockData'
import { formatPts, paymentDueLabel, weekDays, weekRangeLabel, weekStart } from './dates'
import { REWARDS, rewardState } from './rewards'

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

  it('a purchase after breaking relights from zero without touching the balance', () => {
    const s = registerPurchase(closeWeek(SEED))
    expect(s).toMatchObject({ status: 'active', weeks: 0, purchases: 1, weekPoints: 60, balance: 1480 })
  })

  it('"Encender de nuevo" after breaking', () => {
    const s = reignite(closeWeek(SEED))
    expect(s).toMatchObject({ status: 'active', weeks: 0, purchases: 0, balance: 1480, keptPoints: 0 })
  })

  it('multiplier tiers, levels and redeem', () => {
    expect([0, 2, 3, 4, 5, 9].map(multiplierFor)).toEqual([1, 1, 1.5, 1.5, 2, 2])
    expect([0, 1, 2, 11, 12, 30].map((w) => LEVELS[levelIndexFor(w)].name)).toEqual(['Chispa', 'Chispa', 'Llama', 'Llama', 'Fuego', 'Fuego'])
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

  it('weekDays: 2 purchases on a Wednesday → Mon/Tue done, today pulses, rest future', () => {
    const wed = new Date('2026-11-04T15:00:00Z')
    expect(weekDays(2, wed).map((d) => d.state)).toEqual(['done', 'done', 'today', 'future', 'future', 'future', 'future'])
    // goal met: a consumed day that is today stays 'done', not 'today'
    expect(weekDays(3, wed).map((d) => d.state)).toEqual(['done', 'done', 'done', 'future', 'future', 'future', 'future'])
  })
})
