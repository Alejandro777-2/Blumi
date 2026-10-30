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
  demoUi: DemoUi
  setDemoUi: (patch: Partial<DemoUi>) => void
}

const pickStreak = (s: BlumiStore): engine.StreakState => ({
  weeks: s.weeks, bestStreak: s.bestStreak, purchases: s.purchases, weekPoints: s.weekPoints, balance: s.balance,
  history: s.history, status: s.status, keptPoints: s.keptPoints, brokenFromWeeks: s.brokenFromWeeks, lastBonus: s.lastBonus,
})

export const useBlumiStore = create<BlumiStore>()(
  persist(
    (set, get) => ({
      ...SEED,
      screen: 'home',
      reminderSet: false,
      toast: null,

      goTo: (screen) => set({ screen }),

      registerPurchase: () => {
        const next = engine.registerPurchase(pickStreak(get()))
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
        if (screen === 'weekDone') return set({ ...engine.closeWeek(engine.registerPurchase(SEED)), screen })
        if (screen === 'broken') return set({ ...engine.closeWeek(SEED), reminderSet: false, screen })
        if (get().status === 'broken' && screen !== 'home') return set({ ...SEED, screen })
        set({ screen })
      },

      reset: () => set({ ...SEED, screen: 'home', reminderSet: false, toast: null }),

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
      version: 1, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), reminderSet: s.reminderSet }),
    },
  ),
)
