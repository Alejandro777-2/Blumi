import { createContext, useContext, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { useNavigate } from 'react-router'
import happy from '../assets/blumi/blumi-happy.webp'
import emberOut from '../assets/blumi/blumi-ember-out.webp'
import { useBlumiStore } from '../store/useBlumiStore'
import { Back, Flame } from './icons'

export const BLUMI_IMG = { happy, 'ember-out': emberOut }

const PRESENTER_HOLD_MS = 1500

// Fake iOS status bar: only visible inside the desktop frame (hidden on real phones via CSS).
// Holding the clock for 1.5 s opens the hidden presenter mode.
export function StatusBar() {
  const open = useBlumiStore((s) => s.setPresenterOpen)
  const timer = useRef<number>()
  const cancel = () => window.clearTimeout(timer.current)
  return (
    <div className="statusbar">
      <span className="clock" onPointerDown={() => { cancel(); timer.current = window.setTimeout(() => open(true), PRESENTER_HOLD_MS) }}
        onPointerUp={cancel} onPointerLeave={cancel} onPointerCancel={cancel} onContextMenu={(e) => e.preventDefault()}>9:41</span>
      <div className="dots"><span /><span /><span /></div>
    </div>
  )
}

/** Push (forward) or pop (back) navigation; App sets it from the router. */
export type NavDir = 'forward' | 'back'
export const NavDirContext = createContext<NavDir>('forward')

// Push slides in from the right, pop from the left: 180 ms in + 100 ms out.
const slide: Variants = {
  enter: (dir: NavDir) => ({ opacity: 0, x: dir === 'back' ? -24 : 24, filter: 'saturate(1)' }),
  exit: (dir: NavDir) => ({ opacity: 0, x: dir === 'back' ? 24 : -24, transition: { duration: 0.1 } }),
}

/**
 * One phone screen: fixed header, internally scrolling body, optional footer anchored at the bottom.
 * Product screens (navy Blumi world) pass `title`; the blu host passes its own `header`/`footer`.
 */
export function Screen({ id, title, product = title !== undefined, topRight, header, footer, desaturate = false, children }: {
  id: string
  title?: string
  product?: boolean // navy Blumi world; defaults to true when there is a title
  topRight?: ReactNode
  header?: ReactNode
  footer?: ReactNode
  desaturate?: boolean
  children: ReactNode
}) {
  const reduce = useReducedMotion()
  const dir = useContext(NavDirContext)
  // The broken screen cools down slowly instead of cutting.
  return (
    <motion.section
      id={id}
      className={product ? 'screen product' : 'screen'}
      variants={slide}
      custom={dir}
      initial={reduce ? false : 'enter'}
      animate={{ opacity: 1, x: 0, filter: desaturate ? 'saturate(0.7)' : 'saturate(1)' }}
      exit={reduce ? undefined : 'exit'}
      transition={reduce ? { duration: 0 } : { duration: 0.18, ease: 'easeOut', filter: { duration: 1.2, ease: 'easeInOut' } }}
    >
      <StatusBar />
      {title !== undefined ? <ProductTopBar title={title}>{topRight}</ProductTopBar> : header}
      <div className="screen-body">{children}</div>
      {footer}
    </motion.section>
  )
}

// "<" goes to the previous screen in the history; the history base keeps it inside the app.
function ProductTopBar({ title, children }: { title: string; children?: ReactNode }) {
  const navigate = useNavigate()
  return (
    <div className="prod-top">
      <button className="back" aria-label="Volver" onClick={() => navigate(-1)}><Back /></button>
      <div className="title">{title}</div>
      {children}
    </div>
  )
}

/** `glow` scales the halo: 1 = default, below 1 a new streak, above 1 goal met or celebrating. */
export function BlumiMascot({ mood, small = false, glow = 1 }: { mood: 'happy' | 'ember-out'; small?: boolean; glow?: number }) {
  const lit = mood === 'happy'
  return (
    <div className={small ? 'blumi-wrap sm' : 'blumi-wrap'} style={{ '--glow': glow } as CSSProperties}>
      {lit && <div className="halo" />}
      <img className={`blumi ${lit ? 'is-lit' : 'is-out'}`} src={BLUMI_IMG[mood]} alt={lit ? 'Blumi encendido' : 'Blumi apagado'} />
    </div>
  )
}

export const BlumiSays = ({ children }: { children: ReactNode }) => (
  <div className="blumi-says">
    <div className="badge"><Flame /></div>
    <p>{children}</p>
  </div>
)

export function Toast() {
  const toast = useBlumiStore((s) => s.toast)
  const clear = useBlumiStore((s) => s.clearToast)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clear, 2800)
    return () => clearTimeout(t)
  }, [toast, clear])
  return (
    <AnimatePresence>
      {toast && (
        <motion.div key={toast} className="toast" role="status"
          initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: 16 }}>
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
