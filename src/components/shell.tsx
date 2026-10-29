import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import happy from '../assets/blumi/blumi-happy.webp'
import emberOut from '../assets/blumi/blumi-ember-out.webp'
import { useBlumiStore, type Screen as ScreenId } from '../store/useBlumiStore'
import { Back, Flame } from './icons'

export const BLUMI_IMG = { happy, 'ember-out': emberOut }

export const StatusBar = () => (
  <div className="statusbar">
    <span>9:41</span>
    <div className="dots"><span /><span /><span /></div>
  </div>
)

/** One phone screen. `product` = navy Blumi world; otherwise the white blu host. */
export function Screen({ id, product = true, desaturate = false, children }: {
  id: string; product?: boolean; desaturate?: boolean; children: ReactNode
}) {
  return (
    <motion.section
      id={id}
      className={product ? 'screen product' : 'screen'}
      initial={{ opacity: 0, x: product ? 24 : -24, filter: 'saturate(1)' }}
      animate={{ opacity: 1, x: 0, filter: desaturate ? 'saturate(0.7)' : 'saturate(1)' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, filter: { duration: 1.2 } }}
    >
      <StatusBar />
      {children}
    </motion.section>
  )
}

export function ProductTopBar({ title, back, children }: { title: string; back: ScreenId; children?: ReactNode }) {
  const goTo = useBlumiStore((s) => s.goTo)
  return (
    <div className="prod-top">
      <button className="back" aria-label="Volver" onClick={() => goTo(back)}><Back /></button>
      <div className="title">{title}</div>
      {children}
    </div>
  )
}

export function BlumiMascot({ mood, small = false }: { mood: 'happy' | 'ember-out'; small?: boolean }) {
  const lit = mood === 'happy'
  return (
    <div className={small ? 'blumi-wrap sm' : 'blumi-wrap'}>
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
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clear, 2800)
    return () => clearTimeout(t)
  }, [toast, clear])
  return (
    <AnimatePresence>
      {toast && (
        <motion.div key={toast} className="toast" role="status"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}>
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
