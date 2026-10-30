import type { StreakState } from './streakEngine'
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
  keptPoints: 0,
  brokenFromWeeks: 0,
  lastBonus: 0,
}

export const MERCHANTS = ['Sweet & Coffee', 'Juan Valdez', 'Cafetería de la U', 'Supermaxi', 'Cinemark', 'Tropiburger']

export type RewardIcon = 'coffee' | 'film' | 'music' | 'phone' | 'bag' | 'tag'

export const FEATURED_REWARD = { name: 'Almuerzo gratis en tu U', partner: 'Canjéalo en cafeterías aliadas', cost: 800 }

export const REWARDS: { name: string; partner: string; cost: number; icon: RewardIcon }[] = [
  { name: 'Café gratis', partner: 'Cafetería aliada', cost: 400, icon: 'coffee' },
  { name: '2×1 en cine', partner: 'Cine aliado', cost: 650, icon: 'film' },
  { name: '1 mes de música', partner: 'Streaming', cost: 1200, icon: 'music' },
  { name: 'Recarga de saldo', partner: 'Operadora', cost: 300, icon: 'phone' },
  { name: 'Combo snack', partner: 'Cafetería U', cost: 350, icon: 'bag' },
  { name: 'Descuento Deuna', partner: 'Pagos', cost: 250, icon: 'tag' },
]

export const LEVEL_PERKS = ['Acceso a los retos premium del mes', 'Recompensas exclusivas de aliados']
