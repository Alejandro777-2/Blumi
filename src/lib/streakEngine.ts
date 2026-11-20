// Pure weekly-streak rules. The store calls these; `now` and day keys are always passed in.
import { POINTS_PER_DAY, WEEKLY_MIN_DAYS, WEEK_BONUS, multiplierFor } from './rules'
import { weekKey, weeksBetween } from './dates'

export type StreakStatus = 'active' | 'broken'

export interface StreakState {
  weekStart: string // week the purchase days belong to (weekKey); '' until the first sync
  weeks: number // completed weeks in the current streak
  bestStreak: number
  purchaseDays: string[] // days of this week with a purchase (dayKey, America/Guayaquil), each once
  balance: number // redeemable points, never lost
  history: { week: number; points: number }[]
  status: StreakStatus
  keptPoints: number // points credited when the streak broke (shown on the broken screen)
  brokenFromWeeks: number // streak length before it broke: tells what multiplier and level were lost
  lastBonus: number
}

/** Points earned this week so far: per day with a purchase, capped at the minimum days. Credited when the week closes. */
export const weekPoints = (s: StreakState) =>
  Math.min(s.purchaseDays.length, WEEKLY_MIN_DAYS) * Math.round(POINTS_PER_DAY * multiplierFor(s.weeks))

export function reignite(s: StreakState): StreakState {
  return { ...s, status: 'active', weeks: 0, purchaseDays: [], keptPoints: 0, brokenFromWeeks: 0, history: [] }
}

/** Registers a purchase on `day`. A day that already has one returns the same state object (nothing to add). */
export function registerPurchase(s: StreakState, day: string): StreakState {
  if (s.purchaseDays.includes(day)) return s
  // A purchase after a broken streak relights it from zero.
  const base = s.status === 'broken' ? reignite(s) : s
  return { ...base, purchaseDays: [...base.purchaseDays, day].sort() }
}

export function closeWeek(s: StreakState): StreakState {
  const days = s.purchaseDays.length
  // An empty week on an already broken streak changes nothing (keeps what the broken screen shows).
  if (s.status === 'broken' && days === 0) return s
  const points = weekPoints(s)
  if (days < WEEKLY_MIN_DAYS) {
    // Points are kept; the streak, its multiplier and its level reset.
    return { ...s, status: 'broken', weeks: 0, purchaseDays: [], balance: s.balance + points, keptPoints: points, brokenFromWeeks: s.weeks }
  }
  const weeks = s.weeks + 1
  const bonus = Math.round(WEEK_BONUS * multiplierFor(weeks))
  return {
    ...s,
    weeks,
    bestStreak: Math.max(s.bestStreak, weeks),
    purchaseDays: [],
    balance: s.balance + points + bonus,
    history: [...s.history, { week: weeks, points }],
    lastBonus: bonus,
  }
}

/**
 * Catches up with the calendar (America/Guayaquil weeks), e.g. when the app is reopened or the demo clock moves.
 * - Same week (or a clock that went back): nothing changes.
 * - The stored week ended without being closed: it is closed now with the days it had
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
