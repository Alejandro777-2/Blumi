// Notification-style banner inside the phone (4 s). Tapping it opens its route (e.g. /racha).
import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router'
import { Flame } from './icons'
import { useBlumiStore } from '../store/useBlumiStore'

const BANNER_MS = 4000

export function BlumiBanner() {
  const banner = useBlumiStore((s) => s.banner)
  const clear = useBlumiStore((s) => s.clearBanner)
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!banner) return
    const t = setTimeout(clear, BANNER_MS)
    return () => clearTimeout(t)
  }, [banner, clear])

  return (
    <AnimatePresence>
      {banner && (
        <motion.button key={banner.id} className="blumi-banner" role="status" aria-label={`Blumi: ${banner.text}`}
          initial={reduce ? false : { y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: -24, opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={() => { clear(); if (banner.to) navigate(banner.to) }}>
          <span className="badge"><Flame /></span>
          <span className="banner-text"><b>Blumi</b><span>{banner.text}</span></span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
