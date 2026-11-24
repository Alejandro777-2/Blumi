// The one demo story. Every number is derived from rules.ts, never typed in.
import type { StreakState } from './streakEngine'
import { POINTS_PER_WEEK, multiplierForWeek } from './rules'
import { addDays, dayKey, daysBetween, weekKey } from './dates'

/** A university student: an earlier streak of 7 weeks (their best) that broke, then 5 weeks in a row now. */
export const PAST_STREAK_WEEKS = 7
export const CURRENT_STREAK_WEEKS = 5
/** Redeemed earlier with those points (a generic partner discount, no brand). */
export const REDEEMED_BEFORE = [{ title: 'Descuento en comercio aliado', points: 400 }]

/** Points a streak of `n` weeks earned: week w is worth 60 x the multiplier of week w (60, 60, 90, 90, 120...). */
export const streakHistory = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ week: i + 1, points: Math.round(POINTS_PER_WEEK * multiplierForWeek(i + 1)) }))

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const history = streakHistory(CURRENT_STREAK_WEEKS)
export const EARNED = sum(streakHistory(PAST_STREAK_WEEKS).map((h) => h.points)) + sum(history.map((h) => h.points))
export const SPENT = sum(REDEEMED_BEFORE.map((r) => r.points))

const STORY: Omit<StreakState, 'weekStart' | 'purchaseDays'> = {
  weeks: CURRENT_STREAK_WEEKS,
  bestStreak: PAST_STREAK_WEEKS,
  balance: EARNED - SPENT,
  history,
  status: 'active',
  brokenFromWeeks: 0,
  lastBonus: history.at(-1)!.points,
}

/** First visit, nothing saved: no streak, no points, no history. The week starts today on the real clock. */
export const newUserState = (now: Date): StreakState => ({
  weekStart: weekKey(now),
  weeks: 0,
  bestStreak: 0,
  purchaseDays: [],
  balance: 0,
  history: [],
  status: 'active',
  brokenFromWeeks: 0,
  lastBonus: 0,
})

/**
 * The story placed in the real current week: the simulated clock sits on Thursday, with purchases on
 * Monday and Wednesday (Tuesday missed, today still open), so one purchase completes the week live.
 */
export function demoSeed(now: Date): { state: StreakState; clockOffset: number } {
  const monday = weekKey(now)
  return {
    state: { ...STORY, weekStart: monday, purchaseDays: [monday, addDays(monday, 2)] },
    clockOffset: daysBetween(dayKey(now), addDays(monday, 3)),
  }
}
