import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../lib/streakEngine'
import { WEEKLY_MIN_DAYS } from '../lib/rules'
import { MERCHANTS, demoSeed } from '../lib/mockData'
import { DAY_MS, dayKey, dayLabel, daysBetween, formatPts } from '../lib/dates'

export type Screen = 'home' | 'streak' | 'progress' | 'weekDone' | 'broken' | 'rewards' | 'level'
export const SCREEN_IDS: Screen[] = ['home', 'streak', 'progress', 'weekDone', 'broken', 'rewards', 'level']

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

interface BlumiStore extends engine.StreakState {
  clockOffset: number // days the demo clock is ahead of (or behind) the real one
  screen: Screen
  reminderSet: boolean
  toast: string | null
  redeemedIds: string[] // rewards redeemed this session
  goTo: (screen: Screen) => void
  registerPurchase: () => void
  advanceDay: () => void
  closeWeek: () => void
  reignite: () => void
  setReminder: () => void
  redeemReward: (id: string, cost: number) => void
  clearToast: () => void
  demoJump: (screen: Screen) => void
  reset: () => void
  syncWeek: () => void
  demoUi: DemoUi
  setDemoUi: (patch: Partial<DemoUi>) => void
}

const pickStreak = (s: engine.StreakState): engine.StreakState => ({
  weekStart: s.weekStart, weeks: s.weeks, bestStreak: s.bestStreak, purchaseDays: s.purchaseDays, balance: s.balance,
  history: s.history, status: s.status, keptPoints: s.keptPoints, brokenFromWeeks: s.brokenFromWeeks, lastBonus: s.lastBonus,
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

const resultScreen = (s: engine.StreakState): Screen => (s.status === 'broken' ? 'broken' : 'weekDone')

export const useBlumiStore = create<BlumiStore>()(
  persist(
    (set, get) => ({
      ...seed(),
      screen: 'home',
      reminderSet: false,
      toast: null,
      redeemedIds: [],

      goTo: (screen) => set({ screen }),

      registerPurchase: () => {
        const now = simNow(get().clockOffset)
        const synced = engine.syncWeek(pickStreak(get()), now)
        const next = engine.registerPurchase(synced, dayKey(now))
        if (next === synced) return set({ ...synced, toast: 'Hoy ya sumaste tu consumo' })
        const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)]
        const days = next.purchaseDays.length
        const progress = days < WEEKLY_MIN_DAYS ? `${days} de ${WEEKLY_MIN_DAYS} días` : `meta cumplida, llevas ${days} días`
        set({ ...next, screen: 'streak', toast: `Consumo en ${merchant} · ${progress}` })
      },

      advanceDay: () => {
        const { next, clockOffset, rolled } = advance(get(), get().clockOffset, 1)
        set(rolled
          ? { ...next, clockOffset, screen: resultScreen(next) }
          : { ...next, clockOffset, toast: `Hoy es ${dayLabel(dayKey(simNow(clockOffset)))}` })
      },

      // Jumps the simulated clock to next Monday, which closes the current week.
      closeWeek: () => {
        const s = get()
        const { next, clockOffset } = advance(s, s.clockOffset, daysToNextWeek(s, s.clockOffset))
        set({ ...next, clockOffset, screen: resultScreen(next) })
      },

      reignite: () => set({ ...engine.reignite(pickStreak(get())), reminderSet: false, screen: 'home' }),

      setReminder: () => set({ reminderSet: true, toast: 'Listo. Mañana Blumi te recuerda encender tu racha.' }),

      // Subtract the cost and mark the reward redeemed. The screen shows the success flow;
      // the toast is a fallback if the balance ever falls short.
      redeemReward: (id, cost) => {
        const next = engine.redeem(pickStreak(get()), cost)
        if (!next) return set({ toast: `Te faltan ${formatPts(cost - get().balance)} pts` })
        set({ ...next, redeemedIds: [...get().redeemedIds, id] })
      },

      clearToast: () => set({ toast: null }),

      // Demo panel: rebuilds the story state each screen needs, starting from the seed.
      demoJump: (screen) => {
        if (screen === 'weekDone' || screen === 'broken') {
          const s = seed()
          // Completed week: buy today (3rd day). Broken week: stay at 2 days. Then move on to Monday.
          const story = screen === 'weekDone' ? engine.registerPurchase(s, dayKey(simNow(s.clockOffset))) : s
          const { next, clockOffset } = advance(story, s.clockOffset, daysToNextWeek(story, s.clockOffset))
          return set({ ...next, clockOffset, reminderSet: false, screen })
        }
        if (get().status === 'broken' && screen !== 'home') return set({ ...seed(), screen })
        set({ screen })
      },

      reset: () => set({ ...seed(), screen: 'home', reminderSet: false, toast: null, redeemedIds: [] }),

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
      version: 3, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), clockOffset: s.clockOffset, reminderSet: s.reminderSet }),
    },
  ),
)
