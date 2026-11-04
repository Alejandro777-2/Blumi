// Reward catalog + state logic for the Recompensas screen. Mock data for the pitch.
import type { RewardIcon } from '../components/icons'

/** Points earned per week of consistent use (mock, for "~N semanas" estimates). */
export const PTS_POR_SEMANA = 240
/** Current streak length in weeks (mock). ponytail: decoupled from store.weeks on purpose
 *  so the three reward states show at once in the demo — wire to the store if you want it live. */
export const RACHA_ACTUAL_SEMANAS = 3

export type Categoria = 'comida' | 'entretenimiento' | 'pagos'
export type RewardState = 'canjeable' | 'casi' | 'bloqueado'

export interface Reward {
  id: string
  titulo: string
  subtitulo: string
  costoPts: number
  categoria: Categoria
  icono: RewardIcon
  requiereRachaSemanas?: number
  destacado?: boolean
}

export const REWARDS: Reward[] = [
  { id: 'almuerzo', titulo: 'Almuerzo gratis en tu U', subtitulo: 'Canjéalo en cafeterías de tu U', costoPts: 800, categoria: 'comida', icono: 'bag', destacado: true },
  { id: 'cafe', titulo: 'Café gratis', subtitulo: 'En cafeterías de tu U', costoPts: 400, categoria: 'comida', icono: 'coffee' },
  { id: 'cine', titulo: '2×1 en cine', subtitulo: 'Cine aliado', costoPts: 650, categoria: 'entretenimiento', icono: 'film' },
  { id: 'spotify', titulo: '1 mes de Spotify', subtitulo: 'Premium', costoPts: 1200, categoria: 'entretenimiento', icono: 'music' },
  { id: 'recarga', titulo: 'Recarga de $5', subtitulo: 'Claro, Movistar o CNT', costoPts: 300, categoria: 'pagos', icono: 'phone' },
  { id: 'combo-snack', titulo: 'Combo snack', subtitulo: 'Cafetería U', costoPts: 350, categoria: 'comida', icono: 'bag' },
  { id: 'deuna', titulo: '10% en Deuna', subtitulo: 'Pagos', costoPts: 250, categoria: 'pagos', icono: 'tag' },
  // Extras para mostrar los tres estados con 1.240 pts y racha 3:
  { id: 'evento', titulo: 'Entrada a evento universitario', subtitulo: 'Aliados U', costoPts: 1400, categoria: 'entretenimiento', icono: 'tag' }, // casi
  { id: 'combo-cine', titulo: 'Combo cine + snack', subtitulo: 'Cine aliado', costoPts: 500, categoria: 'entretenimiento', icono: 'film', requiereRachaSemanas: 4 }, // bloqueado por racha
  { id: 'diners-exp', titulo: 'Experiencia Diners', subtitulo: 'Exclusivo', costoPts: 2000, categoria: 'pagos', icono: 'tag', requiereRachaSemanas: 8 }, // bloqueado por racha mayor
]

/** State of a reward given the live balance and current streak. */
export function rewardState(r: Reward, balance: number, racha = RACHA_ACTUAL_SEMANAS): RewardState {
  const streakOk = r.requiereRachaSemanas == null || racha >= r.requiereRachaSemanas
  const falta = r.costoPts - balance
  if (!streakOk) return 'bloqueado'
  if (falta <= 0) return 'canjeable'
  return falta <= PTS_POR_SEMANA ? 'casi' : 'bloqueado'
}

const ORDER: Record<RewardState, number> = { canjeable: 0, casi: 1, bloqueado: 2 }
/** Sort by state (canjeable → casi → bloqueado), stable within each. */
export const byState = (balance: number, racha?: number) => (a: Reward, b: Reward) =>
  ORDER[rewardState(a, balance, racha)] - ORDER[rewardState(b, balance, racha)]
