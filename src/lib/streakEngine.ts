// Pure weekly-streak rules. The store calls these; no dates or side effects here.
export const WEEKLY_GOAL = 3
const POINTS_PER_PURCHASE = 60
const WEEK_BONUS = 60

export type StreakStatus = 'active' | 'broken'

export interface StreakState {
  weeks: number // completed weeks in the current streak
  bestStreak: number
  purchases: number // purchases this week
  weekPoints: number // pending points this week, lost if the week fails
  balance: number // redeemable points
  history: { week: number; points: number }[]
  status: StreakStatus
  lostPoints: number
  lastBonus: number
}

// ponytail: placeholder multiplier table (plan §8.2) until product defines it
export const multiplierFor = (weeks: number) => (weeks >= 5 ? 2 : weeks >= 3 ? 1.5 : 1)

export function reignite(s: StreakState): StreakState {
  return { ...s, status: 'active', weeks: 0, purchases: 0, weekPoints: 0, lostPoints: 0, history: [] }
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
    return { ...s, status: 'broken', weeks: 0, purchases: 0, weekPoints: 0, lostPoints: s.weekPoints }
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
