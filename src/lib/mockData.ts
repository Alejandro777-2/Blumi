import type { StreakState } from './streakEngine'
import type { RewardIcon } from '../components/icons'
import { addDays, dayKey, daysBetween, weekKey } from './dates'

/**
 * Demo narrative: university student, 5 weeks in a row. In the real current week the simulated
 * clock sits on Thursday, with purchases on Monday and Wednesday (Tuesday missed, today still open),
 * so "Registrar consumo" completes the 3 minimum days live.
 */
export function demoSeed(now: Date): { state: StreakState; clockOffset: number } {
  const monday = weekKey(now)
  return {
    state: { ...STORY, weekStart: monday, purchaseDays: [monday, addDays(monday, 2)] },
    clockOffset: daysBetween(dayKey(now), addDays(monday, 3)),
  }
}

const STORY: Omit<StreakState, 'weekStart' | 'purchaseDays'> = {
  weeks: 5,
  bestStreak: 7,
  balance: 1240,
  history: [
    { week: 1, points: 120 },
    { week: 2, points: 150 },
    { week: 3, points: 180 },
    { week: 4, points: 210 },
    { week: 5, points: 240 },
  ],
  status: 'active',
  brokenFromWeeks: 0,
  lastBonus: 0,
}

/** Partner merchants in the simulated "Pagar con Diners" sheet (opened from the "d" button). */
export const PAY_MERCHANTS: { id: string; name: string; partner: string; usd: number; icon: RewardIcon }[] = [
  { id: 'cafe', name: 'Café', partner: 'Sweet & Coffee', usd: 1.75, icon: 'coffee' },
  { id: 'snack', name: 'Snack', partner: 'Cafetería de la U', usd: 1.25, icon: 'bag' },
  { id: 'almuerzo', name: 'Almuerzo', partner: 'Cafetería de la U', usd: 3.5, icon: 'bag' },
  { id: 'cine', name: 'Cine', partner: 'Cinemark', usd: 5, icon: 'film' },
]

// Reward catalog moved to lib/rewards.ts (typed data + state logic).

export const LEVEL_PERKS = ['Acceso a los retos premium del mes', 'Recompensas exclusivas de aliados']
