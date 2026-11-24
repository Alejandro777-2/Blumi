import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../lib/streakEngine'
import { PAY_MERCHANTS } from '../lib/mockData'
import { demoSeed, newUserState } from '../lib/seed'
import { DAY_MS, addDays, dayKey, dayLabel, daysBetween, formatPts } from '../lib/dates'
import { ROUTES, type RoutePath } from '../lib/routes'

/** Simulated "now": the real clock shifted by the presenter's whole days. Use it instead of Date.now(). */
export const simNow = (clockOffset: number) => new Date(Date.now() + clockOffset * DAY_MS)

/** Today's day key on the simulated clock. */
export const useToday = () => dayKey(simNow(useBlumiStore((s) => s.clockOffset)))

/** Notification-style banner at the top of the phone; tapping it opens `to`. */
export interface Banner { id: number; text: string; to: RoutePath | null }

/** Full-screen "Blumi celebra" after a purchase that adds a day (or one on a day that already had one). */
export interface Celebration { id: number; kind: 'counted' | 'already'; day: string }

// Actions that move the story return where the app should go next (null = stay); screens navigate.
interface BlumiStore extends engine.StreakState {
  clockOffset: number // days the demo clock is ahead of (or behind) the real one
  onboarded: boolean // saw "Cómo funciona" and tapped "Empezar mi racha"
  startStreak: () => void
  reminderSet: boolean
  toast: string | null
  banner: Banner | null
  celebration: Celebration | null
  redeemedIds: string[] // rewards redeemed this session
  pay: (merchantId: string) => RoutePath | null
  advanceDay: () => RoutePath | null
  closeWeek: () => RoutePath | null
  reignite: () => void
  setReminder: () => void
  redeemReward: (id: string, cost: number) => void
  showToast: (text: string) => void
  clearToast: () => void
  clearBanner: () => void
  clearCelebration: () => void
  // Hidden presenter mode (long press on the clock, triple tap on the logo, or ?demo=1)
  presenterOpen: boolean
  setPresenterOpen: (open: boolean) => void
  leaveAtTwoOfThree: () => RoutePath
  breakStreak: () => RoutePath
  showAsNewUser: () => RoutePath
  reset: () => void
  syncWeek: () => void
}

const pickStreak = (s: engine.StreakState): engine.StreakState => ({
  weekStart: s.weekStart, weeks: s.weeks, bestStreak: s.bestStreak, purchaseDays: s.purchaseDays, balance: s.balance,
  history: s.history, status: s.status, brokenFromWeeks: s.brokenFromWeeks, lastBonus: s.lastBonus,
})

// The demo story always starts in the current calendar week, on a simulated Thursday.
const seed = () => {
  const { state, clockOffset } = demoSeed(new Date())
  return { ...state, clockOffset, onboarded: true }
}

// First visit with nothing saved (persist replaces this with the saved state when there is one).
const newUser = () => ({ ...newUserState(new Date()), clockOffset: 0, onboarded: false })

/** Moves the simulated clock `days` forward, closing any week that ended on the way. */
function advance(s: engine.StreakState, clockOffset: number, days: number) {
  const offset = clockOffset + days
  const next = engine.syncWeek(pickStreak(s), simNow(offset))
  return { next, clockOffset: offset, rolled: next.weekStart !== s.weekStart }
}

/** Days until next Monday on the simulated clock (1..7). */
const daysToNextWeek = (s: engine.StreakState, clockOffset: number) =>
  Math.max(1, 7 - daysBetween(s.weekStart, dayKey(simNow(clockOffset))))

// Completed weeks are celebrated when their 3rd day lands; closing a week only matters if it broke the streak.
const resultRoute = (s: engine.StreakState): RoutePath | null => (s.status === 'broken' ? ROUTES.broken : null)

let bannerId = 0
const banner = (text: string, to: RoutePath | null = null): Banner => ({ id: ++bannerId, text, to })

export const useBlumiStore = create<BlumiStore>()(
  persist(
    (set, get) => ({
      ...newUser(),
      reminderSet: false,
      toast: null,
      banner: null,
      celebration: null,
      redeemedIds: [],

      // Simulated card payment on the simulated day. The 3rd day returns /semana-completada; a counted day (or a
      // repeat on a day that already had one) opens Blumi's celebration; a purchase under the minimum gets a banner.
      pay: (merchantId) => {
        const merchant = PAY_MERCHANTS.find((m) => m.id === merchantId)!
        const now = simNow(get().clockOffset)
        const synced = engine.syncWeek(pickStreak(get()), now)
        const day = dayKey(now)
        const { state, outcome } = engine.registerPurchase(synced, day, merchant.usd)
        const celebrate = (kind: Celebration['kind']): Celebration => ({ id: ++bannerId, kind, day })
        set({
          ...state,
          banner: outcome === 'below-min' ? banner('Compra registrada, pero no suma a tu racha') : null,
          celebration: outcome === 'counted' ? celebrate('counted') : outcome === 'already-today' ? celebrate('already') : null,
        })
        return outcome === 'week-completed' ? ROUTES.weekDone : null
      },

      advanceDay: () => {
        const { next, clockOffset, rolled } = advance(get(), get().clockOffset, 1)
        set(rolled ? { ...next, clockOffset } : { ...next, clockOffset, toast: `Hoy es ${dayLabel(dayKey(simNow(clockOffset)))}` })
        return rolled ? resultRoute(next) : null
      },

      // Jumps the simulated clock to next Monday, which closes the current week.
      closeWeek: () => {
        const s = get()
        const { next, clockOffset } = advance(s, s.clockOffset, daysToNextWeek(s, s.clockOffset))
        const route = resultRoute(next)
        set({ ...next, clockOffset, toast: route ? null : `Semana cerrada. Hoy es ${dayLabel(dayKey(simNow(clockOffset)))}` })
        return route
      },

      reignite: () => set({ ...engine.reignite(pickStreak(get())), reminderSet: false }),

      setReminder: () => set({ reminderSet: true, toast: 'Listo. Mañana Blumi te recuerda encender tu racha.' }),

      // Subtract the cost and mark the reward redeemed. The screen shows the success flow;
      // the toast is a fallback if the balance ever falls short.
      redeemReward: (id, cost) => {
        const next = engine.redeem(pickStreak(get()), cost)
        if (!next) return set({ toast: `Te faltan ${formatPts(cost - get().balance)} pts` })
        set({ ...next, redeemedIds: [...get().redeemedIds, id] })
      },

      showToast: (toast) => set({ toast }),
      clearToast: () => set({ toast: null }),
      clearBanner: () => set({ banner: null }),
      clearCelebration: () => set({ celebration: null }),

      presenterOpen: false,
      setPresenterOpen: (presenterOpen) => set({ presenterOpen }),

      // Puts this week back at "2 de 3": clock on Thursday, purchases Monday and Wednesday (Tuesday missed).
      // A credit already given this week is undone; a broken streak is relit from zero.
      leaveAtTwoOfThree: () => {
        const s = get()
        const thursday = addDays(s.weekStart, 3)
        const clockOffset = s.clockOffset + daysBetween(dayKey(simNow(s.clockOffset)), thursday)
        const base = s.status === 'broken' ? engine.reignite(pickStreak(s)) : pickStreak(s)
        set({ ...engine.setWeekDays(base, [s.weekStart, addDays(s.weekStart, 2)]), clockOffset, reminderSet: false })
        return ROUTES.streak
      },

      // Ends weeks until the streak breaks: a short week breaks it at once; a completed one needs an empty week after it.
      breakStreak: () => {
        const s = get()
        let { clockOffset } = s
        let next: engine.StreakState = pickStreak(s)
        while (next.status !== 'broken') {
          ;({ next, clockOffset } = advance(next, clockOffset, daysToNextWeek(next, clockOffset)))
        }
        set({ ...next, clockOffset, reminderSet: false })
        return ROUTES.broken
      },

      startStreak: () => set({ onboarded: true }),

      showAsNewUser: () => {
        set({ ...newUser(), reminderSet: false, toast: null, banner: null, celebration: null, redeemedIds: [] })
        return ROUTES.home
      },

      reset: () => set({ ...seed(), reminderSet: false, toast: null, banner: null, celebration: null, redeemedIds: [] }),

      // Called on startup: closes weeks that ended while the app was closed (see engine.syncWeek).
      syncWeek: () => set(engine.syncWeek(pickStreak(get()), simNow(get().clockOffset))),
    }),
    {
      name: 'blumi-demo',
      version: 6, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), clockOffset: s.clockOffset, onboarded: s.onboarded, reminderSet: s.reminderSet }),
    },
  ),
)
