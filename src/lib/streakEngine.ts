// Pure weekly-streak rules. The store calls these; `now` is always passed in.
import { POINTS_PER_PURCHASE, WEEKLY_GOAL, WEEK_BONUS, multiplierFor } from './rules'
import { weekKey, weeksBetween } from './dates'

export type StreakStatus = 'active' | 'broken'

export interface StreakState {
  weekStart: string // week the purchases belong to (weekKey); '' until the first sync
  weeks: number // completed weeks in the current streak
  bestStreak: number
  purchases: number // purchases this week
  weekPoints: number // points earned this week, credited to the balance when the week closes
  balance: number // redeemable points, never lost
  history: { week: number; points: number }[]
  status: StreakStatus
  keptPoints: number // points credited when the streak broke (shown on the broken screen)
  brokenFromWeeks: number // streak length before it broke: tells what multiplier and level were lost
  lastBonus: number
}

export function reignite(s: StreakState): StreakState {
  return { ...s, status: 'active', weeks: 0, purchases: 0, weekPoints: 0, keptPoints: 0, brokenFromWeeks: 0, history: [] }
}

export function registerPurchase(s: StreakState): StreakState {
  // A purchase after a broken streak relights it from zero.
  const base = s.status === 'broken' ? reignite(s) : s
  return {
    ...base,
    purchases: base.purchases + 1,
    weekPoints: base.weekPoints + Math.round(POINTS_PER_PURCHASE * multiplierFor(base.weeks)),
  }
}

export function closeWeek(s: StreakState): StreakState {
  // An empty week on an already broken streak changes nothing (keeps what the broken screen shows).
  if (s.status === 'broken' && s.purchases === 0) return s
  if (s.purchases < WEEKLY_GOAL) {
    // Points are kept; the streak, its multiplier and its level reset.
    return {
      ...s,
      status: 'broken',
      weeks: 0,
      purchases: 0,
      weekPoints: 0,
      balance: s.balance + s.weekPoints,
      keptPoints: s.weekPoints,
      brokenFromWeeks: s.weeks,
    }
  }
  const weeks = s.weeks + 1
  const bonus = Math.round(WEEK_BONUS * multiplierFor(weeks))
  return {
    ...s,
    weeks,
    bestStreak: Math.max(s.bestStreak, weeks),
    purchases: 0,
    weekPoints: 0,
    balance: s.balance + s.weekPoints + bonus,
    history: [...s.history, { week: weeks, points: s.weekPoints }],
    lastBonus: bonus,
  }
}

/**
 * Catches up with the calendar (America/Guayaquil weeks), e.g. when the app is reopened.
 * - Same week (or a clock that went back): nothing changes.
 * - The stored week ended without being closed: it is closed now with the purchases it had
 *   (3+ keeps the streak, fewer breaks it).
 * - Two or more weeks passed: the weeks in between had no purchases, so the streak breaks too.
 * Points are never lost.
 */
export function syncWeek(s: StreakState, now: Date): StreakState {
  const current = weekKey(now)
  if (!s.weekStart) return { ...s, weekStart: current }
  if (s.weekStart >= current) return s
  let next = closeWeek(s)
  if (weeksBetween(s.weekStart, current) > 1) next = closeWeek(next)
  return { ...next, weekStart: current }
}

export function redeem(s: StreakState, cost: number): StreakState | null {
  return s.balance >= cost ? { ...s, balance: s.balance - cost } : null
}
