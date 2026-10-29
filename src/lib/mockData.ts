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
  lostPoints: 0,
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

// Levels by completed weeks in the streak.
export const LEVELS = [
  { name: 'Chispa', title: 'Chispa', minWeeks: 0 },
  { name: 'Brasa', title: 'Brasa', minWeeks: 1 },
  { name: 'Llama', title: 'Llama Azul', minWeeks: 2 },
  { name: 'Fogata', title: 'Fogata', minWeeks: 7 },
  { name: 'Incendio', title: 'Incendio', minWeeks: 12 },
]

export const LEVEL_PERKS = ['Acceso a los retos premium del mes', 'Recompensas exclusivas de aliados']
