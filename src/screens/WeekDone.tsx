import { useNavigate } from 'react-router'
import { ROUTES } from '../lib/routes'
import { motion, useReducedMotion } from 'framer-motion'
import { Screen, BlumiMascot, BlumiSays } from '../components/shell'
import { useBlumiStore } from '../store/useBlumiStore'
import { multiplierFor } from '../lib/rules'

// [left%, top px, size px, delay s]
const SPARKS = [[18, 70, 7, 0], [80, 92, 9, 0.4], [14, 200, 5, 0.8], [86, 190, 6, 0.2], [24, 300, 6, 1.1], [76, 270, 8, 0.6]]

export default function WeekDone() {
  const { weeks, lastBonus } = useBlumiStore()
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  return (
    <Screen id="screen-week-done" title="¡Racha mantenida!">
      <div className="stage">
        {SPARKS.map(([left, top, size, delay], i) => (
          <motion.span key={i} className="spark" style={{ left: `${left}%`, top, width: size, height: size }}
            initial={reduce ? false : { opacity: 0, scale: 0 }}
            animate={reduce ? { opacity: 0.8 } : { opacity: [0, 1, 0.4, 1], scale: 1 }}
            transition={reduce ? { duration: 0 } : { delay, duration: 2.4, repeat: Infinity, repeatType: 'reverse' }} />
        ))}
        <BlumiMascot mood="happy" glow={1.5} />
      </div>

      <motion.div className="done-head" initial={reduce ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}>
        <h2>¡Semana completada!</h2>
        <div className="bonus">+{lastBonus} pts</div>
        <div className="chips">
          <span className="chip-soft">Racha · {weeks} {weeks === 1 ? 'semana' : 'semanas'}</span>
          <span className="chip-soft">x{multiplierFor(weeks)} activo</span>
        </div>
      </motion.div>

      <BlumiSays>¡Esoo! Mantuviste la llama una semana más. <b>Así se hace, ñaño.</b></BlumiSays>

      <button className="cta" onClick={() => navigate(ROUTES.streak, { replace: true })}>Genial</button>
    </Screen>
  )
}
