// Business rules for the Blumi weekly streak. Engine, UI and demo panel read from here only.

/** Purchases with the card needed to complete a week. The amount does not matter. */
export const WEEKLY_GOAL = 3

/** Base points per purchase and per completed week, before the multiplier. */
export const POINTS_PER_PURCHASE = 60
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
