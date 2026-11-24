// "Blumi celebra": full-phone moment after a purchase that adds a day (or a repeat on a day already counted).
// Same navy background as the Blumi screens; animated Blumi (GIF without its background, as WebP), a burst of
// sparks and the week row with today's flame popping in. With reduced motion: still Blumi, no burst.
import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useNavigate } from 'react-router'
import celebra from '../assets/blumi/blumi-celebra.webp'
import { BLUMI_IMG, StatusBar } from './shell'
import { Flame } from './icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { WEEKLY_MIN_DAYS } from '../lib/rules'
import { WEEKDAY_INITIALS, weekDays } from '../lib/dates'
import { ROUTES } from '../lib/routes'

// Burst: [angle deg, distance px, size px]
const BURST = Array.from({ length: 14 }, (_, i) => [i * (360 / 14) + (i % 2) * 12, 120 + (i % 3) * 26, 5 + (i % 4) * 2])

export function PurchaseCelebration() {
  const c = useBlumiStore((s) => s.celebration)
  const days = useBlumiStore((s) => s.purchaseDays)
  const weekStart = useBlumiStore((s) => s.weekStart)
  const clear = useBlumiStore((s) => s.clearCelebration)
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  if (!c) return null

  const count = days.length
  const left = WEEKLY_MIN_DAYS - count
  const counted = c.kind === 'counted'
  const title = counted ? '¡Sumaste hoy!' : 'Hoy ya sumaste'
  const line = !counted
    ? 'Blumi lo tiene: cada día cuenta una vez.'
    : left > 0
      ? `${count} de ${WEEKLY_MIN_DAYS} días esta semana. Te ${left === 1 ? 'falta' : 'faltan'} ${left} para tu meta.`
      : `Llevas ${count} días esta semana. Tu meta ya está cumplida.`
  const pop = (delay: number) => (reduce ? {} : { initial: { scale: 0, opacity: 0 }, animate: { scale: [0, 1.25, 1], opacity: 1 }, transition: { delay, duration: 0.5 } })

  return (
    <motion.div className="celebration product" role="dialog" aria-modal="true" aria-label={`Blumi: ${title}`}
      initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <StatusBar />
      <div className="celebration-main">
      <div className="celebration-stage">
        {!reduce && BURST.map(([deg, dist, size], i) => (
          <motion.span key={i} className="spark" style={{ left: '50%', top: '50%', width: size, height: size }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: Math.cos((deg * Math.PI) / 180) * dist, y: Math.sin((deg * Math.PI) / 180) * dist, opacity: [0, 1, 0], scale: 1 }}
            transition={{ delay: 0.25 + (i % 5) * 0.04, duration: 1.1, ease: 'easeOut' }} />
        ))}
        <motion.div className="blumi-wrap celebration-blumi" style={{ '--glow': counted ? 1.6 : 1.2 } as CSSProperties}
          initial={reduce ? false : { scale: 0.5, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          <div className="halo" />
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet={BLUMI_IMG.happy} />
            <img className="blumi is-lit" src={celebra} alt="Blumi celebrando" />
          </picture>
        </motion.div>
      </div>

      <motion.div className="celebration-copy" initial={reduce ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.3 }}>
        <h2>{title}</h2>
        <p>{line}</p>
      </motion.div>

      <div className="week-days celebration-days" aria-label={`${count} de 7 días con consumo`}>
        {weekDays(weekStart).map((d, i) => {
          const done = days.includes(d)
          const today = d === c.day
          return (
            <div key={d} className={`week-day ${done ? 'done' : d < c.day ? 'past' : 'future'}${today ? ' is-today' : ''}`}>
              {today && counted
                ? <motion.span className="wd-dot" {...pop(0.55)}><Flame /></motion.span>
                : <span className="wd-dot">{done && <Flame />}</span>}
              <span className="wd-letter">{WEEKDAY_INITIALS[i]}</span>
            </div>
          )
        })}
      </div>
      </div>

      <div className="celebration-actions">
        <button className="cta" onClick={() => { clear(); navigate(ROUTES.streak) }}>Ver mi racha</button>
        <button className="cta ghost" onClick={clear}>Seguir</button>
      </div>
    </motion.div>
  )
}
