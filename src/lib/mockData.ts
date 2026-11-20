import type { RewardIcon } from '../components/icons'

// Static demo content. The demo story (weeks, balance, history) lives in seed.ts.

/** Partner merchants in the simulated "Pagar con Diners" sheet (opened from the "d" button). */
export const PAY_MERCHANTS: { id: string; name: string; partner: string; usd: number; icon: RewardIcon }[] = [
  { id: 'cafe', name: 'Café', partner: 'Sweet & Coffee', usd: 1.75, icon: 'coffee' },
  { id: 'snack', name: 'Snack', partner: 'Cafetería de la U', usd: 1.25, icon: 'bag' },
  { id: 'almuerzo', name: 'Almuerzo', partner: 'Cafetería de la U', usd: 3.5, icon: 'bag' },
  { id: 'cine', name: 'Cine', partner: 'Cinemark', usd: 5, icon: 'film' },
]

export const LEVEL_PERKS = ['Acceso a los retos premium del mes', 'Recompensas exclusivas de aliados']
