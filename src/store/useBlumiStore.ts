import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as engine from '../lib/streakEngine'
import { WEEKLY_GOAL } from '../lib/rules'
import { MERCHANTS, SEED } from '../lib/mockData'
import { formatPts } from '../lib/dates'

export type Screen = 'home' | 'streak' | 'progress' | 'weekDone' | 'broken' | 'rewards' | 'level'

interface BlumiStore extends engine.StreakState {
  screen: Screen
  reminderSet: boolean
  toast: string | null
  redeemedIds: string[] // rewards redeemed this session
  goTo: (screen: Screen) => void
  registerPurchase: () => void
  closeWeek: () => void
  reignite: () => void
  setReminder: () => void
  redeemReward: (id: string, cost: number) => void
  clearToast: () => void
  demoJump: (screen: Screen) => void
  reset: () => void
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
      redeemedIds: [],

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
        if (screen === 'weekDone') return set({ ...engine.closeWeek(engine.registerPurchase(SEED)), screen })
        if (screen === 'broken') return set({ ...engine.closeWeek(SEED), reminderSet: false, screen })
        if (get().status === 'broken' && screen !== 'home') return set({ ...SEED, screen })
        set({ screen })
      },

      reset: () => set({ ...SEED, screen: 'home', reminderSet: false, toast: null, redeemedIds: [] }),
    }),
    {
      name: 'blumi-demo',
      version: 1, // bump when StreakState changes shape; older saves fall back to the seed
      partialize: (s) => ({ ...pickStreak(s), reminderSet: s.reminderSet }),
    },
  ),
)
