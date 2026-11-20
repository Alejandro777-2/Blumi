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

/** Multiplier of week n of the streak (1-based): x1 weeks 1-2, x1.5 weeks 3-4, x2 from week 5.
 *  Week n earns POINTS_PER_WEEK x the multiplier of n: 60, 60, 90, 90, 120, 120...
 *  Breaking the streak goes back to week 1 (x1). */
export const MULTIPLIER_TIERS = [
  { fromWeek: 5, multiplier: 2 },
  { fromWeek: 3, multiplier: 1.5 },
  { fromWeek: 1, multiplier: 1 },
]

/** Levels by completed weeks in the streak. Breaking the streak returns to the first level. */
export const LEVELS = [
  { name: 'Chispa', minWeeks: 0 },
  { name: 'Llama', minWeeks: 2 },
  { name: 'Fuego', minWeeks: 12 },
]

export const multiplierForWeek = (n: number) => MULTIPLIER_TIERS.find((t) => n >= t.fromWeek)!.multiplier

/** Multiplier of the week in progress after `weeks` completed weeks (that is, week weeks + 1). */
export const multiplierFor = (weeks: number) => multiplierForWeek(weeks + 1)

/** Points the week in progress is worth after `weeks` completed weeks. */
export const weekPointsFor = (weeks: number) => Math.round(POINTS_PER_WEEK * multiplierFor(weeks))

export const levelIndexFor = (weeks: number) => LEVELS.findLastIndex((l) => weeks >= l.minWeeks)
