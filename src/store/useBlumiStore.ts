import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../lib/streakEngine'
import { WEEKLY_MIN_DAYS } from '../lib/rules'
import { PAY_MERCHANTS, demoSeed } from '../lib/mockData'
import { DAY_MS, dayKey, dayLabel, daysBetween, formatPts } from '../lib/dates'
import { ROUTES, type RouteName, type RoutePath } from '../lib/routes'

// Demo panel visibility lives in sessionStorage: per tab, gone when the pitch tab closes.
interface DemoUi { enabled: boolean; open: boolean }
const DEMO_KEY = 'blumi-demo-ui'
function readDemoUi(): DemoUi {
  try {
    return { enabled: false, open: true, ...JSON.parse(sessionStorage.getItem(DEMO_KEY) ?? '{}') }
  } catch {
    return { enabled: false, open: true }
  }
}

/** Simulated "now": the real clock shifted by the demo panel's whole days. Use it instead of Date.now(). */
export const simNow = (clockOffset: number) => new Date(Date.now() + clockOffset * DAY_MS)

/** Today's day key on the simulated clock. */
export const useToday = () => dayKey(simNow(useBlumiStore((s) => s.clockOffset)))

/** Notification-style banner at the top of the phone; tapping it opens `to`. */
export interface Banner { id: number; text: string; to: RoutePath | null }

// Actions that move the story return where the app should go next (null = stay); screens navigate.
interface BlumiStore extends engine.StreakState {
  clockOffset: number // days the demo clock is ahead of (or behind) the real one
  reminderSet: boolean
  toast: string | null
  banner: Banner | null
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
  prepareFor: (route: RouteName) => void
  reset: () => void
  syncWeek: () => void
  demoUi: DemoUi
  setDemoUi: (patch: Partial<DemoUi>) => void
}

const pickStreak = (s: engine.StreakState): engine.StreakState => ({
  weekStart: s.weekStart, weeks: s.weeks, bestStreak: s.bestStreak, purchaseDays: s.purchaseDays, balance: s.balance,
  history: s.history, status: s.status, brokenFromWeeks: s.brokenFromWeeks, lastBonus: s.lastBonus,
})

// The demo story always starts in the current calendar week, on a simulated Thursday.
const seed = () => {
  const { state, clockOffset } = demoSeed(new Date())
  return { ...state, clockOffset }
}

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
      ...seed(),
      reminderSet: false,
      toast: null,
      banner: null,
      redeemedIds: [],

      // Simulated card payment on the simulated day. Returns /semana-completada when it completes the week;
      // otherwise Blumi answers with a banner.
      pay: (merchantId) => {
        const merchant = PAY_MERCHANTS.find((m) => m.id === merchantId)!
        const now = simNow(get().clockOffset)
        const synced = engine.syncWeek(pickStreak(get()), now)
        const { state, outcome } = engine.registerPurchase(synced, dayKey(now), merchant.usd)
        const days = state.purchaseDays.length
        const banners: Record<Exclude<engine.PurchaseOutcome, 'week-completed'>, Banner> = {
          'below-min': banner('Compra registrada, pero no suma a tu racha'),
          'already-today': banner('Hoy ya sumaste, Blumi lo tiene', ROUTES.streak),
          counted: banner(`¡Sumaste hoy! ${days < WEEKLY_MIN_DAYS ? `${days} de ${WEEKLY_MIN_DAYS}` : `Llevas ${days} días`}`, ROUTES.streak),
        }
        set({ ...state, banner: outcome === 'week-completed' ? null : banners[outcome] })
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
        set({ ...next, clockOffset })
        return resultRoute(next)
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

      // Demo: rebuilds the story state a route needs, starting from the seed.
      prepareFor: (route) => {
        const s = seed()
        // Completed week: buy today, the 3rd day.
        if (route === 'weekDone') return set(engine.registerPurchase(s, dayKey(simNow(s.clockOffset)), PAY_MERCHANTS[0].usd).state)
        // Broken: the week ends at 2 days.
        if (route === 'broken') {
          const { next, clockOffset } = advance(s, s.clockOffset, daysToNextWeek(s, s.clockOffset))
          return set({ ...next, clockOffset, reminderSet: false })
        }
        if (get().status === 'broken' && route !== 'home') set(s)
      },

      reset: () => set({ ...seed(), reminderSet: false, toast: null, banner: null, redeemedIds: [] }),

      // Called on startup: closes weeks that ended while the app was closed (see engine.syncWeek).
      syncWeek: () => set(engine.syncWeek(pickStreak(get()), simNow(get().clockOffset))),

      demoUi: readDemoUi(),
      setDemoUi: (patch) => {
        const demoUi = { ...get().demoUi, ...patch }
        try {
          sessionStorage.setItem(DEMO_KEY, JSON.stringify(demoUi))
        } catch {
          // storage blocked (private mode): keep it in memory only
        }
        set({ demoUi })
      },
    }),
    {
      name: 'blumi-demo',
      version: 4, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), clockOffset: s.clockOffset, reminderSet: s.reminderSet }),
    },
  ),
)
