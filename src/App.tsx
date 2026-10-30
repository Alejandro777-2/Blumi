import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Toast } from './components/shell'
import { useBlumiStore, type Screen } from './store/useBlumiStore'
import { LEVELS, WEEKLY_GOAL, levelIndexFor, multiplierFor } from './lib/rules'
import Home from './screens/Home'
import Streak from './screens/Streak'
import Progress from './screens/Progress'
import WeekDone from './screens/WeekDone'
import StreakBroken from './screens/StreakBroken'
import Rewards from './screens/Rewards'
import Level from './screens/Level'

const SCREENS: Record<Screen, { label: string; Component: () => JSX.Element }> = {
  home: { label: 'Entrada blu', Component: Home },
  streak: { label: 'Racha activa', Component: Streak },
  progress: { label: 'Progreso', Component: Progress },
  weekDone: { label: 'Semana completada', Component: WeekDone },
  broken: { label: 'Racha rota', Component: StreakBroken },
  rewards: { label: 'Recompensas', Component: Rewards },
  level: { label: 'Nivel', Component: Level },
}

export default function App() {
  const screen = useBlumiStore((s) => s.screen)
  const { Component } = SCREENS[screen]

  return (
    <MotionConfig reducedMotion="user">
      <div className="phone">
        <AnimatePresence mode="wait" initial={false}>
          <Component key={screen} />
        </AnimatePresence>
        <Toast />
      </div>
      <DemoPanel />
    </MotionConfig>
  )
}

// Pitch helper outside the phone: jump between states and drive the streak by hand.
function DemoPanel() {
  const { screen, weeks, purchases, demoJump, registerPurchase, closeWeek, reset } = useBlumiStore()
  return (
    <div className="demo-bar">
      <div className="demo-label">Demo · toca para cambiar de pantalla</div>
      <div className="demo-label">
        Semana {Math.min(purchases, WEEKLY_GOAL)}/{WEEKLY_GOAL} · x{multiplierFor(weeks)} · {LEVELS[levelIndexFor(weeks)].name}
      </div>
      <div className="demo-switch">
        {(Object.keys(SCREENS) as Screen[]).map((id) => (
          <button key={id} className={id === screen ? 'active' : ''} onClick={() => demoJump(id)}>{SCREENS[id].label}</button>
        ))}
      </div>
      <div className="demo-switch actions">
        <button onClick={registerPurchase}>+ Registrar consumo</button>
        <button onClick={closeWeek}>Cerrar semana</button>
        <button onClick={reset}>Resetear</button>
      </div>
    </div>
  )
}
