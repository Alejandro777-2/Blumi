// The one demo story. Every number is derived from rules.ts and the reward catalog, never typed in.
import type { StreakState } from './streakEngine'
import { weekPointsFor } from './rules'
import { REWARDS } from './rewards'
import { addDays, dayKey, daysBetween, weekKey } from './dates'

/** A university student: an earlier streak of 7 weeks (their best) that broke, then 5 weeks in a row now. */
export const PAST_STREAK_WEEKS = 7
export const CURRENT_STREAK_WEEKS = 5
/** Redeemed earlier with those points. */
export const REDEEMED_BEFORE = ['deuna']

/** Points a streak of `n` weeks earned: week i is worth 60 x the multiplier of the i-1 weeks before it. */
export const streakHistory = (n: number) => Array.from({ length: n }, (_, i) => ({ week: i + 1, points: weekPointsFor(i) }))

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const history = streakHistory(CURRENT_STREAK_WEEKS)
export const EARNED = sum(streakHistory(PAST_STREAK_WEEKS).map((h) => h.points)) + sum(history.map((h) => h.points))
export const SPENT = sum(REDEEMED_BEFORE.map((id) => REWARDS.find((r) => r.id === id)!.costoPts))

const STORY: Omit<StreakState, 'weekStart' | 'purchaseDays'> = {
  weeks: CURRENT_STREAK_WEEKS,
  bestStreak: PAST_STREAK_WEEKS,
  balance: EARNED - SPENT,
  history,
  status: 'active',
  brokenFromWeeks: 0,
  lastBonus: history.at(-1)!.points,
}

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
