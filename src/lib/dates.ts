// Dates in America/Guayaquil (UTC-5, no DST). Weeks run Monday to Sunday.
const OFFSET_MS = -5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

// Returns a Date whose UTC fields hold the Guayaquil wall-clock time.
const local = (d: Date) => new Date(d.getTime() + OFFSET_MS)

/** Monday 00:00 (Guayaquil) of the week containing `now`, as wall-clock UTC fields. */
export function weekStart(now: Date): Date {
  const l = local(now)
  const sinceMonday = (l.getUTCDay() + 6) % 7
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() - sinceMonday))
}

/** "9–15 jun" or "29 sep–5 oct" */
export function weekRangeLabel(now = new Date()): string {
  const start = weekStart(now)
  const end = new Date(start.getTime() + 6 * DAY_MS)
  const sm = MONTHS[start.getUTCMonth()]
  const em = MONTHS[end.getUTCMonth()]
  return sm === em
    ? `${start.getUTCDate()}–${end.getUTCDate()} ${em}`
    : `${start.getUTCDate()} ${sm}–${end.getUTCDate()} ${em}`
}

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const DAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export type DayState = 'done' | 'today' | 'past' | 'future'
export interface WeekDay { label: string; name: string; state: DayState }

/** Monday=0 .. Sunday=6 index of today in Guayaquil. */
export const todayIndex = (now = new Date()) => (local(now).getUTCDay() + 6) % 7

/**
 * 7-day view of the current week, derived from the purchase count and today.
 * The engine only stores a count (the day a purchase landed on doesn't matter for
 * the rules), so we fill the earliest cells as "done". ponytail: view-only derivation,
 * no per-day storage — add it only if purchases must map to real calendar days.
 */
export function weekDays(purchases: number, now = new Date()): WeekDay[] {
  const today = todayIndex(now)
  return DAY_LABELS.map((label, i) => ({
    label,
    name: DAY_NAMES[i],
    state: i < purchases ? 'done' : i === today ? 'today' : i < today ? 'past' : 'future',
  }))
}

/** Card payment due date: the 19th of this month, or of next month once it has passed. "19/nov/2026" */
export function paymentDueLabel(now = new Date()): string {
  const l = local(now)
  const month = l.getUTCDate() <= 19 ? l.getUTCMonth() : l.getUTCMonth() + 1
  const due = new Date(Date.UTC(l.getUTCFullYear(), month, 19))
  return `19/${MONTHS[due.getUTCMonth()]}/${due.getUTCFullYear()}`
}

/** Thousands separator for points. Comma matches blu's USD convention ("$0.00");
 *  "1.240" could read as 1.24. ponytail: swap to '.' if Diners prefers that. */
const THOUSANDS_SEP = ','
/** 1240 -> "1,240" — the single points formatter for the whole app. */
export const formatPts = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEP)
