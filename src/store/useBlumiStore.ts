import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../lib/streakEngine'
import { WEEKLY_GOAL } from '../lib/rules'
import { MERCHANTS, SEED } from '../lib/mockData'
import { formatPoints } from '../lib/dates'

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

interface BlumiStore extends engine.StreakState {
  screen: Screen
  reminderSet: boolean
  toast: string | null
  goTo: (screen: Screen) => void
  registerPurchase: () => void
  closeWeek: () => void
  reignite: () => void
  setReminder: () => void
  redeem: (name: string, cost: number) => void
  clearToast: () => void
  demoJump: (screen: Screen) => void
  reset: () => void
  syncWeek: () => void
  demoUi: DemoUi
  setDemoUi: (patch: Partial<DemoUi>) => void
}

const pickStreak = (s: BlumiStore): engine.StreakState => ({
  weekStart: s.weekStart, weeks: s.weeks, bestStreak: s.bestStreak, purchases: s.purchases, weekPoints: s.weekPoints, balance: s.balance,
  history: s.history, status: s.status, keptPoints: s.keptPoints, brokenFromWeeks: s.brokenFromWeeks, lastBonus: s.lastBonus,
})

// The demo story always starts in the current calendar week.
const seed = () => engine.syncWeek(SEED, new Date())

export const useBlumiStore = create<BlumiStore>()(
  persist(
    (set, get) => ({
      ...seed(),
      screen: 'home',
      reminderSet: false,
      toast: null,

      goTo: (screen) => set({ screen }),

      registerPurchase: () => {
        const next = engine.registerPurchase(engine.syncWeek(pickStreak(get()), new Date()))
        const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)]
        set({ ...next, screen: 'streak', toast: `Consumo en ${merchant} · ${Math.min(next.purchases, WEEKLY_GOAL)} de ${WEEKLY_GOAL}` })
      },

      closeWeek: () => {
        const next = engine.closeWeek(pickStreak(get()))
        set({ ...next, screen: next.status === 'broken' ? 'broken' : 'weekDone' })
      },

      reignite: () => set({ ...engine.reignite(pickStreak(get())), reminderSet: false, screen: 'home' }),

      setReminder: () => set({ reminderSet: true, toast: 'Listo. Mañana Blumi te recuerda encender tu racha.' }),

      redeem: (name, cost) => {
        const next = engine.redeem(pickStreak(get()), cost)
        set(next
          ? { ...next, toast: `¡Canjeaste ${name}! Te quedan ${formatPoints(next.balance)} pts` }
          : { toast: `Te faltan ${formatPoints(cost - get().balance)} pts para ${name}` })
      },

      clearToast: () => set({ toast: null }),

      // Demo panel: rebuilds the story state each screen needs, starting from the seed.
      demoJump: (screen) => {
        if (screen === 'weekDone') return set({ ...engine.closeWeek(engine.registerPurchase(seed())), screen })
        if (screen === 'broken') return set({ ...engine.closeWeek(seed()), reminderSet: false, screen })
        if (get().status === 'broken' && screen !== 'home') return set({ ...seed(), screen })
        set({ screen })
      },

      reset: () => set({ ...seed(), screen: 'home', reminderSet: false, toast: null }),

      // Called on startup: closes weeks that ended while the app was closed (see engine.syncWeek).
      syncWeek: () => set(engine.syncWeek(pickStreak(get()), new Date())),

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
      version: 2, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), reminderSet: s.reminderSet }),
    },
  ),
)
