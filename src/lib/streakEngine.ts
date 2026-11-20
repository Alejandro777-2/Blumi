// Pure weekly-streak rules. The store calls these; `now`, day keys and amounts are always passed in.
import { MIN_PURCHASE_USD, WEEKLY_MIN_DAYS, weekPointsFor } from './rules'
import { weekKey, weeksBetween } from './dates'

export type StreakStatus = 'active' | 'broken'

export interface StreakState {
  weekStart: string // week the purchase days belong to (weekKey); '' until the first sync
  weeks: number // completed weeks in the current streak (a week counts as soon as its 3rd day lands)
  bestStreak: number
  purchaseDays: string[] // days of this week with a purchase (dayKey, America/Guayaquil), each once
  balance: number // redeemable points, never lost
  history: { week: number; points: number }[] // points credited per week of the current streak
  status: StreakStatus
  brokenFromWeeks: number // streak length before it broke: tells what multiplier and level were lost
  lastBonus: number // points credited by the last completed week
}

/** The current week already reached the minimum days (and was credited). */
export const weekCompleted = (s: StreakState) => s.purchaseDays.length >= WEEKLY_MIN_DAYS

export function reignite(s: StreakState): StreakState {
  return { ...s, status: 'active', weeks: 0, purchaseDays: [], brokenFromWeeks: 0, history: [] }
}

export type PurchaseOutcome = 'below-min' | 'already-today' | 'counted' | 'week-completed'

/**
 * Registers a card purchase of `usd` on `day`.
 * - Below MIN_PURCHASE_USD, or on a day that already has one: the state does not change.
 * - The 3rd day of the week credits the week right away: weeks + 1 and POINTS_PER_WEEK x multiplier.
 * - Days 4 to 7 only fill the row.
 * A purchase after a broken streak relights it from zero.
 */
export function registerPurchase(s: StreakState, day: string, usd: number): { state: StreakState; outcome: PurchaseOutcome } {
  if (usd < MIN_PURCHASE_USD) return { state: s, outcome: 'below-min' }
  if (s.purchaseDays.includes(day)) return { state: s, outcome: 'already-today' }
  const base = s.status === 'broken' ? reignite(s) : s
  const state = { ...base, purchaseDays: [...base.purchaseDays, day].sort() }
  if (state.purchaseDays.length !== WEEKLY_MIN_DAYS) return { state, outcome: 'counted' }
  const points = weekPointsFor(base.weeks)
  const weeks = base.weeks + 1
  return {
    state: {
      ...state,
      weeks,
      bestStreak: Math.max(base.bestStreak, weeks),
      balance: base.balance + points,
      history: [...base.history, { week: weeks, points }],
      lastBonus: points,
    },
    outcome: 'week-completed',
  }
}

/**
 * Demo helper: replaces this week's days with `days`, undoing the week's credit first if it had one,
 * then replaying them (so the credit is applied again only if they reach the minimum).
 */
export function setWeekDays(s: StreakState, days: string[]): StreakState {
  const base = weekCompleted(s)
    ? { ...s, weeks: s.weeks - 1, balance: s.balance - s.lastBonus, history: s.history.slice(0, -1), purchaseDays: [] }
    : { ...s, purchaseDays: [] }
  return days.reduce<StreakState>((acc, d) => registerPurchase(acc, d, Infinity).state, base)
}

/** Ends the current week: a completed week just starts a new one; a short week breaks the streak (points kept). */
export function closeWeek(s: StreakState): StreakState {
  if (weekCompleted(s)) return { ...s, purchaseDays: [] }
  // An empty week on an already broken streak changes nothing (keeps what the broken screen shows).
  if (s.status === 'broken' && s.purchaseDays.length === 0) return s
  return { ...s, status: 'broken', weeks: 0, purchaseDays: [], brokenFromWeeks: s.weeks }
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
