import type { StreakState } from './streakEngine'

// Demo narrative: university student, 5 weeks in a row, 2 of 3 purchases this week.
export const SEED: StreakState = {
  weeks: 5,
  bestStreak: 7,
  purchases: 2,
  weekPoints: 240,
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

// Reward catalog moved to lib/rewards.ts (typed data + state logic).

export const LEVEL_PERKS = ['Acceso a los retos premium del mes', 'Recompensas exclusivas de aliados']
