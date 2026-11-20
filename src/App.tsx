import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router'
import { NavDirContext, Toast, type NavDir } from './components/shell'
import { BlumiBanner } from './components/BlumiBanner'
import { useBlumiStore, useToday } from './store/useBlumiStore'
import { weekCompleted } from './lib/streakEngine'
import { LEVELS, WEEKLY_MIN_DAYS, levelIndexFor, multiplierFor } from './lib/rules'
import { dayLabel } from './lib/dates'
import { BASE_STATE, ROUTES, type RouteName } from './lib/routes'
import { DESKTOP_QUERY, PHONE_H, PHONE_W, UNFRAMED_QUERY, useFitScale, useMediaQuery } from './lib/layout'
import Home from './screens/Home'
import Streak from './screens/Streak'
import Progress from './screens/Progress'
import WeekDone from './screens/WeekDone'
import StreakBroken from './screens/StreakBroken'
import Rewards from './screens/Rewards'
import Level from './screens/Level'

const LABELS: Record<RouteName, string> = {
  home: 'Entrada blu', streak: 'Racha activa', progress: 'Progreso', weekDone: 'Semana completada',
  broken: 'Racha rota', rewards: 'Recompensas', level: 'Nivel',
}

/** `?demo=1` shows the demo panel on phones; `?screen=<name>` opens a screen with its story state (pitch links, tests). */
export function applyUrlParams() {
  const params = new URLSearchParams(window.location.search)
  const { setDemoUi, prepareFor, syncWeek } = useBlumiStore.getState()
  syncWeek()
  if (params.get('demo') === '1') setDemoUi({ enabled: true })
  const screen = params.get('screen') as RouteName | null
  if (screen && screen in ROUTES) {
    prepareFor(screen)
    window.location.hash = ROUTES[screen]
  }
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}

function AppShell() {
  const demoEnabled = useBlumiStore((s) => s.demoUi.enabled)
  const framed = !useMediaQuery(UNFRAMED_QUERY)
  const desktop = useMediaQuery(DESKTOP_QUERY) && framed
  const stageRef = useRef<HTMLDivElement>(null)
  const scale = useFitScale(stageRef, framed)

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <div className="stage-fit" ref={stageRef}>
          {/* The slot reserves the scaled size so the transform never leaves phantom scroll */}
          <div className="phone-slot" style={framed ? { width: PHONE_W * scale, height: PHONE_H * scale } : undefined}>
            <div className="phone" style={framed ? { transform: `scale(${scale})` } : undefined}>
              <AnimatedRoutes />
              <BlumiBanner />
              <Toast />
            </div>
          </div>
        </div>
        {desktop ? <aside className="demo-panel"><DemoControls /></aside> : demoEnabled && <DemoSheet />}
      </div>
      <StayInApp />
    </MotionConfig>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  const dir: NavDir = useNavigationType() === 'POP' ? 'back' : 'forward'
  const broken = useBlumiStore((s) => s.status === 'broken')
  const weekJustCompleted = useBlumiStore((s) => s.status === 'active' && weekCompleted(s))

  return (
    <NavDirContext.Provider value={dir}>
      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <Routes location={location} key={location.pathname}>
          <Route path={ROUTES.home} element={<Home />} />
          <Route path={ROUTES.streak} element={<Only when={!broken} else={ROUTES.broken}><Streak /></Only>} />
          <Route path={ROUTES.progress} element={<Progress />} />
          <Route path={ROUTES.level} element={<Level />} />
          <Route path={ROUTES.rewards} element={<Rewards />} />
          <Route path={ROUTES.broken} element={<Only when={broken} else={ROUTES.streak}><StreakBroken /></Only>} />
          <Route path={ROUTES.weekDone} element={<Only when={weekJustCompleted} else={ROUTES.streak}><WeekDone /></Only>} />
          <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
        </Routes>
      </AnimatePresence>
    </NavDirContext.Provider>
  )
}

/** Renders the screen only if the state matches the route; otherwise redirects (replace, so back still works). */
const Only = ({ when, else: to, children }: { when: boolean; else: string; children: ReactNode }) =>
  when ? <>{children}</> : <Navigate to={to} replace />

/** Reaching the history base (see installHistoryBase) means the next back would leave: put home back on top. */
function StayInApp() {
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if ((location.state as Record<string, unknown> | null)?.[BASE_STATE]) navigate(ROUTES.home)
  }, [location, navigate])
  return null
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
  const { weeks, purchaseDays, prepareFor, advanceDay, closeWeek, reset } = useBlumiStore()
  const today = useToday()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const go = (to: string | null) => to && navigate(to)
  return (
    <>
      <div className="demo-label">Demo · toca para cambiar de pantalla</div>
      <div className="demo-label">
        Hoy {dayLabel(today)} · {purchaseDays.length} días (mín. {WEEKLY_MIN_DAYS}) · x{multiplierFor(weeks)} · {LEVELS[levelIndexFor(weeks)].name}
      </div>
      <div className="demo-switch">
        {(Object.keys(ROUTES) as RouteName[]).map((name) => (
          <button key={name} className={ROUTES[name] === pathname ? 'active' : ''}
            onClick={() => { prepareFor(name); navigate(ROUTES[name]) }}>{LABELS[name]}</button>
        ))}
      </div>
      <div className="demo-switch actions">
        <button onClick={() => go(advanceDay())}>Avanzar un día</button>
        <button onClick={() => go(closeWeek())}>Cerrar semana</button>
        <button onClick={() => { reset(); navigate(ROUTES.home) }}>Resetear</button>
      </div>
    </>
  )
}
