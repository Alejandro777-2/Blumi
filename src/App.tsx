import { useRef } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Toast } from './components/shell'
import { useBlumiStore, useToday, SCREEN_IDS, type Screen } from './store/useBlumiStore'
import { LEVELS, WEEKLY_MIN_DAYS, levelIndexFor, multiplierFor } from './lib/rules'
import { dayLabel } from './lib/dates'
import { DESKTOP_QUERY, PHONE_H, PHONE_W, UNFRAMED_QUERY, useFitScale, useMediaQuery } from './lib/layout'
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

/** `?demo=1` shows the demo panel on phones; `?screen=<id>` opens a screen directly (pitch links, tests). */
export function applyUrlParams() {
  const params = new URLSearchParams(window.location.search)
  const { setDemoUi, demoJump, syncWeek } = useBlumiStore.getState()
  syncWeek()
  if (params.get('demo') === '1') setDemoUi({ enabled: true })
  const screen = params.get('screen') as Screen | null
  if (screen && SCREEN_IDS.includes(screen)) demoJump(screen)
}

export default function App() {
  const screen = useBlumiStore((s) => s.screen)
  const demoEnabled = useBlumiStore((s) => s.demoUi.enabled)
  const framed = !useMediaQuery(UNFRAMED_QUERY)
  const desktop = useMediaQuery(DESKTOP_QUERY) && framed
  const stageRef = useRef<HTMLDivElement>(null)
  const scale = useFitScale(stageRef, framed)
  const { Component } = SCREENS[screen]

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <div className="stage-fit" ref={stageRef}>
          {/* The slot reserves the scaled size so the transform never leaves phantom scroll */}
          <div className="phone-slot" style={framed ? { width: PHONE_W * scale, height: PHONE_H * scale } : undefined}>
            <div className="phone" style={framed ? { transform: `scale(${scale})` } : undefined}>
              <AnimatePresence mode="wait" initial={false}>
                <Component key={screen} />
              </AnimatePresence>
              <Toast />
            </div>
          </div>
        </div>
        {desktop ? <aside className="demo-panel"><DemoControls /></aside> : demoEnabled && <DemoSheet />}
      </div>
    </MotionConfig>
  )
}

// Phones and tablets: collapsible bottom sheet, only after ?demo=1 or a triple tap on the blu logo.
function DemoSheet() {
  const open = useBlumiStore((s) => s.demoUi.open)
  const setDemoUi = useBlumiStore((s) => s.setDemoUi)
  return (
    <div className="demo-sheet">
      <button className="sheet-handle" aria-expanded={open} onClick={() => setDemoUi({ open: !open })}>
        Demo {open ? '▾' : '▴'}
      </button>
      {open && (
        <div className="sheet-body">
          <DemoControls />
          <button className="sheet-hide" onClick={() => setDemoUi({ enabled: false })}>Ocultar panel de demo</button>
        </div>
      )}
    </div>
  )
}

// Pitch helper: jump between states and drive the streak by hand.
function DemoControls() {
  const { screen, weeks, purchaseDays, demoJump, registerPurchase, advanceDay, closeWeek, reset } = useBlumiStore()
  const today = useToday()
  return (
    <>
      <div className="demo-label">Demo · toca para cambiar de pantalla</div>
      <div className="demo-label">
        Hoy {dayLabel(today)} · {purchaseDays.length} días (mín. {WEEKLY_MIN_DAYS}) · x{multiplierFor(weeks)} · {LEVELS[levelIndexFor(weeks)].name}
      </div>
      <div className="demo-switch">
        {SCREEN_IDS.map((id) => (
          <button key={id} className={id === screen ? 'active' : ''} onClick={() => demoJump(id)}>{SCREENS[id].label}</button>
        ))}
      </div>
      <div className="demo-switch actions">
        <button onClick={registerPurchase}>+ Registrar consumo</button>
        <button onClick={advanceDay}>Avanzar un día</button>
        <button onClick={closeWeek}>Cerrar semana</button>
        <button onClick={reset}>Resetear</button>
      </div>
    </>
  )
}
