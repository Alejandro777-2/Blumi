// Business rules for the Blumi weekly streak. Engine, UI and demo panel read from here only.

/** Days in a week (Monday to Sunday) and the minimum of them with a card purchase to complete the week.
 *  A day counts once no matter how many purchases it has. The amount does not matter. */
export const DAYS_IN_WEEK = 7
export const WEEKLY_MIN_DAYS = 3

/** Base points, before the multiplier: per day with a purchase (only up to WEEKLY_MIN_DAYS, extra days add
 *  nothing) and per completed week. So 3 and 7 days earn exactly the same. */
export const POINTS_PER_DAY = 60
export const WEEK_BONUS = 60

/** Multiplier by completed weeks in the streak (highest tier that applies). Breaking the streak returns to x1. */
export const MULTIPLIER_TIERS = [
  { minWeeks: 5, multiplier: 2 },
  { minWeeks: 3, multiplier: 1.5 },
  { minWeeks: 0, multiplier: 1 },
]

/** Levels by completed weeks in the streak. Breaking the streak returns to the first level. */
export const LEVELS = [
  { name: 'Chispa', title: 'Chispa', minWeeks: 0 },
  { name: 'Llama', title: 'Llama Azul', minWeeks: 2 },
  { name: 'Fuego', title: 'Fuego', minWeeks: 12 },
]

export const multiplierFor = (weeks: number) => MULTIPLIER_TIERS.find((t) => weeks >= t.minWeeks)!.multiplier

export const levelIndexFor = (weeks: number) => LEVELS.findLastIndex((l) => weeks >= l.minWeeks)
