// Business rules for the Blumi weekly streak. Engine, UI and demo panel read from here only.

/** Days in a week (Monday to Sunday) and the minimum of them with a card purchase to complete the week.
 *  A day counts once no matter how many purchases it has. */
export const DAYS_IN_WEEK = 7
export const WEEKLY_MIN_DAYS = 3

/** Smallest purchase (USD) that counts for the streak. Smaller ones are registered but do not add a day. */
export const MIN_PURCHASE_USD = 1

/** Points per completed week, before the multiplier. Credited the moment the 3rd day lands;
 *  days 4 to 7 fill the row but add no points and no weeks. */
export const POINTS_PER_WEEK = 60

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

/** Points the current week is worth: base x the multiplier of the streak so far. */
export const weekPointsFor = (weeks: number) => Math.round(POINTS_PER_WEEK * multiplierFor(weeks))

export const levelIndexFor = (weeks: number) => LEVELS.findLastIndex((l) => weeks >= l.minWeeks)
