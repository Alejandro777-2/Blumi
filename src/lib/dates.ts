// Dates in America/Guayaquil (UTC-5, no DST). Weeks run Monday to Sunday.
const OFFSET_MS = -5 * 60 * 60 * 1000
export const DAY_MS = 24 * 60 * 60 * 1000
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const WEEKDAYS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']

/** Initials for Monday..Sunday, as shown under the weekly row. */
export const WEEKDAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

// Returns a Date whose UTC fields hold the Guayaquil wall-clock time.
const local = (d: Date) => new Date(d.getTime() + OFFSET_MS)

/** Monday 00:00 (Guayaquil) of the week containing `now`, as wall-clock UTC fields. */
export function weekStart(now: Date): Date {
  const l = local(now)
  const sinceMonday = (l.getUTCDay() + 6) % 7
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate() - sinceMonday))
}

/** "2026-10-26": Monday of the week containing `now`. Sorts and compares as a string. */
export const weekKey = (now: Date) => weekStart(now).toISOString().slice(0, 10)

/** Whole weeks from one week key to another. */
export const weeksBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / (7 * DAY_MS))

/** "2026-10-29": calendar day of `now` in Guayaquil. */
export const dayKey = (now: Date) => local(now).toISOString().slice(0, 10)

/** Day key `n` days after `key` ("2026-10-26" + 3 = "2026-10-29"). */
export const addDays = (key: string, n: number) => new Date(Date.parse(key) + n * DAY_MS).toISOString().slice(0, 10)

/** Whole days from one day key to another. */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS)

/** The 7 day keys of a week, Monday first. */
export const weekDays = (weekKeyValue: string) => Array.from({ length: 7 }, (_, i) => addDays(weekKeyValue, i))

/** "jue 29 oct" */
export function dayLabel(key: string): string {
  const d = new Date(Date.parse(key))
  return `${WEEKDAYS[(d.getUTCDay() + 6) % 7]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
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
