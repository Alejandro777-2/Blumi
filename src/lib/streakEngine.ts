// Pure weekly-streak rules. The store calls these; no dates or side effects here.
import { POINTS_PER_PURCHASE, WEEKLY_GOAL, WEEK_BONUS, multiplierFor } from './rules'

export type StreakStatus = 'active' | 'broken'

export interface StreakState {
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

export function redeem(s: StreakState, cost: number): StreakState | null {
  return s.balance >= cost ? { ...s, balance: s.balance - cost } : null
}
