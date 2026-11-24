import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router'
import { NavDirContext, Toast, type NavDir } from './components/shell'
import { BlumiBanner } from './components/BlumiBanner'
import { PresenterSheet } from './components/PresenterSheet'
import { PurchaseCelebration } from './components/PurchaseCelebration'
import { useBlumiStore } from './store/useBlumiStore'
import { weekCompleted } from './lib/streakEngine'
import { BASE_STATE, ROUTES } from './lib/routes'
import { PHONE_H, PHONE_W, UNFRAMED_QUERY, useFitScale, useMediaQuery } from './lib/layout'
import Home from './screens/Home'
import Streak from './screens/Streak'
import Progress from './screens/Progress'
import WeekDone from './screens/WeekDone'
import StreakBroken from './screens/StreakBroken'
import Rewards from './screens/Rewards'
import Level from './screens/Level'
import HowItWorks from './screens/HowItWorks'

/** On startup: close weeks that ended while the app was closed; `?demo=1` opens the presenter mode. */
export function applyUrlParams() {
  const { setPresenterOpen, syncWeek } = useBlumiStore.getState()
  syncWeek()
  if (new URLSearchParams(window.location.search).get('demo') === '1') setPresenterOpen(true)
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}

// Everything happens inside the phone: screens, Blumi's banner, toasts and the hidden presenter mode.
function AppShell() {
  const framed = !useMediaQuery(UNFRAMED_QUERY)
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
              <PurchaseCelebration />
              <BlumiBanner />
              <Toast />
              <PresenterSheet />
            </div>
          </div>
        </div>
      </div>
      <StayInApp />
    </MotionConfig>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  const dir: NavDir = useNavigationType() === 'POP' ? 'back' : 'forward'
  const broken = useBlumiStore((s) => s.status === 'broken')
  const onboarded = useBlumiStore((s) => s.onboarded)
  const weekJustCompleted = useBlumiStore((s) => s.status === 'active' && weekCompleted(s))

  return (
    <NavDirContext.Provider value={dir}>
      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <Routes location={location} key={location.pathname}>
          <Route path={ROUTES.home} element={<Home />} />
          <Route path={ROUTES.streak} element={
            <Only when={onboarded} else={ROUTES.howItWorks}><Only when={!broken} else={ROUTES.broken}><Streak /></Only></Only>
          } />
          <Route path={ROUTES.progress} element={<Progress />} />
          <Route path={ROUTES.level} element={<Level />} />
          <Route path={ROUTES.rewards} element={<Rewards />} />
          <Route path={ROUTES.broken} element={<Only when={broken} else={ROUTES.streak}><StreakBroken /></Only>} />
          <Route path={ROUTES.weekDone} element={<Only when={weekJustCompleted} else={ROUTES.streak}><WeekDone /></Only>} />
          <Route path={ROUTES.howItWorks} element={<HowItWorks />} />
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
